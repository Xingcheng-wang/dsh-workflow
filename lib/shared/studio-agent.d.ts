export interface StudioModelEffort {
    readonly id: string;
    readonly name: string;
    readonly description?: string;
}
export interface StudioModelChoice {
    readonly id: string;
    readonly name: string;
    readonly description?: string;
    readonly reasoning?: {
        readonly efforts: readonly StudioModelEffort[];
        readonly defaultEffort?: string;
    };
}
export interface StudioModelProvider {
    readonly id: string;
    readonly name: string;
    readonly models: readonly StudioModelChoice[];
}
export interface StudioAgentPreset {
    readonly id: string;
    readonly name?: string;
    readonly description?: string;
    readonly broken?: string;
}
export interface StudioModelCatalog {
    readonly default: {
        readonly provider: string;
        readonly model: string;
        readonly reasoningEffort?: string;
    };
    readonly providers: readonly StudioModelProvider[];
    readonly failures: readonly {
        readonly provider: string;
        readonly message: string;
    }[];
    readonly presets: {
        readonly default?: string;
        readonly items: readonly StudioAgentPreset[];
    };
}
