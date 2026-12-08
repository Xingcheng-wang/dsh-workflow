import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { sendError } from './http.js';
const CONTENT_TYPE = 'application/vnd.pmtiles';
const CACHE_CONTROL = 'public, max-age=604800';
const MAX_RANGE_BYTES = 64 * 1024 * 1024;
/** Parse one HTTP byte range; multiple ranges and unsatisfiable values are invalid. */
export function parseByteRange(header, size) {
    if (header === undefined)
        return undefined;
    const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
    if (match === null || size <= 0)
        return 'invalid';
    const [, startText = '', endText = ''] = match;
    if (startText === '' && endText === '')
        return 'invalid';
    let start;
    let end;
    if (startText === '') {
        const suffix = Number(endText);
        if (!Number.isSafeInteger(suffix) || suffix <= 0)
            return 'invalid';
        start = Math.max(0, size - suffix);
        end = size - 1;
    }
    else {
        start = Number(startText);
        end = endText === '' ? size - 1 : Number(endText);
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end))
            return 'invalid';
        if (start >= size || start > end)
            return 'invalid';
        end = Math.min(end, size - 1);
    }
    if (end - start + 1 > MAX_RANGE_BYTES)
        return 'invalid';
    return { start, end };
}
export function createMapHandler(options) {
    return {
        async handler(req, res, peer) {
            if (peer?.principal.kind !== 'owner') {
                sendError(res, 403, 'forbidden');
                return;
            }
            if (req.method !== 'GET' && req.method !== 'HEAD') {
                res.writeHead(405, { allow: 'GET, HEAD' });
                res.end();
                return;
            }
            let size;
            let mtimeMs;
            try {
                const info = await stat(options.file);
                if (!info.isFile())
                    throw new Error('map asset is not a file');
                size = info.size;
                mtimeMs = info.mtimeMs;
            }
            catch (error) {
                options.log?.(error);
                sendError(res, 404, 'map-unavailable');
                return;
            }
            const etag = `"${size.toString(16)}-${Math.floor(mtimeMs).toString(16)}"`;
            const baseHeaders = {
                'accept-ranges': 'bytes',
                'cache-control': CACHE_CONTROL,
                'content-type': CONTENT_TYPE,
                'etag': etag,
                'x-content-type-options': 'nosniff',
            };
            if (req.headers['if-none-match'] === etag) {
                res.writeHead(304, baseHeaders);
                res.end();
                return;
            }
            const range = parseByteRange(req.headers.range, size);
            if (range === 'invalid') {
                res.writeHead(416, {
                    ...baseHeaders,
                    'content-range': `bytes */${size}`,
                });
                res.end();
                return;
            }
            const start = range?.start ?? 0;
            const end = range?.end ?? size - 1;
            const length = end - start + 1;
            res.writeHead(range === undefined ? 200 : 206, {
                ...baseHeaders,
                'content-length': String(length),
                ...(range === undefined ? {} : { 'content-range': `bytes ${start}-${end}/${size}` }),
            });
            if (req.method === 'HEAD') {
                res.end();
                return;
            }
            const stream = createReadStream(options.file, { start, end });
            stream.on('error', error => {
                options.log?.(error);
                if (res.headersSent)
                    res.destroy(error);
                else
                    sendError(res, 503, 'map-unavailable');
            });
            res.on('close', () => stream.destroy());
            stream.pipe(res);
        },
    };
}
