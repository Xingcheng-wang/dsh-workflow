import { type CreateWorkflowInput, type StudioBootstrap, type StudioRun, type StudioRunSummary, type StudioTaskInboxItem, type StudioWorkflow, type UpdateWorkflowInput } from '../../shared/studio.js';
export type StudioStoreErrorCode = 'invalid-file' | 'invalid-input' | 'not-found' | 'revision-conflict' | 'conflict' | 'store-full';
export declare class StudioStoreError extends Error {
    readonly code: StudioStoreErrorCode;
    readonly current?: StudioWorkflow | undefined;
    readonly details?: readonly string[] | undefined;
    constructor(code: StudioStoreErrorCode, message: string, current?: StudioWorkflow | undefined, details?: readonly string[] | undefined);
}
interface StudioStoreOptions {
    dir: string;
    now?: () => Date;
    idFactory?: () => string;
    maxFileBytes?: number;
    log?: (error: unknown) => void;
}
export declare class StudioStore {
    private readonly dir;
    private readonly workflowsFile;
    private readonly runsDir;
    private readonly clock;
    private readonly idFactory;
    private readonly maxFileBytes;
    private readonly log?;
    private workflows;
    private loaded;
    private readyPromise;
    private queue;
    constructor(options: StudioStoreOptions);
    ready(): Promise<void>;
    listWorkflows(): StudioWorkflow[];
    getWorkflow(id: string): StudioWorkflow | undefined;
    createWorkflow(input: CreateWorkflowInput): Promise<StudioWorkflow>;
    updateWorkflow(id: string, input: UpdateWorkflowInput): Promise<StudioWorkflow>;
    publishWorkflow(id: string, revisionValue: unknown): Promise<StudioWorkflow>;
    deleteWorkflow(id: string): Promise<void>;
    createRun(run: StudioRun): Promise<StudioRun>;
    saveRun(run: StudioRun): Promise<void>;
    getRun(id: string): Promise<StudioRun | undefined>;
    listRuns(limit?: number): Promise<StudioRunSummary[]>;
    listRunRecords(limit?: number): Promise<StudioRun[]>;
    listTasks(): Promise<StudioTaskInboxItem[]>;
    bootstrap(): Promise<StudioBootstrap>;
    activeRunForWorkflow(workflowId: string): Promise<StudioRun | undefined>;
    findEventWorkflows(eventKey: string): Promise<StudioWorkflow[]>;
    private runFile;
    private readWorkflowsFromDisk;
    private mutateWorkflows;
}
export {};
