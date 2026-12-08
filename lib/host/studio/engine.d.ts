import { type StudioRun, type StudioTask, type StudioTaskDecision, type StudioWait } from '../../shared/studio.js';
import { type StudioDataStore } from './data.js';
import type { StudioStore } from './store.js';
export type StudioEngineErrorCode = 'not-found' | 'invalid-state' | 'conflict' | 'invalid-input';
export declare class StudioEngineError extends Error {
    readonly code: StudioEngineErrorCode;
    readonly details?: readonly string[] | undefined;
    constructor(code: StudioEngineErrorCode, message: string, details?: readonly string[] | undefined);
}
interface StudioEngineOptions {
    store: StudioStore;
    data?: StudioDataStore;
    now?: () => Date;
    idFactory?: () => string;
    agentDelayMs?: number;
    schedulerMs?: number;
    log?: (error: unknown) => void;
}
interface StartOptions {
    readonly triggerNodeId?: string;
    readonly startPayload?: Record<string, unknown>;
    readonly requireNoActiveRun?: boolean;
}
export declare class StudioEngine {
    private readonly store;
    private readonly data?;
    private readonly clock;
    private readonly idFactory;
    private readonly agentDelayMs;
    private readonly schedulerMs;
    private readonly log?;
    private readonly chains;
    private readonly scheduleDue;
    private scheduler;
    private started;
    constructor(options: StudioEngineOptions);
    start(): Promise<void>;
    stop(): void;
    startRun(workflowId: string, options?: StartOptions): Promise<StudioRun>;
    startByEvent(eventKey: string, payload: unknown): Promise<StudioRun[]>;
    decideTask(runId: string, taskId: string, decision: StudioTaskDecision, valuesInput: unknown, noteInput: unknown): Promise<StudioTask>;
    receiveWait(runId: string, nodeId: string, payloadInput: unknown): Promise<StudioWait>;
    cancelRun(runId: string): Promise<StudioRun>;
    schedulerTick(): Promise<void>;
    private resumeInterruptedRuns;
    private enqueue;
    private drain;
    private isReady;
    private executeNode;
    private readSourceData;
    private datasetPayload;
    private executeSet;
    private executeOptimize;
    private executeRecheck;
    private executeExport;
    private completeNode;
    private deliverFromNode;
    private deliverEdge;
    private killEdge;
    private skipNode;
    private createTask;
    private normalizeTaskValues;
    private simulateAgent;
    private executeCustomTool;
    private executeAction;
    private failNode;
    private failRun;
    private settle;
    private appendLog;
    private appendLogInPlace;
    private requireRun;
}
export {};
