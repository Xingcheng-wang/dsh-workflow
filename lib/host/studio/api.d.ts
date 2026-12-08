import type { IncomingMessage, ServerResponse } from 'node:http';
import { type StudioEngine } from './engine.js';
import { type StudioStore } from './store.js';
import type { StudioDataStore } from './data.js';
import { type WebPeer } from '../http.js';
interface StudioApiOptions {
    store: StudioStore;
    engine: StudioEngine;
    data: StudioDataStore;
    maxBodyBytes: number;
    log?: (error: unknown) => void;
}
export interface StudioApi {
    handler(req: IncomingMessage, res: ServerResponse, peer?: WebPeer): Promise<void>;
    dispose(): Promise<void>;
}
export declare function createStudioApi(options: StudioApiOptions): StudioApi;
export {};
