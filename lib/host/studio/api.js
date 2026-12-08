import { STUDIO_API_PREFIX } from '../../shared/routes.js';
import { isRecord } from '../../shared/studio.js';
import { StudioAccountError, STUDIO_ACCOUNT_COOKIE, STUDIO_ACCOUNT_SESSION_TTL_MS, } from './accounts.js';
import { StudioEngineError, } from './engine.js';
import { StudioStoreError, } from './store.js';
import { decodeId, methodNotAllowed, readJson, sendError, sendJson, } from '../http.js';
import { STUDIO_ACCOUNT_GUEST_ID } from '../../shared/studio-account.js';
const ACCOUNT_CREDENTIAL_BODY_LIMIT = 16 * 1024;
const ACCOUNT_TOOL_BODY_LIMIT = 128 * 1024;
const ACCOUNT_COOKIE_PATH = '/trade-flow-studio/api';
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
function readCookie(req, name) {
    const header = req.headers.cookie;
    if (header === undefined)
        return undefined;
    for (const part of header.split(';')) {
        const separator = part.indexOf('=');
        if (separator < 0)
            continue;
        if (part.slice(0, separator).trim() !== name)
            continue;
        try {
            return decodeURIComponent(part.slice(separator + 1).trim());
        }
        catch {
            return undefined;
        }
    }
    return undefined;
}
function isSecureRequest(req) {
    return req.socket.encrypted === true;
}
function sessionCookie(req, token) {
    const parts = [
        `${STUDIO_ACCOUNT_COOKIE}=${encodeURIComponent(token)}`,
        `Path=${ACCOUNT_COOKIE_PATH}`,
        'HttpOnly',
        'SameSite=Strict',
        `Max-Age=${Math.floor(STUDIO_ACCOUNT_SESSION_TTL_MS / 1_000)}`,
    ];
    if (isSecureRequest(req))
        parts.push('Secure');
    return parts.join('; ');
}
function clearedSessionCookie(req) {
    const parts = [
        `${STUDIO_ACCOUNT_COOKIE}=`,
        `Path=${ACCOUNT_COOKIE_PATH}`,
        'HttpOnly',
        'SameSite=Strict',
        'Max-Age=0',
    ];
    if (isSecureRequest(req))
        parts.push('Secure');
    return parts.join('; ');
}
function accountErrorResponse(res, error, log) {
    switch (error.code) {
        case 'unauthorized':
            return sendError(res, 401, error.code, { message: error.message });
        case 'forbidden':
            return sendError(res, 403, error.code, { message: error.message });
        case 'conflict':
            return sendError(res, 409, error.code, { message: error.message });
        case 'not-found':
            return sendError(res, 404, error.code, { message: error.message });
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
export function createStudioApi(options) {
    const { store, engine, data, accounts, maxBodyBytes, log } = options;
    let disposed = false;
    const currentAccountId = async (req) => {
        const token = readCookie(req, STUDIO_ACCOUNT_COOKIE);
        return await accounts.accountIdForToken(token) ?? STUDIO_ACCOUNT_GUEST_ID;
    };
    const getRunForAccount = async (runId, accountId) => {
        const run = await store.getRun(runId);
        return run?.accountId === accountId ? run : undefined;
    };
    const assertAccountMatches = (body, currentAccountIdValue) => {
        if (body.accountId === undefined)
            return;
        if (typeof body.accountId !== 'string' || body.accountId !== currentAccountIdValue) {
            throw new StudioAccountError('unauthorized', '账户会话已失效，请重新登录');
        }
    };
    const sendSession = async (res, req, accountId, token, status = 200) => {
        const session = await accounts.getSession(accountId);
        const cookie = token === undefined
            ? clearedSessionCookie(req)
            : sessionCookie(req, token);
        sendJson(res, status, session, { 'set-cookie': cookie });
    };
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
                const accountId = await currentAccountId(req);
                return sendJson(res, 200, { ok: true, workflows: store.listWorkflows(accountId).length });
            }
            catch (error) {
                log?.(error);
                return sendJson(res, 503, { ok: false });
            }
        }
        if (segments.length === 1 && segments[0] === 'account') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                const token = readCookie(req, STUDIO_ACCOUNT_COOKIE);
                const accountId = token === undefined || token === ''
                    ? STUDIO_ACCOUNT_GUEST_ID
                    : await accounts.accountIdForToken(token);
                if (accountId === undefined) {
                    return sendJson(res, 200, await accounts.getSession(STUDIO_ACCOUNT_GUEST_ID), { 'set-cookie': clearedSessionCookie(req) });
                }
                return sendJson(res, 200, await accounts.getSession(accountId));
            }
            catch (error) {
                if (error instanceof StudioAccountError)
                    return accountErrorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 2 && segments[0] === 'account' && segments[1] === 'login') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const body = await readBody(req, res, Math.min(maxBodyBytes, ACCOUNT_CREDENTIAL_BODY_LIMIT));
            if (body === undefined)
                return;
            if (!isRecord(body) || typeof body.name !== 'string' || typeof body.password !== 'string') {
                return sendError(res, 400, 'invalid-input', { message: 'name and password are required' });
            }
            try {
                const result = await accounts.login(body.name, body.password);
                return await sendSession(res, req, result.accountId, result.token);
            }
            catch (error) {
                if (error instanceof StudioAccountError)
                    return accountErrorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 2 && segments[0] === 'account' && segments[1] === 'register') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const body = await readBody(req, res, Math.min(maxBodyBytes, ACCOUNT_CREDENTIAL_BODY_LIMIT));
            if (body === undefined)
                return;
            if (!isRecord(body) || typeof body.name !== 'string' || typeof body.password !== 'string') {
                return sendError(res, 400, 'invalid-input', { message: 'name and password are required' });
            }
            try {
                const result = await accounts.register(body.name, body.password);
                return await sendSession(res, req, result.accountId, result.token, 201);
            }
            catch (error) {
                if (error instanceof StudioAccountError)
                    return accountErrorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 2 && segments[0] === 'account' && segments[1] === 'logout') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            try {
                return await sendSession(res, req, STUDIO_ACCOUNT_GUEST_ID, undefined);
            }
            catch (error) {
                if (error instanceof StudioAccountError)
                    return accountErrorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 2 && segments[0] === 'account' && segments[1] === 'password') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const body = await readBody(req, res, Math.min(maxBodyBytes, ACCOUNT_CREDENTIAL_BODY_LIMIT));
            if (body === undefined)
                return;
            if (!isRecord(body)
                || typeof body.currentPassword !== 'string'
                || typeof body.newPassword !== 'string') {
                return sendError(res, 400, 'invalid-input', {
                    message: 'currentPassword and newPassword are required',
                });
            }
            try {
                const accountId = await currentAccountId(req);
                assertAccountMatches(body, accountId);
                const token = await accounts.changePassword(accountId, body.currentPassword, body.newPassword);
                return await sendSession(res, req, accountId, token);
            }
            catch (error) {
                if (error instanceof StudioAccountError)
                    return accountErrorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 2 && segments[0] === 'account' && segments[1] === 'delete') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const body = await readBody(req, res, Math.min(maxBodyBytes, ACCOUNT_CREDENTIAL_BODY_LIMIT));
            if (body === undefined)
                return;
            if (!isRecord(body) || typeof body.password !== 'string') {
                return sendError(res, 400, 'invalid-input', { message: 'password is required' });
            }
            try {
                const accountId = await currentAccountId(req);
                assertAccountMatches(body, accountId);
                await accounts.verifyPassword(accountId, body.password);
                await store.purgeAccount(accountId);
                await accounts.deleteAccount(accountId, body.password);
                return await sendSession(res, req, STUDIO_ACCOUNT_GUEST_ID, undefined);
            }
            catch (error) {
                if (error instanceof StudioAccountError)
                    return accountErrorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 2 && segments[0] === 'account' && segments[1] === 'tools') {
            if (method !== 'POST')
                return methodNotAllowed(res, 'POST');
            const body = await readBody(req, res, Math.min(maxBodyBytes, ACCOUNT_TOOL_BODY_LIMIT));
            if (body === undefined)
                return;
            if (!isRecord(body) || !isRecord(body.tool)) {
                return sendError(res, 400, 'invalid-input', { message: 'tool is required' });
            }
            try {
                const accountId = await currentAccountId(req);
                assertAccountMatches(body, accountId);
                const tool = await accounts.saveTool(accountId, body.tool);
                return sendJson(res, 201, { tool });
            }
            catch (error) {
                if (error instanceof StudioAccountError)
                    return accountErrorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 3 && segments[0] === 'account' && segments[1] === 'tools') {
            if (method !== 'DELETE')
                return methodNotAllowed(res, 'DELETE');
            const toolId = decodeId(segments[2]);
            if (toolId === null)
                return sendError(res, 400, 'invalid-id');
            try {
                const accountId = await currentAccountId(req);
                const expectedAccount = url.searchParams.get('accountId');
                if (expectedAccount !== null && expectedAccount !== accountId) {
                    throw new StudioAccountError('unauthorized', '账户会话已失效，请重新登录');
                }
                const deleted = await accounts.deleteTool(accountId, toolId);
                if (!deleted)
                    return sendError(res, 404, 'not-found');
                res.writeHead(204);
                res.end();
                return;
            }
            catch (error) {
                if (error instanceof StudioAccountError)
                    return accountErrorResponse(res, error, log);
                log?.(error);
                return sendError(res, 500, 'internal-error');
            }
        }
        if (segments.length === 1 && segments[0] === 'models') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                if (options.models === undefined)
                    return sendError(res, 404, 'not-found');
                return sendJson(res, 200, { catalog: await options.models() });
            }
            catch (error) {
                log?.(error);
                return sendError(res, 500, 'models-unavailable', {
                    message: '无法读取模型目录，请检查 DSH 模型配置。',
                });
            }
        }
        if (segments.length === 1 && segments[0] === 'bootstrap') {
            if (method !== 'GET')
                return methodNotAllowed(res, 'GET');
            try {
                return sendJson(res, 200, await store.bootstrap(await currentAccountId(req)));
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
                return sendJson(res, 200, { tasks: await store.listTasks(await currentAccountId(req)) });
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
                const accountId = await currentAccountId(req);
                return sendJson(res, 201, { file: await data.saveFile(name, content, mime, accountId) });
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
                return sendJson(res, 200, {
                    datasets: await data.listDatasets(await currentAccountId(req)),
                });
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
                const dataset = await data.getDataset(id, await currentAccountId(req));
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
                const accountId = await currentAccountId(req);
                const dataset = await data.getDataset(id, accountId);
                if (dataset === undefined)
                    return sendError(res, 404, 'not-found');
                const rows = await data.readDatasetRows(id, accountId);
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
                const run = await getRunForAccount(runId, await currentAccountId(req));
                if (run === undefined)
                    return sendError(res, 404, 'not-found');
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
                const accountId = await currentAccountId(req);
                const runs = await engine.startByEvent(body.eventKey.trim(), body.payload, accountId);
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
                    return sendJson(res, 200, {
                        workflows: store.listWorkflows(await currentAccountId(req)),
                    });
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
                        accountId: await currentAccountId(req),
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
                    const workflow = store.getWorkflow(id, await currentAccountId(req));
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
                    }, await currentAccountId(req));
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
                    await store.deleteWorkflow(id, await currentAccountId(req));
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
                const workflow = await store.publishWorkflow(id, body.revision, await currentAccountId(req));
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
                const accountId = await currentAccountId(req);
                const workflow = store.getWorkflow(id, accountId);
                if (workflow === undefined)
                    return sendError(res, 404, 'not-found');
                const run = await engine.startRun(id, {
                    ...(triggerNodeId === undefined ? {} : { triggerNodeId }),
                    ...(isRecord(body.payload) ? { startPayload: body.payload } : {}),
                    accountId,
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
                return sendJson(res, 200, {
                    runs: await store.listRuns(await currentAccountId(req), 100),
                });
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
                const run = await getRunForAccount(id, await currentAccountId(req));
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
                const run = await getRunForAccount(id, await currentAccountId(req));
                if (run === undefined)
                    return sendError(res, 404, 'not-found');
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
                const run = await getRunForAccount(runId, await currentAccountId(req));
                if (run === undefined)
                    return sendError(res, 404, 'not-found');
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
                const run = await getRunForAccount(runId, await currentAccountId(req));
                if (run === undefined)
                    return sendError(res, 404, 'not-found');
                const wait = await engine.receiveWait(runId, nodeId, body.payload, body.simulated === true);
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
