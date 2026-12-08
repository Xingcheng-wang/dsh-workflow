import { type Validation } from './process.js';
import type { CollectedRecord, ProcessEdge, PublishedSnapshot, RecordFile, RunRecord, RunStatus, RunSummary, RunView, StepLogEntry, StepNode, StepStatus } from './types.js';
export declare const RUN_FORMAT_VERSION: 1;
export declare const MAX_STEP_INPUT_BYTES: number;
export declare const MAX_STEP_INPUT_DEPTH = 8;
export declare const MAX_STEP_OUTPUT_BYTES: number;
export declare const MAX_STEP_LOGS = 100;
export declare const MAX_LOG_TEXT = 500;
export declare const MAX_TOTAL_LOGS = 500;
export declare const MAX_RECORDS_PER_RUN = 100;
export declare const MAX_RECORD_BYTES: number;
export declare const MAX_RUN_FILE_BYTES: number;
export declare const MAX_RUNS_PER_PROCESS = 20;
export declare const RUN_STATUSES: readonly ["queued", "running", "paused", "interrupted", "completed", "failed", "cancelled"];
export declare const STEP_STATUSES: readonly ["pending", "running", "awaiting-input", "succeeded", "failed", "skipped"];
export declare function isRunStatus(value: unknown): value is RunStatus;
export declare function isStepStatus(value: unknown): value is StepStatus;
export declare function isTerminalRunStatus(status: RunStatus): boolean;
/** Active includes interrupted: it must be resumed or cancelled before a new run. */
export declare function isActiveRunStatus(status: RunStatus): boolean;
/**
 * Kahn topological order with definition order as the tie-breaker. All roots
 * run; a cycle is rejected with the blocked node titles.
 */
export declare function orderStepIds(nodes: readonly StepNode[], edges: readonly ProcessEdge[]): Validation<string[]>;
export declare function processGraph(value: PublishedSnapshot): Validation<{
    nodes: StepNode[];
    edges: ProcessEdge[];
}>;
export declare function validateStepInput(value: unknown): Validation<Record<string, unknown>>;
export declare function validateStepOutput(value: unknown): Validation<Record<string, unknown>>;
export declare function createRunRecord(input: {
    id: string;
    processId: string;
    processVersion: number;
    snapshot: PublishedSnapshot;
    now: string;
    presets?: unknown;
}): RunRecord;
export declare function stepStatusMap(run: RunRecord): Record<string, StepStatus>;
export declare function buildRunView(run: RunRecord): RunView;
export declare function summarizeRun(run: RunRecord): RunSummary;
export declare function makeLog(text: string, at: string, level?: StepLogEntry['level']): StepLogEntry;
export declare function makeRecord(input: {
    id: string;
    runId: string;
    stepId: string;
    schemaId: string;
    payload: Record<string, unknown>;
    files?: readonly RecordFile[];
    createdAt: string;
}): CollectedRecord;
