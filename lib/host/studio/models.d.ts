import type { StudioModelCatalog } from '../../shared/studio-agent.js';
interface LlmProviderLike {
    readonly id: string;
    readonly name: string;
}
interface LlmModelLike {
    readonly id: string;
    readonly name: string;
    readonly description?: string;
}
interface LlmServiceLike {
    listProviders(): ReadonlyArray<LlmProviderLike>;
    listModels(provider: string): Promise<ReadonlyArray<LlmModelLike>>;
    resolveModelInfo?(provider: string, model: string, signal?: AbortSignal): Promise<{
        readonly reasoning?: {
            readonly efforts: ReadonlyArray<{
                readonly id: string;
                readonly name: string;
                readonly description?: string;
            }>;
            readonly defaultEffort?: string;
        };
    }>;
}
interface DefaultModelLike {
    currentSelection(): {
        readonly provider: string;
        readonly model: string;
        readonly reasoningEffort?: string;
    } | undefined;
}
interface AgentPresetsLike {
    readonly defaultId?: string;
    list(): Promise<ReadonlyArray<{
        readonly id: string;
        readonly name?: string;
        readonly description?: string;
        readonly broken?: string;
    }>>;
}
export interface StudioModelServices {
    readonly llm?: LlmServiceLike;
    readonly defaultModel?: DefaultModelLike;
    readonly presets?: AgentPresetsLike;
}
export declare function loadStudioModelCatalog(services: StudioModelServices): Promise<StudioModelCatalog>;
export {};
