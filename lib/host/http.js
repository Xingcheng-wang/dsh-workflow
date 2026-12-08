export const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function sendJson(res, status, body, headers = {}) {
    res.writeHead(status, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        ...headers,
    });
    res.end(JSON.stringify(body));
}
export function sendError(res, status, code, options = {}) {
    const body = { error: code };
    if (options.message !== undefined)
        body.message = options.message;
    if (options.details !== undefined && options.details.length > 0)
        body.details = options.details;
    sendJson(res, status, body, options.headers);
}
export function methodNotAllowed(res, allow) {
    sendError(res, 405, 'method-not-allowed', { headers: { allow } });
}
export async function readJson(req, limit) {
    const essence = String(req.headers['content-type'] ?? '')
        .split(';', 1)[0]
        .trim()
        .toLowerCase();
    if (essence !== 'application/json') {
        return { ok: false, status: 415, code: 'unsupported-media-type' };
    }
    const declared = Number(req.headers['content-length'] ?? Number.NaN);
    if (Number.isFinite(declared) && declared > limit) {
        req.resume();
        return { ok: false, status: 413, code: 'payload-too-large', close: true };
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
        size += chunk.byteLength;
        if (size > limit) {
            req.resume();
            return { ok: false, status: 413, code: 'payload-too-large', close: true };
        }
        chunks.push(chunk);
    }
    if (size === 0)
        return { ok: false, status: 400, code: 'invalid-json' };
    try {
        return { ok: true, value: JSON.parse(Buffer.concat(chunks, size).toString('utf8')) };
    }
    catch {
        return { ok: false, status: 400, code: 'invalid-json' };
    }
}
export function decodeId(raw) {
    try {
        const id = decodeURIComponent(raw);
        return ID_PATTERN.test(id) ? id : null;
    }
    catch {
        return null;
    }
}
