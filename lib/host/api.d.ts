import type { IncomingMessage, ServerResponse } from 'node:http';
import type { DiscoveryService } from './discovery/service.js';
import { type TrackingService } from './tracking/service.js';
import { FileStore } from './files/store.js';
import { type WebPeer } from './http.js';
import type { RunService } from './runs/service.js';
import { ProcessStore } from './store.js';
export type { WebPeer } from './http.js';
export interface ApiOptions {
    store: ProcessStore;
    runs?: RunService;
    files?: FileStore;
    discovery?: DiscoveryService;
    tracking?: TrackingService;
    maxBodyBytes: number;
    maxFileBodyBytes?: number;
    heartbeatMs: number;
    log?: (error: unknown) => void;
}
export interface ApiHandler {
    handler(req: IncomingMessage, res: ServerResponse, peer?: WebPeer): Promise<void>;
    dispose(): Promise<void>;
    streamCount(): number;
}
export declare function createApiHandler(options: ApiOptions): ApiHandler;
