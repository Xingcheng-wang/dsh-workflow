import type { RunRecord, RunStatus, RunSummary } from '../../shared/types.js';
export interface RunStoreEvent {
    readonly event: 'run' | 'ended';
    readonly run: RunRecord;
}
interface RunStoreOptions {
    dir: string;
    now?: () => Date;
    log?: (error: unknown) => void;
    maxFileBytes?: number;
    retention?: number;
}
export declare function assertRunRecord(value: unknown): asserts value is RunRecord;
export declare class RunStore {
    private readonly dir;
    private readonly clock;
    private readonly log?;
    private readonly maxFileBytes;
    private readonly retention;
    private runs;
    private loaded;
    private readyPromise;
    private queue;
    private readonly listeners;
    private readonly allListeners;
    constructor(options: RunStoreOptions);
    ready(): Promise<void>;
    get(id: string): RunRecord | undefined;
    listByProcess(processId: string): RunSummary[];
    latestByProcess(): RunSummary[];
    activeForProcess(processId: string): RunRecord | undefined;
    activeRuns(): RunRecord[];
    create(run: RunRecord): Promise<RunRecord>;
    update(id: string, change: (current: RunRecord) => RunRecord): Promise<RunRecord>;
    subscribe(runId: string, listener: (event: RunStoreEvent) => void): () => void;
    subscribeAll(listener: (run: RunRecord, ended: boolean) => void): () => void;
    private emit;
    private readFromDisk;
    private write;
    private prune;
    private file;
    private ensureDir;
    private enqueue;
}
export type { RunStatus };
