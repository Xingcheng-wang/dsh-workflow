export declare const STUDIO_FORMAT_VERSION: 1;
export declare const STUDIO_MAX_WORKFLOWS = 100;
export declare const STUDIO_MAX_NODES = 200;
export declare const STUDIO_MAX_EDGES = 500;
export declare const STUDIO_MAX_NAME = 120;
export declare const STUDIO_MAX_DESCRIPTION = 2000;
export declare const STUDIO_MAX_TITLE = 160;
export declare const STUDIO_MAX_FIELD_TEXT = 20000;
export declare const STUDIO_MAX_BRANCHES = 8;
export declare const STUDIO_MAX_FORM_FIELDS = 24;
export declare const STUDIO_MAX_LOG_ENTRIES = 400;
export declare const STUDIO_MAX_RUNS = 200;
export declare const STUDIO_MAX_TOOLS = 40;
export declare const STUDIO_MAX_TOOL_PARAMS = 16;
export declare const STUDIO_MAX_TOOL_NAME = 80;
export declare const STUDIO_MAX_TOOL_DESCRIPTION = 600;
export declare const NODE_CATEGORIES: readonly ["source", "control", "action"];
export type NodeCategory = typeof NODE_CATEGORIES[number];
export declare const PRIMITIVES: readonly ["event", "router", "call", "end", "human", "agent", "action"];
export type Primitive = typeof PRIMITIVES[number];
export declare const FIELD_TYPES: readonly ["text", "textarea", "number", "boolean", "select", "date", "file", "form", "branches"];
export type FieldType = typeof FIELD_TYPES[number];
export declare const FORM_FIELD_TYPES: readonly ["text", "textarea", "number", "date", "select"];
export type FormFieldType = typeof FORM_FIELD_TYPES[number];
export declare const BRANCH_OPERATORS: readonly ["equals", "not_equals", "contains", "gt", "gte", "lt", "lte", "exists"];
export type BranchOperator = typeof BRANCH_OPERATORS[number];
export interface SelectOption {
    readonly value: string;
    readonly label: string;
}
export interface FormFieldDefinition {
    readonly key: string;
    readonly label: string;
    readonly type: FormFieldType;
    readonly required?: boolean;
    readonly placeholder?: string;
    readonly defaultValue?: string;
    readonly options?: readonly SelectOption[];
}
export declare const TOOL_HANDLERS: readonly ["log", "http", "agent"];
export type CustomToolHandler = typeof TOOL_HANDLERS[number];
export interface CustomToolDefinition {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly icon: string;
    readonly handler: CustomToolHandler;
    readonly parameters: readonly FormFieldDefinition[];
    readonly messageTemplate: string;
    readonly promptTemplate: string;
    readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    readonly urlTemplate: string;
    readonly bodyTemplate: string;
    readonly dryRun: boolean;
    readonly trade?: boolean;
    readonly builtin?: boolean;
    readonly version: number;
    readonly createdAt: string;
    readonly updatedAt: string;
}
export interface BranchDefinition {
    readonly id: string;
    readonly label: string;
    readonly field: string;
    readonly operator: BranchOperator;
    readonly value: string;
    readonly isDefault?: boolean;
}
export interface FieldDefinition {
    readonly key: string;
    readonly label: string;
    readonly type: FieldType;
    readonly required?: boolean;
    readonly placeholder?: string;
    readonly help?: string;
    readonly options?: readonly SelectOption[];
    readonly defaultValue?: unknown;
    readonly min?: number;
    readonly max?: number;
}
export interface NodeTypeDefinition {
    readonly id: string;
    readonly label: string;
    readonly category: NodeCategory;
    readonly primitive: Primitive;
    readonly mode: string;
    readonly icon: string;
    readonly accent: string;
    readonly description: string;
    readonly fields: readonly FieldDefinition[];
    readonly defaultTitle: string;
    readonly available?: boolean;
    readonly trade?: boolean;
    readonly customTool?: boolean;
}
export interface StudioNodePosition {
    readonly x: number;
    readonly y: number;
}
export interface StudioNode {
    readonly id: string;
    readonly typeId: string;
    readonly title: string;
    readonly description: string;
    readonly position: StudioNodePosition;
    readonly fields: Record<string, unknown>;
    readonly tool?: CustomToolDefinition;
}
export interface StudioEdge {
    readonly id: string;
    readonly from: string;
    readonly to: string;
    readonly fromPort: string;
}
export type WorkflowStatus = 'draft' | 'published';
export interface WorkflowConfigEntry {
    readonly key: string;
    readonly value: string;
}
export interface StudioWorkflow {
    readonly id: string;
    readonly accountId: string;
    readonly name: string;
    readonly description: string;
    readonly status: WorkflowStatus;
    readonly revision: number;
    readonly version: number;
    readonly publishedVersion: number | null;
    readonly publishedAt: string | null;
    readonly nodes: readonly StudioNode[];
    readonly edges: readonly StudioEdge[];
    readonly tools: readonly CustomToolDefinition[];
    readonly config: readonly WorkflowConfigEntry[];
    readonly createdAt: string;
    readonly updatedAt: string;
}
export type StudioRunStatus = 'running' | 'awaiting-human' | 'awaiting-event' | 'completed' | 'failed' | 'cancelled';
export type StudioNodeStatus = 'pending' | 'running' | 'awaiting-human' | 'awaiting-event' | 'succeeded' | 'failed' | 'skipped' | 'cancelled';
export type StudioTaskStatus = 'pending' | 'submitted' | 'approved' | 'rejected' | 'cancelled';
export type StudioTaskDecision = 'submitted' | 'approved' | 'rejected';
export interface StudioTask {
    id: string;
    runId: string;
    workflowId: string;
    workflowName: string;
    nodeId: string;
    nodeTitle: string;
    mode: 'input' | 'approval';
    instructions: string;
    form: readonly FormFieldDefinition[];
    payload: unknown;
    status: StudioTaskStatus;
    values: Record<string, unknown> | null;
    note: string;
    createdAt: string;
    decidedAt: string | null;
}
export interface StudioWait {
    nodeId: string;
    eventKey: string;
    status: 'pending' | 'received' | 'cancelled';
    createdAt: string;
    receivedAt: string | null;
    simulated?: boolean;
}
export interface StudioRunNode {
    id: string;
    status: StudioNodeStatus;
    attempts: number;
    startedAt: string | null;
    endedAt: string | null;
    input: unknown;
    output: unknown;
    error: string | null;
    logs: string[];
}
export interface StudioRunLog {
    at: string;
    level: 'info' | 'warn' | 'error';
    text: string;
    nodeId?: string;
}
export interface StudioGraphSnapshot {
    readonly nodes: readonly StudioNode[];
    readonly edges: readonly StudioEdge[];
}
export interface StudioRun {
    id: string;
    accountId: string;
    workflowId: string;
    workflowName: string;
    workflowVersion: number;
    status: StudioRunStatus;
    triggerNodeId: string;
    graph: StudioGraphSnapshot;
    config: Record<string, string>;
    edgeStates: Record<string, 'pending' | 'delivered' | 'dead'>;
    nodeInputs: Record<string, unknown[]>;
    nodes: Record<string, StudioRunNode>;
    tasks: StudioTask[];
    waits: StudioWait[];
    logs: StudioRunLog[];
    parentRunId?: string;
    parentNodeId?: string;
    parentIteration?: number;
    depth?: number;
    callStack?: string[];
    createdAt: string;
    startedAt: string;
    endedAt: string | null;
}
export interface StudioRunSummary {
    readonly id: string;
    readonly workflowId: string;
    readonly workflowName: string;
    readonly status: StudioRunStatus;
    readonly createdAt: string;
    readonly startedAt: string;
    readonly endedAt: string | null;
    readonly pendingTasks: number;
}
export interface StudioTaskInboxItem extends StudioTask {
    readonly runStatus: StudioRunStatus;
}
export interface StudioBootstrap {
    readonly workflows: readonly StudioWorkflow[];
    readonly runs: readonly StudioRunSummary[];
    readonly tasks: readonly StudioTaskInboxItem[];
}
export interface StudioWorkflowResponse {
    readonly workflow: StudioWorkflow;
}
export interface StudioRunResponse {
    readonly run: StudioRun;
}
export interface StudioTaskResponse {
    readonly task: StudioTask;
}
export interface StudioErrorBody {
    readonly error: string;
    readonly message?: string;
    readonly details?: readonly string[];
    readonly current?: StudioWorkflow;
}
export interface CreateWorkflowInput {
    readonly name: string;
    readonly description?: string;
    readonly accountId?: string;
}
export interface UpdateWorkflowInput {
    readonly revision: number;
    readonly name?: string;
    readonly description?: string;
    readonly nodes?: readonly StudioNode[];
    readonly edges?: readonly StudioEdge[];
    readonly tools?: readonly CustomToolDefinition[];
    readonly config?: readonly WorkflowConfigEntry[];
}
export declare function isTerminalRun(status: StudioRunStatus): boolean;
export declare function isActiveNode(status: StudioNodeStatus): boolean;
export declare function isRecord(value: unknown): value is Record<string, unknown>;
export declare function clipText(value: unknown, max?: number): string;
export declare function parseFormFields(value: unknown): FormFieldDefinition[];
export declare function parseBranches(value: unknown): BranchDefinition[];
