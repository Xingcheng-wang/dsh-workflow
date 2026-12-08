import { STUDIO_API_PREFIX } from '../../shared/routes.js';
import { isRecord } from '../../shared/studio.js';
import { StudioEngineError, } from './engine.js';
import { StudioStoreError, } from './store.js';
import { decodeId, methodNotAllowed, readJson, sendError, sendJson, } from '../http.js';
function errorResponse(res, error, log) {
    if (error instanceof StudioStoreError) {
        switch (error.code) {
            case 'not-found':
                return sendError(res, 404, error.code, { message: error.message });
            case 'revision-conflict':
                return sendJson(res, 409, {
                    error: error.code,
                    message: error.message,
                    ...(error.current === undefined ? {} : { current: error.current }),
                });
            case 'conflict':
                return sendError(res, 409, error.code, { message: error.message });
            case 'invalid-input':
                return sendError(res, 400, error.code, {
                    message: error.message,
                    ...(error.details === undefined ? {} : { details: error.details }),
                });
            case 'store-full':
                return sendError(res, 507, error.code, { message: error.message });
            case 'invalid-file':
                log?.(error);
                return sendError(res, 500, error.code, { message: error.message });
        }
    }
    switch (error.code) {
        case 'not-found':
            return sendError(res, 404, error.code, { message: error.message });
        case 'conflict':
            return sendError(res, 409, error.code, { message: error.message });
        case 'invalid-state':
            return sendError(res, 409, error.code, { message: error.message });
        case 'invalid-input':
            return sendError(res, 400, error.code, {
                message: error.message,
                ...(error.details === undefined ? {} : { details: error.details }),
            });
    }
}
async function readBody(req, res, limit) {
    const body = await readJson(req, limit);
    if (!body.ok) {
        if (body.close)
            req.resume();
        sendError(res, body.status, body.code, body.close
            ? { headers: { connection: 'close' } }
            : {});
        return undefined;
    }
    return body.value;
}
async function readRawBody(req, limit) {
    const declared = Number(req.headers['content-length'] ?? Number.NaN);
    if (Number.isFinite(declared) && declared > limit) {
        req.resume();
        return undefined;
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
        size += chunk.byteLength;
        if (size > limit) {
            req.resume();
            return undefined;
        }
        chunks.push(chunk);
    }
    return Buffer.concat(chunks, size);
}
export function createStudioApi(options) {
    const { store, engine, data, maxBodyBytes, log } = options;
    let disposed = false;
    const dispatch = async (req, res, peer) => {
        if (peer?.principal.kind !== 'owner')
            return sendError(res, 403, 'forbidden');
        if (disposed)
            return sendError(res, 503, 'store-unavailable');
        const url = new URL(req.url ?? '/', 'http://localhost');
        if (url.pathname !== STUDIO_API_PREFIX && !url.pathname.startsWith(`${STUDIO_API_PREFIX}/`)) {
            return sendError(res, 404, 'not-found');
        }
        const segments = url.pathname.slice(STUDIO_API_PREFIX.length).split('/').filter(Boolean);
        const method = req.method ?? 'GET';
        if (segments.length === 1 && segments[0] === 'health') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                await store.ready();
                return sendJson(res, 200, { ok: true, workflows: store.listWorkflows().length });
            }
            catch (error) {
                log?.(error);
                return sendJson(res, 503, { ok: false });
            }
        }
        if (segments.length === 1 && segments[0] === 'bootstrap') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                return sendJson(res, 200, await store.bootstrap());
            }
            catch (error) {
                if (error instanceof StudioStoreError)
                    return errorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 1 && segments[0] === 'tasks') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                return sendJson(res, 200, { tasks: await store.listTasks() });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 1 && segments[0] === 'files') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const name = url.searchParams.get('name')?.trim() || 'upload.csv';
            const mime = String(req.headers['content-type'] ?? 'application/octet-stream')
                .split(';', 1)[0]
                ?.trim() || 'application/octet-stream';
            const content = await readRawBody(req, 20 * 1024 * 1024);
            if (content === undefined) {
                return sendError(res, 413, 'payload-too-large', { message: '文件不能超过 20MB' });
            }
            if (content.byteLength === 0) {
                return sendError(res, 400, 'invalid-input', { message: '文件为空' });
            }
            try {
                return sendJson(res, 201, { file: await data.saveFile(name, content, mime) });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 1 && segments[0] === 'datasets') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                return sendJson(res, 200, { datasets: await data.listDatasets() });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 2 && segments[0] === 'datasets') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-id');
            try {
                const dataset = await data.getDataset(id);
                if (dataset === undefined)
                    return sendError(res, 404, 'not-found');
                return sendJson(res, 200, { dataset });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 3 && segments[0] === 'datasets' && segments[2] === 'rows') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-id');
            try {
                const dataset = await data.getDataset(id);
                if (dataset === undefined)
                    return sendError(res, 404, 'not-found');
                const rows = await data.readDatasetRows(id);
                const limit = Math.max(1, Math.min(Number(url.searchParams.get('limit')) || 200, 2000));
                return sendJson(res, 200, { dataset, rows: rows.slice(0, limit) });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 3 && segments[0] === 'artifacts') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            const runId = decodeId(segments[1]);
            if (runId === null)
                return sendError(res, 400, 'invalid-id');
            let name;
            try {
                name = decodeURIComponent(segments[2]);
            }
            catch {
                return sendError(res, 400, 'invalid-id');
            }
            try {
                const artifact = await data.readArtifact(runId, name);
                if (artifact === undefined)
                    return sendError(res, 404, 'not-found');
                res.writeHead(200, {
                    'content-type': artifact.meta.mime,
                    'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(artifact.meta.name)}`,
                    'content-length': artifact.content.byteLength,
                    'cache-control': 'no-store',
                });
                res.end(artifact.content);
                return;
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 1 && segments[0] === 'events') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const body = await readBody(req, res, maxBodyBytes);
            if (body === undefined)
                return;
            if (!isRecord(body) || typeof body.eventKey !== 'string' || body.eventKey.trim() === '') {
                return sendError(res, 400, 'invalid-input', { message: 'eventKey is required' });
            }
            try {
                const runs = await engine.startByEvent(body.eventKey.trim(), body.payload);
                return sendJson(res, 202, { runs });
            }
            catch (error) {
                if (error instanceof StudioEngineError)
                    return errorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 1 && segments[0] === 'workflows') {
            if (method === 'GET') {
                try {
                    await store.ready();
                    return sendJson(res, 200, { workflows: store.listWorkflows() });
                }
                catch (error) {
                    log?.(error);
                    return sendError(res, 500, 'internal-error');
                }
            }
            if (method === 'POST') {
                const body = await readBody(req, res, maxBodyBytes);
                if (body === undefined)
                    return;
                if (!isRecord(body)
                    || typeof body.name !== 'string'
                    || (body.description !== undefined && typeof body.description !== 'string')) {
                    return sendError(res, 400, 'invalid-input', { message: 'name is required' });
                }
                try {
                    const workflow = await store.createWorkflow({
                        name: body.name,
                        ...(body.description === undefined ? {} : { description: body.description }),
                    });
                    return sendJson(res, 201, { workflow });
                }
                catch (error) {
                    if (error instanceof StudioStoreError)
                        return errorResponse(res, error, log);
                    log?.(error);
                    return sendError(res, 500, 'internal-error');
                }
            }
            return methodNotAllowed(res, 'GET, POST');
        }
        if (segments.length === 2 && segments[0] === 'workflows') {
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-id');
            if (method === 'GET') {
                try {
                    await store.ready();
                    const workflow = store.getWorkflow(id);
                    if (workflow === undefined)
                        return sendError(res, 404, 'not-found');
                    return sendJson(res, 200, { workflow });
                }
                catch (error) {
                    log?.(error);
                    return sendError(res, 500, 'internal-error');
                }
            }
            if (method === 'PATCH') {
                const body = await readBody(req, res, maxBodyBytes);
                if (body === undefined)
                    return;
                if (!isRecord(body))
                    return sendError(res, 400, 'invalid-input');
                try {
                    const workflow = await store.updateWorkflow(id, {
                        revision: Number(body.revision),
                        ...(body.name === undefined ? {} : { name: body.name }),
                        ...(body.description === undefined ? {} : { description: body.description }),
                        ...(body.nodes === undefined ? {} : { nodes: body.nodes }),
                        ...(body.edges === undefined ? {} : { edges: body.edges }),
                        ...(body.tools === undefined ? {} : { tools: body.tools }),
                        ...(body.config === undefined ? {} : { config: body.config }),
                    });
                    return sendJson(res, 200, { workflow });
                }
                catch (error) {
                    if (error instanceof StudioStoreError)
                        return errorResponse(res, error, log);
                    log?.(error);
                    return sendError(res, 500, 'internal-error');
                }
            }
            if (method === 'DELETE') {
                try {
                    await store.deleteWorkflow(id);
                    res.writeHead(204);
                    res.end();
                    return;
                }
                catch (error) {
                    if (error instanceof StudioStoreError)
                        return errorResponse(res, error, log);
                    log?.(error);
                    return sendError(res, 500, 'internal-error');
                }
            }
            return methodNotAllowed(res, 'GET, PATCH, DELETE');
        }
        if (segments.length === 3 && segments[0] === 'workflows' && segments[2] === 'publish') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-id');
            const body = await readBody(req, res, maxBodyBytes);
            if (body === undefined)
                return;
            if (!isRecord(body))
                return sendError(res, 400, 'invalid-input');
            try {
                const workflow = await store.publishWorkflow(id, body.revision);
                return sendJson(res, 200, { workflow });
            }
            catch (error) {
                if (error instanceof StudioStoreError)
                    return errorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 3 && segments[0] === 'workflows' && segments[2] === 'runs') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-id');
            const body = await readBody(req, res, maxBodyBytes);
            if (body === undefined)
                return;
            if (!isRecord(body))
                return sendError(res, 400, 'invalid-input');
            const triggerNodeId = typeof body.triggerNodeId === 'string' ? body.triggerNodeId : undefined;
            try {
                const run = await engine.startRun(id, {
                    ...(triggerNodeId === undefined ? {} : { triggerNodeId }),
                    ...(isRecord(body.payload) ? { startPayload: body.payload } : {}),
                });
                return sendJson(res, 202, { run });
            }
            catch (error) {
                if (error instanceof StudioEngineError)
                    return errorResponse(res, error, log);
                if (error instanceof StudioStoreError)
                    return errorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 1 && segments[0] === 'runs') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                return sendJson(res, 200, { runs: await store.listRuns(100) });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 2 && segments[0] === 'runs') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-id');
            try {
                const run = await store.getRun(id);
                if (run === undefined)
                    return sendError(res, 404, 'not-found');
                return sendJson(res, 200, { run });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 3 && segments[0] === 'runs' && segments[2] === 'cancel') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const id = decodeId(segments[1]);
            if (id === null)
                return sendError(res, 400, 'invalid-id');
            try {
                return sendJson(res, 200, { run: await engine.cancelRun(id) });
            }
            catch (error) {
                if (error instanceof StudioEngineError)
                    return errorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 5
            && segments[0] === 'runs'
            && segments[2] === 'tasks'
            && segments[4] === 'decide') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const runId = decodeId(segments[1]);
            const taskId = decodeId(segments[3]);
            if (runId === null || taskId === null)
                return sendError(res, 400, 'invalid-id');
            const body = await readBody(req, res, maxBodyBytes);
            if (body === undefined)
                return;
            if (!isRecord(body)
                || (body.decision !== 'submitted' && body.decision !== 'approved' && body.decision !== 'rejected')) {
                return sendError(res, 400, 'invalid-input', { message: 'invalid decision' });
            }
            try {
                const task = await engine.decideTask(runId, taskId, body.decision, body.values, body.note);
                return sendJson(res, 200, { task });
            }
            catch (error) {
                if (error instanceof StudioEngineError)
                    return errorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 5
            && segments[0] === 'runs'
            && segments[2] === 'waits'
            && segments[4] === 'receive') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const runId = decodeId(segments[1]);
            const nodeId = decodeId(segments[3]);
            if (runId === null || nodeId === null)
                return sendError(res, 400, 'invalid-id');
            const body = await readBody(req, res, maxBodyBytes);
            if (body === undefined)
                return;
            if (!isRecord(body))
                return sendError(res, 400, 'invalid-input');
            try {
                const wait = await engine.receiveWait(runId, nodeId, body.payload);
                return sendJson(res, 200, { wait });
            }
            catch (error) {
                if (error instanceof StudioEngineError)
                    return errorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        return sendError(res, 404, 'not-found');
    };
    return {
        handler: async (req, res, peer) => {
            try {
                await dispatch(req, res, peer);
            }
            catch (error) {
                log?.(error);
                if (!res.headersSent)
                    sendError(res, 500, 'internal-error');
                else
                    res.end();
            }
        },
        dispose: async () => {
            disposed = true;
        },
    };
}
