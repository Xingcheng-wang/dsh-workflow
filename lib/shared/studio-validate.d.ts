import { type StudioEdge, type StudioNode } from './studio.js';
export interface RunnableValidation {
    readonly ok: boolean;
    readonly errors: readonly string[];
    readonly triggerNodeId?: string;
}
export declare function findDefaultTrigger(nodes: readonly StudioNode[]): StudioNode | undefined;
export declare function findTrigger(nodes: readonly StudioNode[], requestedId?: string): StudioNode | undefined;
export declare function validateRunnableGraph(nodes: readonly StudioNode[], edges: readonly StudioEdge[], requestedTriggerId?: string): RunnableValidation;
