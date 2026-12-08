import type { Context } from '@deepseek-ai/cordis';
/** Minimal shapes of the optional DSH services used by discovery. */
export interface LlmChunkLike {
    readonly type: string;
    readonly index?: number;
    readonly text?: string;
    readonly reason?: {
        readonly kind?: string;
        readonly failure?: {
            readonly message?: string;
        };
    };
}
export interface LlmUserMessageLike {
    readonly role: 'user';
    readonly content: ReadonlyArray<{
        readonly type: 'text';
        readonly text: string;
    }>;
}
export interface LlmStreamOptionsLike {
    readonly provider: string;
    readonly model: string;
    readonly system?: string;
    readonly messages: ReadonlyArray<LlmUserMessageLike>;
    readonly temperature?: number;
    readonly maxTokens?: number;
    readonly signal?: AbortSignal;
}
export interface LlmProviderLike {
    readonly id: string;
    readonly name: string;
}
export interface LlmModelLike {
    readonly id: string;
    readonly name: string;
}
export interface LlmServiceLike {
    listProviders(): ReadonlyArray<LlmProviderLike>;
    listModels(provider: string): Promise<ReadonlyArray<LlmModelLike>>;
    stream(options: LlmStreamOptionsLike): AsyncIterable<LlmChunkLike>;
}
export interface DefaultModelLike {
    currentSelection(): {
        readonly provider: string;
        readonly model: string;
    };
}
export interface ToolLike {
    readonly name: string;
    readonly description: string;
}
export interface ToolServiceLike {
    getAll(): ReadonlyArray<ToolLike>;
}
export interface SkillLike {
    readonly name: string;
    readonly description: string;
    readonly whenToUse?: string;
    readonly source?: string;
    readonly provider?: string;
}
export interface SkillServiceLike {
    list(options?: {
        readonly cwd?: string;
        readonly signal?: AbortSignal;
    }): Promise<ReadonlyArray<SkillLike>>;
}
export interface BundleMetaLike {
    readonly title?: unknown;
    readonly description?: unknown;
}
export interface BundleRowLike {
    readonly rowId?: string;
    readonly meta?: BundleMetaLike;
}
export interface BundleLike {
    readonly name: string;
    readonly description?: string;
    readonly meta?: BundleMetaLike;
    readonly enabled?: boolean;
    readonly installed?: boolean;
    readonly availability?: string;
    readonly rows?: readonly BundleRowLike[];
}
export interface PluginManagerLike {
    listBundles(): Promise<ReadonlyArray<BundleLike>>;
}
export interface MarketIndexLike {
    readonly url: string;
    readonly error?: string;
}
export interface MarketQueryLike {
    readonly text?: string;
    readonly sort: {
        readonly kind: 'relevance';
    };
    readonly offset: number;
    readonly limit: number;
}
export interface MarketEntryLike {
    readonly name: string;
    readonly title?: unknown;
    readonly description?: unknown;
    readonly metadata?: {
        readonly keywords?: readonly string[];
        readonly category?: string;
    };
    readonly installation?: {
        readonly status?: string;
    };
}
export interface MarketSearchLike {
    readonly entries?: readonly MarketEntryLike[];
}
export interface PluginMarketLike {
    listIndexes(): ReadonlyArray<MarketIndexLike>;
    search(url: string, query: MarketQueryLike): Promise<MarketSearchLike>;
}
export interface DiscoveryServices {
    readonly llm?: LlmServiceLike;
    readonly defaultModel?: DefaultModelLike;
    readonly tools?: ToolServiceLike;
    readonly skills?: SkillServiceLike;
    readonly pluginManager?: PluginManagerLike;
    readonly pluginMarket?: PluginMarketLike;
}
/** Read one optional cordis service without widening the Context type. */
export declare function service<T>(ctx: Context, name: string): T | undefined;
export declare function clip(text: string, max: number): string;
/** Select a display string from a localized value. */
export declare function localizedText(value: unknown, fallback?: string): string;
export declare function errorMessage(error: unknown): string;
/** Reject when `work` does not settle before `ms`, or when the parent aborts. */
export declare function withDeadline<T>(work: Promise<T>, parent: AbortSignal, ms: number): Promise<T>;
