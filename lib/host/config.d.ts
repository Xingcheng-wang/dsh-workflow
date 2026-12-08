import Schema from '@deepseek-ai/schemastery';
export interface TradeFlowConfig {
    dshHome?: string;
    storeFile?: string;
    mapFile?: string;
    maxBodyBytes: number;
    heartbeatMs: number;
    simulationStepMs: number;
    agentTimeoutMs?: number;
    maxFileBytes: number;
    llm?: {
        provider?: string;
        model?: string;
    };
    skillCwd?: string;
    discoveryTimeoutMs?: number;
    marketEnabled?: boolean;
    marketTimeoutMs?: number;
}
export declare const Config: Schema<TradeFlowConfig>;
export declare function resolveStoreFile(config: Pick<TradeFlowConfig, 'dshHome' | 'storeFile'>): string;
export declare function resolveRunDir(config: Pick<TradeFlowConfig, 'dshHome' | 'storeFile'>): string;
export declare function resolveFileDir(config: Pick<TradeFlowConfig, 'dshHome' | 'storeFile'>): string;
export declare function resolveStudioDir(config: Pick<TradeFlowConfig, 'dshHome' | 'storeFile'>): string;
export declare function resolveMapFile(config: Pick<TradeFlowConfig, 'mapFile'>): string;
