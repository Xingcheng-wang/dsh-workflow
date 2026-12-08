import type { ExportProcess, ProcessEvent, ProcessRecord } from '../shared/types.js';
export type StoreErrorCode = 'invalid-file' | 'invalid-input' | 'not-found' | 'revision-conflict' | 'process-locked' | 'invalid-state' | 'invalid-graph' | 'store-full';
/** A rejected store operation, catchable by the API layer. */
export declare class StoreError extends Error {
    readonly code: StoreErrorCode;
    readonly current?: ProcessRecord | undefined;
    readonly details?: readonly string[] | undefined;
    constructor(code: StoreErrorCode, message: string, current?: ProcessRecord | undefined, details?: readonly string[] | undefined);
}
interface ProcessStoreOptions {
    file: string;
    now?: () => Date;
    idFactory?: () => string;
    maxStoreBytes?: number;
}
interface UpdateInput {
    revision: number;
    name?: unknown;
    description?: unknown;
    lane?: unknown;
    nodes?: unknown;
    edges?: unknown;
}
export declare class ProcessStore {
    private readonly file;
    private readonly clock;
    private readonly idFactory;
    private readonly maxStoreBytes;
    private records;
    private loaded;
    private readyPromise;
    private queue;
    private listeners;
    private seq;
    constructor(options: ProcessStoreOptions);
    /** Load the file once; a failed load is retried by the next call. */
    ready(): Promise<void>;
    list(): ProcessRecord[];
    get(id: string): ProcessRecord | undefined;
    create(input: {
        name: unknown;
        description?: unknown;
    }): Promise<ProcessRecord>;
    update(id: string, input: UpdateInput): Promise<ProcessRecord>;
    publish(id: string, revisionValue: unknown): Promise<ProcessRecord>;
    edit(id: string, revisionValue: unknown): Promise<ProcessRecord>;
    pin(id: string, pinned: unknown): Promise<ProcessRecord>;
    setPresets(id: string, value: unknown): Promise<ProcessRecord>;
    setBinding(id: string, stepIdValue: unknown, value: unknown): Promise<ProcessRecord>;
    import(content: ExportProcess): Promise<ProcessRecord>;
    delete(id: string): Promise<void>;
    subscribe(listener: (event: ProcessEvent) => void): () => void;
    snapshot(): {
        seq: number;
        processes: ProcessRecord[];
    };
    private readFromDisk;
    private mutate;
    private emit;
}
export {};
