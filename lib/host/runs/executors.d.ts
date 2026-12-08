import type { PublishedSnapshot, StepKind, StepLogEntry, StepNode } from '../../shared/types.js';
export type StepEvent = {
    type: 'log';
    level: StepLogEntry['level'];
    text: string;
} | {
    type: 'progress';
    percent: number;
    label?: string;
} | {
    type: 'output';
    payload: Record<string, unknown>;
} | {
    type: 'record';
    schemaId: string;
    payload: Record<string, unknown>;
} | {
    type: 'await-input';
    schemaId: string;
    prompt: string;
} | {
    type: 'done';
} | {
    type: 'fail';
    code: string;
    message: string;
};
export interface StepExecutorContext {
    readonly stepTitle: string;
    readonly node: StepNode;
    readonly definition: PublishedSnapshot;
    readonly stepDelayMs: number;
    delay(ms: number, signal: AbortSignal): Promise<void>;
    waitForInput(signal: AbortSignal): Promise<Record<string, unknown>>;
}
export interface StepExecutor {
    readonly id: 'simulated' | 'human' | 'wait' | 'auto';
    run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent>;
}
export declare class SimulatedExecutor implements StepExecutor {
    readonly id: "simulated";
    run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent>;
}
export declare class AutoExecutor implements StepExecutor {
    readonly id: "auto";
    run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent>;
}
export declare class HumanExecutor implements StepExecutor {
    readonly id: "human";
    run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent>;
}
export declare class WaitExecutor implements StepExecutor {
    readonly id: "wait";
    run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent>;
}
export declare function executorFor(kind: StepKind): StepExecutor;
