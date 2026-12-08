import type { IncomingMessage, ServerResponse } from 'node:http';
import { type WebPeer } from './http.js';
export interface ByteRange {
    readonly start: number;
    readonly end: number;
}
/** Parse one HTTP byte range; multiple ranges and unsatisfiable values are invalid. */
export declare function parseByteRange(header: string | undefined, size: number): ByteRange | 'invalid' | undefined;
export interface MapAssetOptions {
    readonly file: string;
    readonly log?: (error: unknown) => void;
}
export interface MapAssetHandler {
    handler(req: IncomingMessage, res: ServerResponse, peer?: WebPeer): Promise<void>;
}
export declare function createMapHandler(options: MapAssetOptions): MapAssetHandler;
