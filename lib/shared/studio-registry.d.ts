import { type NodeTypeDefinition, type StudioEdge, type StudioNode, type StudioNodePosition } from './studio.js';
export interface StudioPort {
    readonly id: string;
    readonly label: string;
    readonly kind: 'in' | 'out';
}
export interface CategoryMeta {
    readonly id: 'source' | 'control' | 'action';
    readonly label: string;
    readonly eyebrow: string;
    readonly description: string;
    readonly accent: string;
}
export declare const CATEGORY_ORDER: readonly ["source", "control", "action"];
export declare const CATEGORY_META: Record<'source' | 'control' | 'action', CategoryMeta>;
export declare const NODE_TYPES: readonly NodeTypeDefinition[];
export declare function findNodeType(typeId: string): NodeTypeDefinition | undefined;
export declare function nodeTypesForCategory(category: 'source' | 'control' | 'action'): NodeTypeDefinition[];
export declare function defaultFieldsFor(type: NodeTypeDefinition): Record<string, unknown>;
export interface CreateNodeOptions {
    readonly title?: string;
    readonly description?: string;
    readonly fields?: Record<string, unknown>;
}
export declare function createNode(typeId: string, id: string, position: StudioNodePosition, options?: CreateNodeOptions): StudioNode;
export declare function nodeTypeOf(node: StudioNode): NodeTypeDefinition | undefined;
export declare function branchPortId(branchId: string): string;
export declare function portsForNode(node: StudioNode): {
    inputs: StudioPort[];
    outputs: StudioPort[];
};
export declare function summarizeNode(node: StudioNode): string;
export declare function layoutNodesStructured(nodes: readonly StudioNode[], edges: readonly StudioEdge[]): StudioNode[];
export declare const layoutNodesCompact: typeof layoutNodesStructured;
export declare function createStarterGraph(): {
    nodes: StudioNode[];
    edges: StudioEdge[];
};
export declare function createTutorialWorkflowInput(): {
    name: string;
    description: string;
    nodes: StudioNode[];
    edges: StudioEdge[];
};
export declare function createDemoWorkflowInput(): {
    name: string;
    description: string;
    nodes: StudioNode[];
    edges: StudioEdge[];
};
export declare function createLogisticsWorkflowInput(): {
    name: string;
    description: string;
    nodes: StudioNode[];
    edges: StudioEdge[];
};
