import type { DiscoveryResult, ProcessRecord } from '../../shared/types.js';
import { type DiscoveryServices } from './services.js';
export interface DiscoveryInput {
    readonly text: string;
    readonly process?: ProcessRecord;
    readonly stepId?: string;
}
export interface DiscoveryServiceOptions {
    readonly services: () => DiscoveryServices;
    readonly llmProvider?: string;
    readonly llmModel?: string;
    readonly skillCwd?: string;
    readonly marketEnabled: boolean;
    readonly timeoutMs: number;
    readonly marketTimeoutMs: number;
    readonly now?: () => Date;
}
export declare function buildRequirementText(process: ProcessRecord | undefined, stepId: string | undefined, text: string): string;
export declare class DiscoveryService {
    private readonly options;
    private readonly parser;
    constructor(options: DiscoveryServiceOptions);
    discover(input: DiscoveryInput, signal: AbortSignal): Promise<DiscoveryResult>;
}
