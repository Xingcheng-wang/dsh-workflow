import type { PresetId, RunRecord, RunSummary, RunView } from '../../shared/types.js';
import type { ProcessStore } from '../store.js';
import { RunStore, type RunStoreEvent } from './store.js';
export interface RunServiceOptions {
    processes: ProcessStore;
    runs: RunStore;
    stepDelayMs?: number;
    now?: () => Date;
    idFactory?: () => string;
    sleep?: (ms: number, signal: AbortSignal) => Promise<void>;
    log?: (error: unknown) => void;
}
/** Single façade used by the HTTP API and the Host lifecycle. */
export declare class RunService {
    private readonly processes;
    private readonly runs;
    private readonly runner;
    private readonly clock;
    private readonly idFactory;
    private startQueue;
    constructor(options: RunServiceOptions);
    ready(): Promise<void>;
    start(processId: string): Promise<RunRecord>;
    list(processId: string): RunSummary[];
    latestByProcess(): RunSummary[];
    get(runId: string): RunRecord | undefined;
    view(runId: string): RunView | undefined;
    pause(runId: string): Promise<RunRecord>;
    resume(runId: string): Promise<RunRecord>;
    cancel(runId: string): Promise<RunRecord>;
    submitInput(runId: string, stepId: string, value: unknown): Promise<RunRecord>;
    addRecord(runId: string, stepId: string, presetId: PresetId, value: unknown, filesValue: unknown): Promise<RunRecord>;
    subscribeRun(runId: string, listener: (event: RunStoreEvent) => void): () => void;
    subscribeSummaries(listener: (run: RunRecord, ended: boolean) => void): () => void;
    summarize(run: RunRecord): RunSummary;
    dispose(): Promise<void>;
}
