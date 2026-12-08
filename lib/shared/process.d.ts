import type { ExportDocument, ExportProcess, Lane, ProcessEdge, ProcessPresetMap, StepKind, StepNode } from './types.js';
export declare const EXPORT_FORMAT: "tradeflow";
export declare const EXPORT_VERSION: 1;
export declare const EXPORT_APP: "dsh-trade-flow";
export declare const MAX_NODES = 100;
export declare const MAX_EDGES = 300;
export declare const MAX_NODE_TITLE = 200;
export declare const MAX_NODE_DESCRIPTION = 2000;
export declare const MAX_NODE_REQUIREMENT = 4000;
export declare const MAX_LANE_FIELD = 120;
export declare const MAX_NODE_CONFIG_BYTES: number;
export declare const MAX_NODE_CONFIG_DEPTH = 8;
export declare const MAX_GRAPH_BYTES: number;
export declare const MAX_IMPORT_BYTES: number;
export declare const MAX_POSITION = 1000000;
export declare const MAX_LIBRARY_BYTES: number;
export declare const STEP_KINDS: readonly ["human", "agent", "wait", "auto"];
export declare const PRESET_KEYS: readonly import("./types.js").PresetId[];
export type Validation<T> = {
    readonly ok: true;
    readonly value: T;
} | {
    readonly ok: false;
    readonly errors: readonly string[];
};
export declare function defaultLane(): Lane;
export declare function isStepKind(value: unknown): value is StepKind;
export declare function validateLane(value: unknown): Validation<Lane>;
/** Validate a plain JSON object independent of the process config limits. */
export declare function validateJsonObject(value: unknown, options: {
    label: string;
    maxDepth: number;
    maxBytes: number;
}): Validation<Record<string, unknown>>;
export declare function validateNodes(value: unknown): Validation<StepNode[]>;
export declare function validateEdges(value: unknown, nodeIds: ReadonlySet<string>): Validation<ProcessEdge[]>;
export declare function graphBytes(nodes: readonly StepNode[], edges: readonly ProcessEdge[]): number;
export declare function validateGraph(nodesValue: unknown, edgesValue: unknown, options?: {
    readonly requireNodes?: boolean;
}): Validation<{
    readonly nodes: StepNode[];
    readonly edges: ProcessEdge[];
}>;
export declare function validateProcessPresets(value: unknown): Validation<ProcessPresetMap>;
export declare function validateExportDocument(value: unknown): Validation<ExportDocument>;
export declare function createExportDocument(content: ExportProcess, exportedAt: string): ExportDocument;
