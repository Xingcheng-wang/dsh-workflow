import type { DiscoveryLlmStatus } from '../../shared/types.js';
import { type DefaultModelLike, type LlmServiceLike } from './services.js';
export interface ParsedRequirement {
    readonly intent: string;
    readonly keywords: readonly string[];
    readonly constraints: Readonly<Record<string, string>>;
}
export interface LlmParseOutcome {
    readonly parse?: ParsedRequirement;
    readonly status: DiscoveryLlmStatus;
}
export interface LlmParseInput {
    readonly text: string;
    readonly provider?: string;
    readonly model?: string;
}
export interface LlmRequirementParser {
    parse(input: LlmParseInput, signal: AbortSignal): Promise<LlmParseOutcome>;
}
/** Pull one JSON object out of a plain or fenced model response. */
export declare function extractJsonObject(raw: string): string | undefined;
export declare function parseRequirementPayload(raw: string): {
    ok: true;
    value: ParsedRequirement;
} | {
    ok: false;
    errors: string[];
};
export interface LlmParserOptions {
    readonly provider?: string;
    readonly model?: string;
}
export declare function createLlmParser(services: () => {
    llm?: LlmServiceLike;
    defaultModel?: DefaultModelLike;
}, options: LlmParserOptions): LlmRequirementParser;
