/** Lifecycle of one process definition. */
export type ProcessStatus = 'draft' | 'published' | 'archived';
/** How one step is executed. */
export type StepKind = 'human' | 'agent' | 'wait' | 'auto';
/** Built-in information-collection preset. */
export type PresetId = 'quote' | 'contact' | 'timeline' | 'document';
/** Process-level preset defaults; mutable business data. */
export type ProcessPresetMap = Readonly<Record<PresetId, boolean>>;
/** Where a discovered capability comes from. */
export type CapabilitySource = 'tool' | 'skill' | 'plugin' | 'market' | 'model' | 'human';
/** A persisted decision to implement one step with a discovered capability. */
export interface CapabilityBinding {
    readonly stepId: string;
    readonly source: CapabilitySource;
    readonly capabilityId: string;
    readonly name: string;
    readonly reason: string;
    readonly resolved: boolean;
    readonly installTarget?: string;
    readonly boundAt: string;
}
/** One ranked discovery result. */
export interface CapabilityCandidate {
    readonly id: string;
    readonly source: CapabilitySource;
    readonly name: string;
    readonly description: string;
    readonly reason: string;
    readonly score: number;
    readonly resolved: boolean;
    readonly installTarget?: string;
    readonly tags: readonly string[];
}
/** Whether one capability source answered during discovery. */
export interface DiscoverySourceNote {
    readonly source: CapabilitySource;
    readonly status: 'ok' | 'skipped' | 'error';
    readonly count: number;
    readonly message?: string;
}
/** How the requirement text was interpreted. */
export interface DiscoveryLlmStatus {
    readonly status: 'ok' | 'fallback' | 'unavailable';
    readonly provider?: string;
    readonly model?: string;
    readonly message?: string;
}
/** Complete result of POST /discover. */
export interface DiscoveryResult {
    readonly intent: string;
    readonly keywords: readonly string[];
    readonly constraints: Readonly<Record<string, string>>;
    readonly candidates: readonly CapabilityCandidate[];
    readonly llm: DiscoveryLlmStatus;
    readonly sources: readonly DiscoverySourceNote[];
    readonly generatedAt: string;
}
/** Payload of POST /discover. */
export interface DiscoverRequest {
    readonly processId?: string;
    readonly stepId?: string;
    readonly text: string;
}
/** Response envelope of POST /discover. */
export interface DiscoveryResponse {
    readonly discovery: DiscoveryResult;
}
/** Trade lane shown on the map and in the inspector. */
export interface Lane {
    readonly origin: string;
    readonly destination: string;
    readonly commodity: string;
}
/** Canvas position of one step. */
export interface NodePosition {
    readonly x: number;
    readonly y: number;
}
/** One executable step in a process definition. */
export interface StepNode {
    readonly id: string;
    readonly kind: StepKind;
    readonly title: string;
    readonly description: string;
    readonly requirement: string;
    readonly bindingId: string | null;
    readonly config: Record<string, unknown>;
    readonly presets: Record<string, boolean>;
    readonly position: NodePosition;
}
/** One directed connection between two steps. */
export interface ProcessEdge {
    readonly id: string;
    readonly from: string;
    readonly to: string;
}
/** Immutable definition captured when a process is published. */
export interface PublishedSnapshot {
    readonly version: number;
    readonly publishedAt: string;
    readonly name: string;
    readonly description: string;
    readonly lane: Lane;
    readonly nodes: readonly StepNode[];
    readonly edges: readonly ProcessEdge[];
    readonly bindings: Readonly<Record<string, CapabilityBinding>>;
}
/** One process definition as stored and returned by the Host API. */
export interface ProcessRecord {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly status: ProcessStatus;
    readonly pinned: boolean;
    readonly pinnedAt: string | null;
    readonly version: number;
    readonly publishedVersion: number | null;
    readonly published: PublishedSnapshot | null;
    readonly lane: Lane;
    readonly nodes: readonly StepNode[];
    readonly edges: readonly ProcessEdge[];
    readonly presets: ProcessPresetMap;
    readonly bindings: Readonly<Record<string, CapabilityBinding>>;
    readonly revision: number;
    readonly createdAt: string;
    readonly updatedAt: string;
}
/** Phase 1A record shape, kept only for formatVersion 1 migration. */
export interface ProcessRecordV1 {
    readonly id: string;
    readonly name: string;
    readonly description: string;
    readonly status: ProcessStatus;
    readonly revision: number;
    readonly createdAt: string;
    readonly updatedAt: string;
}
/** Phase 1A store file. */
export interface StoreFileV1 {
    readonly formatVersion: 1;
    readonly updatedAt: string;
    readonly processes: readonly ProcessRecordV1[];
}
/** Current on-disk store file. */
export interface StoreFile {
    readonly formatVersion: 2;
    readonly updatedAt: string;
    readonly processes: readonly ProcessRecord[];
}
/** Incremental process change before the store assigns its sequence number. */
export type ProcessEventInput = {
    readonly type: 'created' | 'updated';
    readonly process: ProcessRecord;
} | {
    readonly type: 'deleted';
    readonly id: string;
};
/** Incremental process change published to SSE clients. */
export type ProcessEvent = {
    readonly seq: number;
    readonly type: 'created' | 'updated';
    readonly process: ProcessRecord;
} | {
    readonly seq: number;
    readonly type: 'deleted';
    readonly id: string;
};
/** Payload of GET /trade-flow/api/processes. */
export interface ProcessListResponse {
    readonly processes: readonly ProcessRecord[];
}
/** Payload of POST/GET/PATCH on one process. */
export interface ProcessResponse {
    readonly process: ProcessRecord;
    readonly warnings?: readonly string[];
}
/** Error envelope shared by every non-2xx API response. */
export interface ApiErrorBody {
    readonly error: string;
    readonly message?: string;
    readonly details?: readonly string[];
    readonly current?: ProcessRecord;
}
/** Portable process content carried by an export file. */
export interface ExportProcess {
    readonly name: string;
    readonly description: string;
    readonly lane: Lane;
    readonly nodes: readonly StepNode[];
    readonly edges: readonly ProcessEdge[];
    readonly presets: ProcessPresetMap;
    readonly bindings: Readonly<Record<string, CapabilityBinding>>;
}
/** Strict export envelope accepted by POST /trade-flow/api/import. */
export interface ExportDocument {
    readonly format: 'tradeflow';
    readonly version: 1;
    readonly app: 'dsh-trade-flow';
    readonly exportedAt: string;
    readonly process: ExportProcess;
}
/** Lifecycle of one run. */
export type RunStatus = 'queued' | 'running' | 'paused' | 'interrupted' | 'completed' | 'failed' | 'cancelled';
/** Lifecycle of one step within a run. */
export type StepStatus = 'pending' | 'running' | 'awaiting-input' | 'succeeded' | 'failed' | 'skipped';
export interface RunError {
    readonly code: string;
    readonly message: string;
}
export interface StepLogEntry {
    readonly at: string;
    readonly level: 'info' | 'warn' | 'error';
    readonly text: string;
}
export interface StepProgress {
    readonly percent: number;
    readonly label?: string;
}
/** One step's persisted execution state. */
export interface StepRun {
    readonly stepId: string;
    readonly title: string;
    readonly kind: StepKind;
    readonly attempt: number;
    readonly status: StepStatus;
    readonly input?: Record<string, unknown>;
    readonly output?: Record<string, unknown>;
    readonly progress?: StepProgress;
    readonly prompt?: {
        readonly schemaId: string;
        readonly text: string;
    };
    readonly logs: readonly StepLogEntry[];
    readonly error?: RunError;
    readonly startedAt?: string;
    readonly endedAt?: string;
}
export interface RecordFile {
    readonly id: string;
    readonly name: string;
    readonly mime: string;
    readonly size: number;
}
export interface CollectedRecord {
    readonly id: string;
    readonly runId: string;
    readonly stepId: string;
    readonly schemaId: string;
    readonly payload: Record<string, unknown>;
    readonly files: readonly RecordFile[];
    readonly createdAt: string;
}
/** Effective preset selection captured when a run starts. */
export interface RunPresetPlan {
    readonly process: ProcessPresetMap;
    readonly steps: Readonly<Record<string, ProcessPresetMap>>;
}
/** Stored run shape; `stepStatus` is derived in RunView. */
export interface RunRecord {
    readonly id: string;
    readonly processId: string;
    readonly processVersion: number;
    readonly mode: 'simulated';
    readonly status: RunStatus;
    readonly pauseRequested: boolean;
    readonly definition: PublishedSnapshot;
    readonly steps: readonly StepRun[];
    readonly records: readonly CollectedRecord[];
    readonly presetPlan: RunPresetPlan;
    readonly startedAt: string;
    readonly endedAt?: string;
    readonly error?: RunError;
    readonly revision: number;
}
/** Wire shape returned by GET /runs/:id and per-run SSE. */
export interface RunView extends RunRecord {
    readonly stepStatus: Record<string, StepStatus>;
}
/** Compact run state used for lists and global discovery. */
export interface RunSummary {
    readonly id: string;
    readonly processId: string;
    readonly processVersion: number;
    readonly mode: 'simulated';
    readonly status: RunStatus;
    readonly pauseRequested: boolean;
    readonly startedAt: string;
    readonly endedAt?: string;
    readonly totalSteps: number;
    readonly succeededSteps: number;
    readonly currentStepId: string | null;
    readonly currentStepTitle: string | null;
    readonly progress: number;
    readonly error?: RunError;
}
export interface RunListResponse {
    readonly runs: readonly RunSummary[];
}
export interface RunResponse {
    readonly run: RunView;
}
export interface FileUploadResponse {
    readonly file: RecordFile;
}
/** Run summary increment on the workbench SSE stream. */
export interface RunSummaryEvent {
    readonly seq: number;
    readonly type: 'run';
    readonly run: RunSummary;
}
