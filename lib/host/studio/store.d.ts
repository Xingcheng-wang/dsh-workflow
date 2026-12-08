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
    private guestTutorialSeeded;
    private tutorialVersion;
    private loaded;
    private readyPromise;
    private queue;
    constructor(options: StudioStoreOptions);
    ready(): Promise<void>;
    listWorkflows(accountId?: string): StudioWorkflow[];
    getWorkflow(id: string, accountId?: string): StudioWorkflow | undefined;
    createWorkflow(input: CreateWorkflowInput): Promise<StudioWorkflow>;
    updateWorkflow(id: string, input: UpdateWorkflowInput, accountId?: string): Promise<StudioWorkflow>;
    publishWorkflow(id: string, revisionValue: unknown, accountId?: string): Promise<StudioWorkflow>;
    deleteWorkflow(id: string, accountId?: string): Promise<void>;
    purgeAccount(accountId: string): Promise<{
        workflows: number;
        runs: number;
    }>;
    createRun(run: StudioRun): Promise<StudioRun>;
    saveRun(run: StudioRun): Promise<void>;
    getRun(id: string): Promise<StudioRun | undefined>;
    listRuns(accountId?: string, limit?: number): Promise<StudioRunSummary[]>;
    listRunRecords(limit?: number): Promise<StudioRun[]>;
    listTasks(accountId?: string): Promise<StudioTaskInboxItem[]>;
    bootstrap(accountId?: string): Promise<StudioBootstrap>;
    activeRunForWorkflow(workflowId: string): Promise<StudioRun | undefined>;
    findEventWorkflows(eventKey: string, accountId?: string): Promise<StudioWorkflow[]>;
    private seededWorkflow;
    private runFile;
    private readWorkflowsFromDisk;
    private mutateWorkflows;
}
export {};
