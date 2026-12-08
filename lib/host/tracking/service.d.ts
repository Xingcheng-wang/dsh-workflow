import type { TrackingQuery, TrackingSnapshot } from '../../shared/tracking.js';
export type TrackingErrorCode = 'not-configured' | 'unavailable' | 'invalid-response';
export declare class TrackingError extends Error {
    readonly code: TrackingErrorCode;
    constructor(code: TrackingErrorCode, message: string);
}
/**
 * One source of actual shipment data. Implementations must return only what the
 * source returned; missing positions, routes, or statuses stay absent.
 */
export interface TrackingProvider {
    readonly id: string;
    readonly configured: boolean;
    query(query: TrackingQuery, signal: AbortSignal): Promise<TrackingSnapshot>;
}
/** The default until the internal system URL, auth, and response shape exist. */
export declare class UnconfiguredTrackingProvider implements TrackingProvider {
    readonly id = "unconfigured";
    readonly configured = false;
    query(): Promise<TrackingSnapshot>;
}
export declare class TrackingService {
    private readonly provider;
    constructor(provider: TrackingProvider);
    get providerId(): string;
    get configured(): boolean;
    query(query: TrackingQuery, signal: AbortSignal): Promise<TrackingSnapshot>;
}
