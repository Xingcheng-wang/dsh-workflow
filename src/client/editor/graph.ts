import type { Edge, Node } from '@xyflow/react'
import type {
  NodePosition,
  ProcessEdge,
  StepKind,
  StepNode,
  StepStatus,
} from '../../shared/types'

export interface StepRunBadge {
  readonly status: StepStatus
  readonly progress?: number
  readonly current: boolean
}

export type StepNodeData = Omit<StepNode, 'id' | 'position'> & {
  readonly run?: StepRunBadge
}
export type StepFlowNode = Node<StepNodeData, 'step'>

const DEFAULT_TITLES: Record<StepKind, string> = {
  human: '人工步骤',
  agent: 'Agent 步骤',
  wait: '外部等待',
  auto: '自动步骤',
}

function randomId(prefix: string): string {
  const uuid = globalThis.crypto?.randomUUID?.()
    ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return `${prefix}-${uuid}`
}

export function newStepId(): string {
  return randomId('n')
}

export function newEdgeId(): string {
  return randomId('e')
}

export function createStepNode(
  kind: StepKind,
  position: NodePosition,
  id: string = newStepId(),
): StepNode {
  return {
    id,
    kind,
    title: DEFAULT_TITLES[kind],
    description: '',
    requirement: '',
    bindingId: null,
    config: {},
    presets: {},
    position,
  }
}

/** Add a directed edge unless it is a self-loop, duplicate, or invalid. */
export function connectEdges(
  edges: readonly ProcessEdge[],
  from: string,
  to: string,
  id: string = newEdgeId(),
): ProcessEdge[] | null {
  if (from === '' || to === '' || from === to) return null
  if (edges.some(edge => edge.from === from && edge.to === to)) return null
  if (edges.some(edge => edge.id === id)) return null
  return [...edges, { id, from, to }]
}

export function pruneEdges(
  edges: readonly ProcessEdge[],
  nodeIds: ReadonlySet<string>,
): ProcessEdge[] {
  return edges.filter(edge => nodeIds.has(edge.from) && nodeIds.has(edge.to))
}

export function removeSelection(
  nodes: readonly StepNode[],
  edges: readonly ProcessEdge[],
  nodeId: string | null,
  edgeId: string | null,
): { nodes: StepNode[]; edges: ProcessEdge[] } {
  const nextNodes = nodeId === null
    ? [...nodes]
    : nodes.filter(node => node.id !== nodeId)
  const ids = new Set(nextNodes.map(node => node.id))
  let nextEdges = pruneEdges(edges, ids)
  if (edgeId !== null) nextEdges = nextEdges.filter(edge => edge.id !== edgeId)
  return { nodes: nextNodes, edges: nextEdges }
}

export function toFlowNode(node: StepNode): StepFlowNode {
  return {
    id: node.id,
    type: 'step',
    position: node.position,
    data: {
      kind: node.kind,
      title: node.title,
      description: node.description,
      requirement: node.requirement,
      bindingId: node.bindingId,
      config: node.config,
      presets: node.presets,
    },
  }
}

export function toStepNode(node: StepFlowNode): StepNode {
  const { run: _run, ...data } = node.data
  return {
    id: node.id,
    ...data,
    position: node.position,
  }
}

export function toFlowEdge(edge: ProcessEdge): Edge {
  return {
    id: edge.id,
    source: edge.from,
    target: edge.to,
    type: 'smoothstep',
  }
}

export function toProcessEdge(edge: Edge): ProcessEdge {
  return { id: edge.id, from: edge.source, to: edge.target }
}
