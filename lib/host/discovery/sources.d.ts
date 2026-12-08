import type { CapabilityDescriptor } from '../../shared/discovery.js';
import type { DiscoverySourceNote } from '../../shared/types.js';
import { type DiscoveryServices } from './services.js';
export interface CollectedSources {
    readonly descriptors: readonly CapabilityDescriptor[];
    readonly notes: readonly DiscoverySourceNote[];
}
interface SourceOptions {
    readonly skillCwd?: string;
    readonly timeoutMs: number;
    readonly signal: AbortSignal;
}
export declare function collectBaseSources(services: Pick<DiscoveryServices, 'tools' | 'skills' | 'pluginManager'>, options: SourceOptions): Promise<CollectedSources>;
export declare function collectMarketSources(market: DiscoveryServices['pluginMarket'], keywords: readonly string[], options: {
    readonly enabled: boolean;
    readonly timeoutMs: number;
    readonly signal: AbortSignal;
}): Promise<CollectedSources>;
export {};
