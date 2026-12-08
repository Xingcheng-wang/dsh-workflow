export interface StudioAgentToolCall {
    readonly id: string;
    readonly name: string;
    readonly arguments: string;
    readonly status: 'running' | 'completed' | 'failed';
    readonly result?: string;
    readonly error?: string;
}
export interface StudioAgentModelRequest {
    readonly provider?: string;
    readonly model?: string;
    readonly reasoningEffort?: string;
    readonly maxTokens?: number;
}
export interface StudioAgentQuestionOption {
    readonly label: string;
    readonly description?: string;
}
export interface StudioAgentQuestion {
    readonly id: string;
    readonly question: string;
    readonly detail?: string;
    readonly header?: string;
    readonly options?: readonly StudioAgentQuestionOption[];
    readonly multiSelect?: boolean;
}
export interface StudioAgentAnswer {
    readonly answers: ReadonlyArray<{
        readonly id: string;
        readonly selected: readonly string[];
        readonly custom?: string;
    }>;
}
export interface StudioAgentRunInput {
    readonly prompt: string;
    readonly title: string;
    readonly timeoutMs: number;
    readonly model?: StudioAgentModelRequest;
    readonly signal?: AbortSignal;
    readonly preset?: string;
    readonly cwd?: string;
    readonly onLog?: (message: string) => void;
    readonly onQuestion?: (questions: readonly StudioAgentQuestion[]) => Promise<StudioAgentAnswer>;
}
export interface StudioAgentModel {
    readonly provider: string;
    readonly model: string;
    readonly reasoningEffort?: string;
    readonly maxTokens?: number;
}
export interface StudioAgentRunResult {
    readonly text: string;
    readonly sessionId: string;
    readonly model: StudioAgentModel;
    readonly toolCalls: readonly StudioAgentToolCall[];
    readonly reason: string;
}
export interface StudioAgentRunner {
    available(): boolean;
    run(input: StudioAgentRunInput): Promise<StudioAgentRunResult>;
}
interface AgentSessionLike {
    readonly seq: number;
    append(type: string, data: unknown): unknown;
}
interface AgentContextLike {
    on(event: 'session/event', listener: (session: unknown, event: unknown) => void): () => void;
}
interface AgentLike {
    readonly id: string;
    readonly status?: string;
    readonly session: AgentSessionLike;
    readonly ctx: AgentContextLike;
    followup(message: unknown): void;
    whenIdle(): Promise<void>;
    cancel(cause: unknown, options?: unknown): void;
}
interface AgentHandleLike {
    readonly agent: AgentLike;
    dispose(): Promise<void>;
}
interface AgentCreateOptionsLike {
    readonly sessionId: string;
    readonly meta?: Record<string, unknown>;
    readonly agentOptions?: StudioAgentModel;
    readonly signal?: AbortSignal;
    readonly setup?: (agentCtx: unknown, agent: AgentLike) => void | Promise<void>;
}
interface AgentRegistryLike {
    create(options: AgentCreateOptionsLike): Promise<AgentHandleLike>;
}
interface DefaultModelLike {
    currentSelection(): StudioAgentModel | undefined;
}
interface LlmListerLike {
    listProviders(): ReadonlyArray<{
        readonly id: string;
        readonly name: string;
    }>;
    listModels(provider: string): Promise<ReadonlyArray<{
        readonly id: string;
        readonly name: string;
    }>>;
    resolveModelInfo?(provider: string, model: string, signal?: AbortSignal): Promise<{
        readonly reasoning?: {
            readonly efforts: ReadonlyArray<{
                readonly id: string;
                readonly name: string;
            }>;
            readonly defaultEffort?: string;
        };
    }>;
}
interface SubagentsLike {
    waitForTreeWork(agent: AgentLike): Promise<boolean>;
}
interface LoaderLike {
    await(): Promise<void>;
}
interface SessionsLike {
    flush(session: unknown): Promise<boolean>;
}
export interface StudioAgentServices {
    readonly agents?: AgentRegistryLike;
    readonly defaultModel?: DefaultModelLike;
    readonly llm?: LlmListerLike;
    readonly subagents?: SubagentsLike;
    readonly loader?: LoaderLike;
    readonly sessions?: SessionsLike;
}
export interface StudioAgentRunnerOptions {
    readonly services: () => StudioAgentServices;
    readonly cwd?: string;
    readonly defaultTimeoutMs?: number;
    readonly maxToolCalls?: number;
    readonly maxTextChars?: number;
    readonly log?: (error: unknown) => void;
}
export declare function createStudioAgentRunner(options: StudioAgentRunnerOptions): StudioAgentRunner;
export {};
