import { type CustomToolDefinition, type CustomToolHandler, type NodeTypeDefinition, type StudioNode, type StudioNodePosition } from './studio.js';
export declare const TOOL_ICON_OPTIONS: readonly ["zap", "globe", "spark", "search", "file", "package", "ship", "check", "user", "bolt", "clock", "branch", "play", "stop"];
export declare const TOOL_HANDLER_LABELS: Record<CustomToolHandler, string>;
type ParseResult<T> = {
    readonly ok: true;
    readonly value: T;
} | {
    readonly ok: false;
    readonly errors: readonly string[];
};
export declare function normalizeCustomTool(value: unknown): ParseResult<CustomToolDefinition>;
export declare function normalizeCustomTools(value: unknown): ParseResult<CustomToolDefinition[]>;
export declare function toolTypeId(toolId: string): string;
export declare function isToolTypeId(typeId: string): boolean;
export declare function toolHandlerLabel(handler: CustomToolHandler): string;
export declare function toolNodeType(tool: CustomToolDefinition): NodeTypeDefinition;
export declare function toolFieldDefaults(tool: CustomToolDefinition): Record<string, unknown>;
export declare function createToolNode(tool: CustomToolDefinition, id: string, position: StudioNodePosition): StudioNode;
export declare function renderToolTemplate(template: string, values: Record<string, unknown>): string;
export {};
