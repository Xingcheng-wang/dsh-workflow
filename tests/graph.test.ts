import { describe, expect, it } from 'vitest'
import {
  connectEdges,
  createStepNode,
  pruneEdges,
  removeSelection,
  toFlowEdge,
  toFlowNode,
  toProcessEdge,
  toStepNode,
} from '../src/client/editor/graph.js'
import type { ProcessEdge, StepNode } from '../src/shared/types.js'

function node(id: string, overrides: Partial<StepNode> = {}): StepNode {
  return {
    id,
    kind: 'human',
    title: `步骤 ${id}`,
    description: '',
    requirement: '',
    bindingId: null,
    config: {},
    presets: {},
    position: { x: 0, y: 0 },
    ...overrides,
  }
}

function edge(id: string, from: string, to: string): ProcessEdge {
  return { id, from, to }
}

describe('editor graph helpers', () => {
  it('creates default nodes per kind', () => {
    expect(createStepNode('agent', { x: 10, y: 20 }, 'n1')).toMatchObject({
      id: 'n1',
      kind: 'agent',
      title: 'Agent 步骤',
      position: { x: 10, y: 20 },
      bindingId: null,
      config: {},
      presets: {},
    })
  })

  it('connects valid edges and rejects self, duplicates, and duplicate ids', () => {
    const initial = [edge('e1', 'n1', 'n2')]
    expect(connectEdges(initial, 'n2', 'n3', 'e2')).toEqual([
      ...initial,
      edge('e2', 'n2', 'n3'),
    ])
    expect(connectEdges(initial, 'n1', 'n1', 'e2')).toBeNull()
    expect(connectEdges(initial, 'n1', 'n2', 'e2')).toBeNull()
    expect(connectEdges(initial, 'n2', 'n3', 'e1')).toBeNull()
  })

  it('prunes edges whose endpoints are missing', () => {
    const edges = [edge('e1', 'n1', 'n2'), edge('e2', 'n2', 'n3')]
    expect(pruneEdges(edges, new Set(['n1', 'n2']))).toEqual([edge('e1', 'n1', 'n2')])
  })

  it('removes a node together with its edges', () => {
    const result = removeSelection(
      [node('n1'), node('n2'), node('n3')],
      [edge('e1', 'n1', 'n2'), edge('e2', 'n2', 'n3')],
      'n2',
      null,
    )
    expect(result.nodes.map(item => item.id)).toEqual(['n1', 'n3'])
    expect(result.edges).toEqual([])
  })

  it('removes a selected edge without touching nodes', () => {
    const result = removeSelection(
      [node('n1'), node('n2')],
      [edge('e1', 'n1', 'n2'), edge('e2', 'n1', 'n2')],
      null,
      'e1',
    )
    expect(result.nodes).toHaveLength(2)
    expect(result.edges).toEqual([edge('e2', 'n1', 'n2')])
  })

  it('round-trips a node through the React Flow shape', () => {
    const source = node('n1', {
      kind: 'auto',
      title: '生成单据',
      description: '生成发票与装箱单',
      requirement: '使用模板',
      bindingId: 'tool.invoice',
      config: { template: 'default' },
      presets: { document: true },
      position: { x: 12, y: 34 },
    })
    const flow = toFlowNode(source)
    expect(flow).toMatchObject({ id: 'n1', type: 'step', position: { x: 12, y: 34 } })
    expect(toStepNode(flow)).toEqual(source)
  })

  it('round-trips an edge through the React Flow shape', () => {
    const source = edge('e1', 'n1', 'n2')
    const flow = toFlowEdge(source)
    expect(flow).toMatchObject({ id: 'e1', source: 'n1', target: 'n2' })
    expect(toProcessEdge(flow)).toEqual(source)
  })
})
