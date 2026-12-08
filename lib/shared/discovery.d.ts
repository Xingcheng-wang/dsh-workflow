import type { CapabilityBinding, CapabilityCandidate, CapabilitySource, ProcessRecord } from './types.js';
export declare const CAPABILITY_SOURCES: readonly CapabilitySource[];
export declare const CAPABILITY_SOURCE_META: Readonly<Record<CapabilitySource, {
    readonly label: string;
    readonly plural: string;
    readonly order: number;
}>>;
/** One capability as collected from a DSH service, before ranking. */
export interface CapabilityDescriptor {
    readonly id: string;
    readonly source: CapabilitySource;
    readonly name: string;
    readonly description: string;
    readonly tags: readonly string[];
    readonly resolved: boolean;
    readonly installTarget?: string;
    readonly note?: string;
}
export interface KeywordResult {
    readonly intent: string;
    readonly keywords: readonly string[];
}
/** Deterministic Chinese/English keyword extraction with no network dependency. */
export declare function extractKeywords(text: string, limit?: number): KeywordResult;
/** Rank local descriptors with exact-name > name > tag > description scoring. */
export declare function rankCandidates(descriptors: readonly CapabilityDescriptor[], keywords: readonly string[], limit?: number): CapabilityCandidate[];
/** Final fallback when no installed capability fits. */
export declare function directModelCandidate(): CapabilityCandidate;
/** Last-resort option: a person does the work offline. */
export declare function humanCandidate(): CapabilityCandidate;
export declare function isCapabilitySource(value: unknown): value is CapabilitySource;
/** Validate one binding from the wire or disk. */
export declare function normalizeBinding(value: unknown): {
    ok: true;
    value: CapabilityBinding;
} | {
    ok: false;
    errors: string[];
};
/** Validate a step-id-keyed binding map. */
export declare function normalizeBindings(value: unknown): {
    ok: true;
    value: Readonly<Record<string, CapabilityBinding>>;
} | {
    ok: false;
    errors: string[];
};
export declare function bindingFromCandidate(candidate: CapabilityCandidate, stepId: string, boundAt: string): CapabilityBinding;
/** Human-readable publish warnings for bindings that do not resolve yet. */
export declare function unresolvedBindingWarnings(process: ProcessRecord): string[];
