/** Identifiers accepted by the internal tracking system. */
export interface TrackingQuery {
    readonly bookingNo?: string;
    readonly blNo?: string;
    readonly containerNo?: string;
    readonly vesselName?: string;
    readonly voyageNo?: string;
    readonly imo?: string;
    readonly mmsi?: string;
}
export declare const TRACKING_QUERY_FIELDS: readonly ["bookingNo", "blNo", "containerNo", "vesselName", "voyageNo", "imo", "mmsi"];
export declare const TRACKING_QUERY_LABELS: Readonly<Record<keyof TrackingQuery, string>>;
export interface TrackPoint {
    readonly lon: number;
    readonly lat: number;
    readonly at: string;
    readonly speed?: number;
    readonly course?: number;
    readonly status?: string;
}
export interface PortCall {
    readonly portCode?: string;
    readonly portName: string;
    readonly terminal?: string;
    readonly eta?: string;
    readonly etd?: string;
    readonly ata?: string;
    readonly atd?: string;
    readonly status?: string;
}
export interface TrackingVessel {
    readonly name?: string;
    readonly voyage?: string;
    readonly imo?: string;
    readonly mmsi?: string;
}
/** One exact answer from the internal system; never synthesized by the workbench. */
export interface TrackingSnapshot {
    readonly source: string;
    readonly sourceUrl?: string;
    readonly fetchedAt: string;
    readonly query: TrackingQuery;
    readonly vessel?: TrackingVessel;
    readonly route: readonly TrackPoint[];
    readonly current?: TrackPoint;
    readonly ports: readonly PortCall[];
    readonly status?: string;
    readonly rawSnapshotId?: string;
}
export type TrackingQueryResponse = {
    readonly status: 'ok';
    readonly snapshot: TrackingSnapshot;
} | {
    readonly status: 'not-configured' | 'unavailable';
    readonly message: string;
};
export type TrackingValidation<T> = {
    readonly ok: true;
    readonly value: T;
} | {
    readonly ok: false;
    readonly errors: readonly string[];
};
/** Validate the sparse query object accepted by POST /tracking/query. */
export declare function normalizeTrackingQuery(value: unknown): TrackingValidation<TrackingQuery>;
