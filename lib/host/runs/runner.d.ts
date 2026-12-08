import type { RunRecord } from '../../shared/types.js';
import { RunStore } from './store.js';
export interface RunnerOptions {
    store: RunStore;
    stepDelayMs?: number;
    now?: () => Date;
    idFactory?: () => string;
    sleep?: (ms: number, signal: AbortSignal) => Promise<void>;
    log?: (error: unknown) => void;
}
export declare class Runner {
    private readonly store;
    private readonly stepDelayMs;
    private readonly clock;
    private readonly idFactory;
    private readonly sleep;
    private readonly log?;
    private readonly controls;
    private disposed;
    constructor(options: RunnerOptions);
    start(runId: string): Promise<RunRecord>;
    pause(runId: string): Promise<RunRecord>;
    resume(runId: string): Promise<RunRecord>;
    cancel(runId: string): Promise<RunRecord>;
    submitInput(runId: string, stepId: string, input: Record<string, unknown>): Promise<RunRecord>;
    dispose(): Promise<void>;
    private launch;
    private execute;
    private runStep;
    private seedPresetRecords;
    private applyEvent;
    private waitForInput;
    private pauseAtBoundary;
    private failRun;
    private now;
}
