import { FileLockError } from '@deepseek-ai/dsh-atomic-write';
import { unresolvedBindingWarnings } from '../shared/discovery.js';
import { validateExportDocument } from '../shared/process.js';
import { API_PREFIX } from '../shared/routes.js';
import { PRESET_IDS } from '../shared/presets.js';
import { buildRunView } from '../shared/run.js';
import { normalizeTrackingQuery } from '../shared/tracking.js';
import { TrackingError } from './tracking/service.js';
import { FileError, FileStore } from './files/store.js';
import { decodeId, isRecord, methodNotAllowed, readJson, sendError, sendJson, } from './http.js';
import { RunServiceError } from './runs/errors.js';
import { ProcessStore, StoreError } from './store.js';
const NAME = 'dsh-trade-flow';
const MAX_STREAM_BUFFER = 1024 * 1024;
const DEFAULT_MAX_FILE_BODY = Math.ceil(5 * 1024 * 1024 * 4 / 3) + 64 * 1024;
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;
function createInput(value) {
    if (!isRecord(value) || typeof value.name !== 'string')
        return null;
    for (const key of Object.keys(value)) {
        if (key !== 'name' && key !== 'description')
            return null;
    }
    const name = value.name.trim();
    if (name.length < 1 || name.length > 200)
        return null;
    if (value.description !== undefined
        && (typeof value.description !== 'string' || value.description.length > 2000))
        return null;
    return {
        name: value.name,
        ...(value.description === undefined ? {} : { description: value.description }),
    };
}
function updateInput(value) {
    if (!isRecord(value))
        return null;
    for (const key of Object.keys(value)) {
        if (key !== 'revision'
            && key !== 'name'
            && key !== 'description'
            && key !== 'lane'
            && key !== 'nodes'
            && key !== 'edges')
            return null;
    }
    if (!Number.isInteger(value.revision) || value.revision < 1)
        return null;
    if (value.name !== undefined) {
        if (typeof value.name !== 'string'
            || value.name.trim().length < 1
            || value.name.trim().length > 200)
            return null;
    }
    if (value.description !== undefined
        && (typeof value.description !== 'string' || value.description.length > 2000))
        return null;
    const hasField = value.name !== undefined
        || value.description !== undefined
        || value.lane !== undefined
        || value.nodes !== undefined
        || value.edges !== undefined;
    if (!hasField)
        return null;
    return {
        revision: value.revision,
        ...(value.name === undefined ? {} : { name: value.name }),
        ...(value.description === undefined ? {} : { description: value.description }),
        ...(value.lane === undefined ? {} : { lane: value.lane }),
        ...(value.nodes === undefined ? {} : { nodes: value.nodes }),
        ...(value.edges === undefined ? {} : { edges: value.edges }),
    };
}
function revisionInput(value) {
    if (!isRecord(value) || Object.keys(value).length !== 1)
        return null;
    return Number.isInteger(value.revision) && value.revision >= 1
        ? value.revision
        : null;
}
function pinInput(value) {
    if (!isRecord(value) || Object.keys(value).length !== 1)
        return null;
    if (typeof value.pinned !== 'boolean')
        return null;
    return value.pinned;
}
function presetsInput(value) {
    if (!isRecord(value)
        || Object.keys(value).length !== 1
        || !('presets' in value))
        return null;
    return value.presets;
}
function discoverInput(value) {
    if (!isRecord(value))
        return null;
    for (const key of Object.keys(value)) {
        if (key !== 'processId' && key !== 'stepId' && key !== 'text')
            return null;
    }
    const text = value.text;
    if (typeof text !== 'string' || text.length > 8_000)
        return null;
    if (value.processId !== undefined
        && (typeof value.processId !== 'string'
            || value.processId.length < 1
            || value.processId.length > 128))
        return null;
    if (value.stepId !== undefined
        && (typeof value.stepId !== 'string'
            || value.stepId.length < 1
            || value.stepId.length > 128))
        return null;
    if (text.trim() === '' && value.processId === undefined)
        return null;
    return {
        ...(value.processId === undefined ? {} : { processId: value.processId }),
        ...(value.stepId === undefined ? {} : { stepId: value.stepId }),
        text,
    };
}
function bindingInput(value) {
    if (!isRecord(value)
        || Object.keys(value).length !== 2
        || !('stepId' in value)
        || !('binding' in value))
        return null;
    if (typeof value.stepId !== 'string'
        || value.stepId.length < 1
        || value.stepId.length > 128)
        return null;
    return { stepId: value.stepId, binding: value.binding };
}
function runRecordInput(value) {
    if (!isRecord(value))
        return null;
    const allowed = new Set(['stepId', 'presetId', 'payload', 'files']);
    if (Object.keys(value).some(key => !allowed.has(key)))
        return null;
    if (typeof value.stepId !== 'string'
        || typeof value.presetId !== 'string'
        || !isRecord(value.payload))
        return null;
    return {
        stepId: value.stepId,
        presetId: value.presetId,
        payload: value.payload,
        ...(value.files === undefined ? {} : { files: value.files }),
    };
}
async function readEmptyBody(req, limit) {
    const body = await readJson(req, limit);
    if (!body.ok)
        return body;
    if (!isRecord(body.value) || Object.keys(body.value).length !== 0) {
        return { ok: false, status: 400, code: 'invalid-body' };
    }
    return { ok: true };
}
export function createApiHandler(options) {
    const { store, maxBodyBytes, log } = options;
    const runs = options.runs;
    const files = options.files;
    const discovery = options.discovery;
    const tracking = options.tracking;
    const maxFileBodyBytes = options.maxFileBodyBytes ?? DEFAULT_MAX_FILE_BODY;
    const streams = new Set();
    let disposed = false;
    let streamSeq = 0;
    const openStream = async (res) => {
        if (disposed)
            return sendError(res, 503, 'store-unavailable');
        try {
            await store.ready();
        }
        catch (error) {
            log?.(error);
            return sendError(res, 503, 'store-unavailable');
        }
        if (runs !== undefined) {
            try {
                await runs.ready();
            }
            catch (error) {
                log?.(error);
            }
        }
        if (disposed)
            return sendError(res, 503, 'store-unavailable');
        const baselineFrame = JSON.stringify({
            seq: streamSeq,
            processes: store.list(),
            runs: runs?.latestByProcess() ?? [],
        });
        if (Buffer.byteLength(baselineFrame) + 64 > MAX_STREAM_BUFFER) {
            return sendError(res, 503, 'baseline-too-large');
        }
        res.writeHead(200, {
            'content-type': 'text/event-stream; charset=utf-8',
            'cache-control': 'no-cache, no-transform',
            'connection': 'keep-alive',
            'x-accel-buffering': 'no',
        });
        streams.add(res);
        let closed = false;
        let heartbeat;
        const unsubscribes = [];
        const cleanup = () => {
            if (closed)
                return;
            closed = true;
            if (heartbeat !== undefined)
                clearInterval(heartbeat);
            for (const unsubscribe of unsubscribes)
                unsubscribe();
            streams.delete(res);
        };
        const send = (event, data) => {
            if (res.writableEnded || res.destroyed) {
                cleanup();
                return;
            }
            if (res.writableLength > MAX_STREAM_BUFFER) {
                cleanup();
                res.end();
                return;
            }
            res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        };
        unsubscribes.push(store.subscribe(event => {
            send('process', { ...event, seq: ++streamSeq });
        }));
        if (runs !== undefined) {
            unsubscribes.push(runs.subscribeSummaries(run => {
                send('run', {
                    seq: ++streamSeq,
                    type: 'run',
                    run: runs.summarize(run),
                });
            }));
        }
        res.once('close', cleanup);
        heartbeat = setInterval(() => {
            if (res.writableEnded || res.destroyed) {
                cleanup();
                return;
            }
            if (res.writableLength > MAX_STREAM_BUFFER) {
                cleanup();
                res.end();
                return;
            }
            res.write(': ping\n\n');
        }, options.heartbeatMs);
        heartbeat.unref?.();
        res.write(`event: baseline\ndata: ${baselineFrame}\n\n`);
    };
    const openRunStream = async (res, runId) => {
        if (runs === undefined)
            return sendError(res, 503, 'run-store-unavailable');
        if (disposed)
            return sendError(res, 503, 'store-unavailable');
        try {
            await runs.ready();
        }
        catch (error) {
            log?.(error);
            return sendError(res, 503, 'run-store-unavailable');
        }
        const run = runs.get(runId);
        if (run === undefined)
            return sendError(res, 404, 'not-found');
        const baselineFrame = JSON.stringify({
            seq: run.revision,
            run: buildRunView(run),
        });
        if (Buffer.byteLength(baselineFrame) + 64 > MAX_STREAM_BUFFER) {
            return sendError(res, 503, 'baseline-too-large');
        }
        res.writeHead(200, {
            'content-type': 'text/event-stream; charset=utf-8',
            'cache-control': 'no-cache, no-transform',
            'connection': 'keep-alive',
            'x-accel-buffering': 'no',
        });
        streams.add(res);
        let closed = false;
        let heartbeat;
        let unsubscribe;
        const cleanup = () => {
            if (closed)
                return;
            closed = true;
            if (heartbeat !== undefined)
                clearInterval(heartbeat);
            unsubscribe?.();
            streams.delete(res);
        };
        const send = (event, data) => {
            if (res.writableEnded || res.destroyed) {
                cleanup();
                return;
            }
            if (res.writableLength > MAX_STREAM_BUFFER) {
                cleanup();
                res.end();
                return;
            }
            res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        };
        let baselineSent = false;
        const pending = [];
        const emit = (event, data) => {
            if (!baselineSent) {
                pending.push({ event, data });
                return;
            }
            send(event, data);
        };
        unsubscribe = runs.subscribeRun(runId, event => {
            const name = event.event === 'ended' ? 'ended' : 'run';
            emit(name, { seq: event.run.revision, run: buildRunView(event.run) });
        });
        res.once('close', cleanup);
        heartbeat = setInterval(() => {
            if (res.writableEnded || res.destroyed) {
                cleanup();
                return;
            }
            if (res.writableLength > MAX_STREAM_BUFFER) {
                cleanup();
                res.end();
                return;
            }
            res.write(': ping\n\n');
        }, options.heartbeatMs);
        heartbeat.unref?.();
        const current = runs.get(runId) ?? run;
        const currentFrame = JSON.stringify({
            seq: current.revision,
            run: buildRunView(current),
        });
        if (Buffer.byteLength(currentFrame) + 64 > MAX_STREAM_BUFFER) {
            cleanup();
            res.end();
            return;
        }
        res.write(`event: baseline\ndata: ${currentFrame}\n\n`);
        baselineSent = true;
        for (const frame of pending)
            send(frame.event, frame.data);
    };
    const dispatch = async (req, res, peer) => {
        if (peer?.principal.kind !== 'owner')
            return sendError(res, 403, 'forbidden');
        if (disposed)
            return sendError(res, 503, 'store-unavailable');
        const url = new URL(req.url ?? '/', 'http://localhost');
        if (url.pathname !== API_PREFIX && !url.pathname.startsWith(`${API_PREFIX}/`)) {
            return sendError(res, 404, 'not-found');
        }
        const segments = url.pathname.slice(API_PREFIX.length).split('/').filter(Boolean);
        if (segments.length === 1 && segments[0] === 'health') {
            if (req.method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                await store.ready();
                return sendJson(res, 200, {
                    ok: true,
                    name: NAME,
                    store: { status: 'ready', processes: store.list().length },
                });
            }
            catch (error) {
                log?.(error);
                return sendJson(res, 503, { ok: false, name: NAME, store: { status: 'error' } });
            }
        }
        if (segments.length === 1 && segments[0] === 'import') {
            if (req.method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const body = await readJson(req, maxBodyBytes);
            if (!body.ok) {
                if (body.close)
                    req.resume();
                return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
            }
            const document = validateExportDocument(body.value);
            if (!document.ok) {
                return sendError(res, 400, 'invalid-import', {
                    message: '导入文件不是有效的流程导出',
                    details: document.errors,
                });
            }
            try {
                return sendJson(res, 201, { process: await store.import(document.value.process) });
            }
            catch (error) {
                return storeFailure(res, error, log);
            }
        }
        if (segments.length === 2 && segments[0] === 'tracking') {
            if (segments[1] === 'status') {
                if (req.method !== 'GET')
                    return methodNotAllowed(res, 'GET');
                return sendJson(res, 200, {
                    provider: tracking?.providerId ?? 'unconfigured',
                    configured: tracking?.configured ?? false,
                });
            }
            if (segments[1] === 'query') {
                if (req.method !== 'POST')
                    return methodNotAllowed(res, 'POST');
                if (tracking === undefined) {
                    return sendError(res, 503, 'tracking-not-configured', {
                        message: '内部物流系统尚未接入。',
                    });
                }
                const body = await readJson(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                const query = normalizeTrackingQuery(body.value);
                if (!query.ok) {
                    return sendError(res, 400, 'invalid-tracking-query', {
                        message: '查询条件不符合要求',
                        details: query.errors,
                    });
                }
                try {
                    const snapshot = await tracking.query(query.value, AbortSignal.timeout(30_000));
                    return sendJson(res, 200, { status: 'ok', snapshot });
                }
                catch (error) {
                    if (error instanceof TrackingError) {
                        return sendError(res, error.code === 'not-configured' ? 503 : 502, error.code === 'not-configured' ? 'tracking-not-configured' : 'tracking-unavailable', { message: error.message });
                    }
                    log?.(error);
                    return sendError(res, 502, 'tracking-unavailable', {
                        message: '内部物流系统暂时不可用。',
                    });
                }
            }
            return sendError(res, 404, 'not-found');
        }
        if (segments.length === 1 && segments[0] === 'discover') {
            if (req.method !== 'POST')
                return methodNotAllowed(res, 'POST');
            if (discovery === undefined)
                return sendError(res, 503, 'discovery-unavailable');
            const body = await readJson(req, maxBodyBytes);
            if (!body.ok) {
                if (body.close)
                    req.resume();
                return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
            }
            const input = discoverInput(body.value);
            if (input === null)
                return sendError(res, 400, 'invalid-body');
            try {
                await store.ready();
                const process = input.processId === undefined ? undefined : store.get(input.processId);
                if (input.processId !== undefined && process === undefined) {
                    return sendError(res, 404, 'not-found');
                }
                if (input.stepId !== undefined
                    && (process === undefined || !process.nodes.some(node => node.id === input.stepId))) {
                    return sendError(res, 400, 'invalid-step');
                }
                const text = input.text.trim() !== '' ? input.text : (process?.description ?? '');
                if (text.trim() === '')
                    return sendError(res, 400, 'invalid-body', { message: '需求不能为空' });
                const result = await discovery.discover({
                    text,
                    ...(process === undefined ? {} : { process }),
                    ...(input.stepId === undefined ? {} : { stepId: input.stepId }),
                }, AbortSignal.timeout(30_000));
                return sendJson(res, 200, { discovery: result });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 503, 'discovery-unavailable', {
                    message: error instanceof Error ? error.message : undefined,
                });
            }
        }
        if (segments.length === 1 && segments[0] === 'processes') {
            if (req.method === 'GET') {
                try {
                    await store.ready();
                    return sendJson(res, 200, { processes: store.list() });
                }
                catch (error) {
                    return storeFailure(res, error, log);
                }
            }
            if (req.method === 'POST') {
                const body = await readJson(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                const input = createInput(body.value);
                if (input === null)
                    return sendError(res, 400, 'invalid-body');
                try {
                    return sendJson(res, 201, { process: await store.create(input) });
                }
                catch (error) {
                    return storeFailure(res, error, log);
                }
            }
            return methodNotAllowed(res, 'GET, POST');
        }
        if (segments.length === 3 && segments[0] === 'processes' && segments[2] === 'runs') {
            if (runs === undefined)
                return sendError(res, 503, 'run-store-unavailable');
            const processId = decodeId(segments[1]);
            if (processId === null)
                return sendError(res, 400, 'invalid-path');
            if (req.method === 'GET') {
                try {
                    await runs.ready();
                    return sendJson(res, 200, { runs: runs.list(processId) });
                }
                catch (error) {
                    return runFailure(res, error, log);
                }
            }
            if (req.method === 'POST') {
                const body = await readEmptyBody(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                try {
                    await runs.ready();
                    const run = await runs.start(processId);
                    return sendJson(res, 201, { run: buildRunView(run) });
                }
                catch (error) {
                    return runFailure(res, error, log);
                }
            }
            return methodNotAllowed(res, 'GET, POST');
        }
        if (segments.length === 2 && segments[0] === 'processes') {
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-path');
            if (req.method === 'GET') {
                try {
                    await store.ready();
                    const process = store.get(id);
                    return process === undefined
                        ? sendError(res, 404, 'not-found')
                        : sendJson(res, 200, { process });
                }
                catch (error) {
                    return storeFailure(res, error, log);
                }
            }
            if (req.method === 'PATCH') {
                const body = await readJson(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                const input = updateInput(body.value);
                if (input === null)
                    return sendError(res, 400, 'invalid-body');
                try {
                    return sendJson(res, 200, { process: await store.update(id, input) });
                }
                catch (error) {
                    return storeFailure(res, error, log);
                }
            }
            if (req.method === 'DELETE') {
                try {
                    await store.delete(id);
                    res.writeHead(204, { 'cache-control': 'no-store' });
                    res.end();
                    return;
                }
                catch (error) {
                    return storeFailure(res, error, log);
                }
            }
            return methodNotAllowed(res, 'GET, PATCH, DELETE');
        }
        if (segments.length === 3 && segments[0] === 'processes') {
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-path');
            if (req.method !== 'POST')
                return methodNotAllowed(res, 'POST');
            if (segments[2] === 'publish' || segments[2] === 'edit') {
                const body = await readJson(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                const revision = revisionInput(body.value);
                if (revision === null)
                    return sendError(res, 400, 'invalid-body');
                try {
                    const process = segments[2] === 'publish'
                        ? await store.publish(id, revision)
                        : await store.edit(id, revision);
                    if (segments[2] === 'publish') {
                        const warnings = unresolvedBindingWarnings(process);
                        return sendJson(res, 200, {
                            process,
                            ...(warnings.length === 0 ? {} : { warnings }),
                        });
                    }
                    return sendJson(res, 200, { process });
                }
                catch (error) {
                    return storeFailure(res, error, log);
                }
            }
            if (segments[2] === 'pin') {
                const body = await readJson(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                const pinned = pinInput(body.value);
                if (pinned === null)
                    return sendError(res, 400, 'invalid-body');
                try {
                    return sendJson(res, 200, { process: await store.pin(id, pinned) });
                }
                catch (error) {
                    return storeFailure(res, error, log);
                }
            }
            if (segments[2] === 'presets') {
                const body = await readJson(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                const presets = presetsInput(body.value);
                if (presets === null)
                    return sendError(res, 400, 'invalid-body');
                try {
                    return sendJson(res, 200, { process: await store.setPresets(id, presets) });
                }
                catch (error) {
                    return storeFailure(res, error, log);
                }
            }
            if (segments[2] === 'bindings') {
                const body = await readJson(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                const input = bindingInput(body.value);
                if (input === null)
                    return sendError(res, 400, 'invalid-binding');
                try {
                    return sendJson(res, 200, {
                        process: await store.setBinding(id, input.stepId, input.binding),
                    });
                }
                catch (error) {
                    if (error instanceof StoreError && error.code === 'invalid-input') {
                        return sendError(res, 400, 'invalid-binding', {
                            message: error.message,
                            details: error.details,
                        });
                    }
                    return storeFailure(res, error, log);
                }
            }
            return sendError(res, 404, 'not-found');
        }
        if (segments[0] === 'runs') {
            if (runs === undefined)
                return sendError(res, 503, 'run-store-unavailable');
            if (segments.length === 2) {
                if (req.method !== 'GET')
                    return methodNotAllowed(res, 'GET');
                const runId = decodeId(segments[1]);
                if (runId === null)
                    return sendError(res, 400, 'invalid-path');
                try {
                    await runs.ready();
                    const run = runs.view(runId);
                    return run === undefined
                        ? sendError(res, 404, 'not-found')
                        : sendJson(res, 200, { run });
                }
                catch (error) {
                    return runFailure(res, error, log);
                }
            }
            if (segments.length === 3) {
                const runId = decodeId(segments[1]);
                if (runId === null)
                    return sendError(res, 400, 'invalid-path');
                if (segments[2] === 'events') {
                    if (req.method !== 'GET')
                        return methodNotAllowed(res, 'GET');
                    return openRunStream(res, runId);
                }
                if (segments[2] === 'records') {
                    if (req.method !== 'POST')
                        return methodNotAllowed(res, 'POST');
                    const body = await readJson(req, maxBodyBytes);
                    if (!body.ok) {
                        if (body.close)
                            req.resume();
                        return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                    }
                    const input = runRecordInput(body.value);
                    if (input === null)
                        return sendError(res, 400, 'invalid-body');
                    const stepId = decodeId(input.stepId);
                    const presetId = PRESET_IDS.find(id => id === input.presetId);
                    if (stepId === null || presetId === undefined) {
                        return sendError(res, 400, 'invalid-body');
                    }
                    try {
                        await runs.ready();
                        const run = await runs.addRecord(runId, stepId, presetId, input.payload, input.files);
                        return sendJson(res, 200, { run: buildRunView(run) });
                    }
                    catch (error) {
                        return runFailure(res, error, log);
                    }
                }
                if (segments[2] === 'pause' || segments[2] === 'resume' || segments[2] === 'cancel') {
                    if (req.method !== 'POST')
                        return methodNotAllowed(res, 'POST');
                    const body = await readEmptyBody(req, maxBodyBytes);
                    if (!body.ok) {
                        if (body.close)
                            req.resume();
                        return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                    }
                    try {
                        await runs.ready();
                        const run = segments[2] === 'pause'
                            ? await runs.pause(runId)
                            : segments[2] === 'resume'
                                ? await runs.resume(runId)
                                : await runs.cancel(runId);
                        return sendJson(res, 200, { run: buildRunView(run) });
                    }
                    catch (error) {
                        return runFailure(res, error, log);
                    }
                }
                return sendError(res, 404, 'not-found');
            }
            if (segments.length === 5 && segments[2] === 'steps' && segments[4] === 'input') {
                if (req.method !== 'POST')
                    return methodNotAllowed(res, 'POST');
                const runId = decodeId(segments[1]);
                const stepId = decodeId(segments[3]);
                if (runId === null || stepId === null)
                    return sendError(res, 400, 'invalid-path');
                const body = await readJson(req, maxBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                if (!isRecord(body.value)
                    || Object.keys(body.value).length !== 1
                    || !('input' in body.value)) {
                    return sendError(res, 400, 'invalid-body');
                }
                try {
                    await runs.ready();
                    const run = await runs.submitInput(runId, stepId, body.value.input);
                    return sendJson(res, 200, { run: buildRunView(run) });
                }
                catch (error) {
                    return runFailure(res, error, log);
                }
            }
            return sendError(res, 404, 'not-found');
        }
        if (segments[0] === 'files') {
            if (files === undefined)
                return sendError(res, 503, 'file-store-unavailable');
            if (segments.length === 1) {
                if (req.method !== 'POST')
                    return methodNotAllowed(res, 'POST');
                const body = await readJson(req, maxFileBodyBytes);
                if (!body.ok) {
                    if (body.close)
                        req.resume();
                    return sendError(res, body.status, body.code, body.close ? { headers: { connection: 'close' } } : {});
                }
                if (!isRecord(body.value)
                    || Object.keys(body.value).length !== 3
                    || typeof body.value.name !== 'string'
                    || typeof body.value.mime !== 'string'
                    || typeof body.value.dataBase64 !== 'string'
                    || !BASE64_PATTERN.test(body.value.dataBase64)) {
                    return sendError(res, 400, 'invalid-file');
                }
                const data = Buffer.from(body.value.dataBase64, 'base64');
                try {
                    const file = await files.write({
                        name: body.value.name,
                        mime: body.value.mime,
                        data,
                    });
                    return sendJson(res, 201, { file });
                }
                catch (error) {
                    return fileFailure(res, error, log);
                }
            }
            if (segments.length === 2) {
                if (req.method !== 'GET')
                    return methodNotAllowed(res, 'GET');
                const fileId = decodeId(segments[1]);
                if (fileId === null)
                    return sendError(res, 400, 'invalid-path');
                try {
                    const { file, data } = await files.read(fileId);
                    res.writeHead(200, {
                        'content-type': file.mime,
                        'content-length': String(data.byteLength),
                        'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
                        'cache-control': 'no-store',
                        'x-content-type-options': 'nosniff',
                    });
                    res.end(data);
                    return;
                }
                catch (error) {
                    return fileFailure(res, error, log);
                }
            }
            return sendError(res, 404, 'not-found');
        }
        if (segments.length === 1 && segments[0] === 'events') {
            if (req.method !== 'GET')
                return methodNotAllowed(res, 'GET');
            return openStream(res);
        }
        return sendError(res, 404, 'not-found');
    };
    const handler = async (req, res, peer) => {
        try {
            await dispatch(req, res, peer);
        }
        catch (error) {
            if (res.headersSent) {
                try {
                    res.end();
                }
                catch { /* response already gone */ }
                return;
            }
            log?.(error);
            sendError(res, 500, 'internal-error');
        }
    };
    return {
        handler,
        async dispose() {
            disposed = true;
            for (const response of streams) {
                try {
                    response.end();
                }
                catch { /* already closed */ }
            }
            streams.clear();
        },
        streamCount: () => streams.size,
    };
}
function storeFailure(res, error, log) {
    if (error instanceof StoreError) {
        switch (error.code) {
            case 'not-found': return sendError(res, 404, 'not-found');
            case 'revision-conflict': return sendJson(res, 409, {
                error: 'revision-conflict',
                current: error.current,
            });
            case 'process-locked': return sendError(res, 409, 'process-locked', {
                message: error.message,
            });
            case 'invalid-state': return sendError(res, 409, 'invalid-state', {
                message: error.message,
            });
            case 'store-full': return sendError(res, 409, 'store-full', {
                message: error.message,
            });
            case 'invalid-graph': return sendError(res, 400, 'invalid-graph', {
                message: error.message,
                details: error.details,
            });
            case 'invalid-input': return sendError(res, 400, 'invalid-body', {
                message: error.message,
            });
            case 'invalid-file':
                log?.(error);
                return sendError(res, 503, 'store-unavailable');
        }
    }
    if (error instanceof FileLockError
        || (isRecord(error) && error.code === 'FILE_LOCK_TIMEOUT')) {
        return sendError(res, 503, 'store-busy');
    }
    log?.(error);
    return sendError(res, 500, 'internal-error');
}
function fileFailure(res, error, log) {
    if (error instanceof FileError) {
        switch (error.code) {
            case 'invalid-file': return sendError(res, 400, 'invalid-file', {
                message: error.message,
            });
            case 'file-too-large': return sendError(res, 413, 'file-too-large', {
                message: error.message,
            });
            case 'unsupported-file-type': return sendError(res, 415, 'unsupported-file-type', {
                message: error.message,
            });
            case 'not-found': return sendError(res, 404, 'not-found');
            case 'unavailable':
                log?.(error);
                return sendError(res, 503, 'file-store-unavailable');
        }
    }
    if (error instanceof FileLockError
        || (isRecord(error) && error.code === 'FILE_LOCK_TIMEOUT')) {
        return sendError(res, 503, 'store-busy');
    }
    log?.(error);
    return sendError(res, 500, 'internal-error');
}
function runFailure(res, error, log) {
    if (error instanceof RunServiceError) {
        switch (error.code) {
            case 'not-found': return sendError(res, 404, 'not-found');
            case 'not-published': return sendError(res, 409, 'not-published', {
                message: error.message,
            });
            case 'active-run': return sendError(res, 409, 'active-run', {
                message: error.message,
            });
            case 'preset-disabled': return sendError(res, 409, 'preset-disabled', {
                message: error.message,
            });
            case 'invalid-state': return sendError(res, 409, 'invalid-state', {
                message: error.message,
            });
            case 'invalid-graph': return sendError(res, 400, 'invalid-graph', {
                message: error.message,
                details: error.details,
            });
            case 'invalid-input': return sendError(res, 400, 'invalid-body', {
                message: error.message,
                details: error.details,
            });
            case 'run-full': return sendError(res, 409, 'run-full', {
                message: error.message,
            });
            case 'invalid-file':
            case 'unavailable':
                log?.(error);
                return sendError(res, 503, 'run-store-unavailable');
        }
    }
    if (error instanceof StoreError)
        return storeFailure(res, error, log);
    if (error instanceof FileLockError
        || (isRecord(error) && error.code === 'FILE_LOCK_TIMEOUT')) {
        return sendError(res, 503, 'store-busy');
    }
    log?.(error);
    return sendError(res, 500, 'internal-error');
}
