import { describe, expect, it } from 'vitest'
import {
  MAX_GRAPH_BYTES,
  createExportDocument,
  validateEdges,
  validateExportDocument,
  validateGraph,
  validateLane,
  validateNodes,
} from '../src/shared/process.js'
import type { StepNode } from '../src/shared/types.js'

function node(
  id: string,
  overrides: Partial<StepNode> = {},
): StepNode {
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

const nodes = [
  node('n1', { kind: 'human', title: '客户下单', position: { x: 0, y: 0 } }),
  node('n2', { kind: 'agent', title: '询价', position: { x: 240, y: 0 } }),
  node('n3', { kind: 'wait', title: '等报价', position: { x: 480, y: 0 } }),
  node('n4', { kind: 'auto', title: '生成单据', position: { x: 720, y: 0 } }),
]

const edges = [
  { id: 'e1', from: 'n1', to: 'n2' },
  { id: 'e2', from: 'n2', to: 'n3' },
  { id: 'e3', from: 'n2', to: 'n4' },
]

describe('shared process validation', () => {
  it('accepts a valid four-kind graph', () => {
    const result = validateGraph(nodes, edges)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value.nodes.map(item => item.kind)).toEqual([
        'human', 'agent', 'wait', 'auto',
      ])
      expect(result.value.edges).toEqual(edges)
    }
  })

  it('normalizes lane and node titles', () => {
    const lane = validateLane({ origin: ' 上海 ', destination: '釜山', commodity: ' 家具 ' })
    expect(lane).toEqual({
      ok: true,
      value: { origin: '上海', destination: '釜山', commodity: '家具' },
    })

    const result = validateNodes([node('n1', { title: '  客户下单  ' })])
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value[0]?.title).toBe('客户下单')
  })

  it('rejects duplicate node ids', () => {
    const result = validateNodes([node('same'), node('same')])
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.join(' ')).toContain('重复')
  })

  it('rejects missing endpoints, self-loops, and duplicate pairs', () => {
    expect(validateEdges([{ id: 'e1', from: 'n1', to: 'n2' }], new Set(['n1'])).ok).toBe(false)
    expect(validateEdges([{ id: 'e1', from: 'n1', to: 'n1' }], new Set(['n1'])).ok).toBe(false)
    expect(validateEdges([
      { id: 'e1', from: 'n1', to: 'n2' },
      { id: 'e2', from: 'n1', to: 'n2' },
    ], new Set(['n1', 'n2'])).ok).toBe(false)
  })

  it('rejects empty titles and over-limit text', () => {
    expect(validateNodes([node('n1', { title: '   ' })]).ok).toBe(false)
    expect(validateNodes([node('n1', { title: 'x'.repeat(201) })]).ok).toBe(false)
    expect(validateNodes([node('n1', { description: 'x'.repeat(2001) })]).ok).toBe(false)
    expect(validateNodes([node('n1', { requirement: 'x'.repeat(4001) })]).ok).toBe(false)
  })

  it('rejects oversized config and unknown presets', () => {
    expect(validateNodes([node('n1', { config: { text: 'x'.repeat(9000) } })]).ok).toBe(false)
    expect(validateNodes([node('n1', { presets: { unknown: true } })]).ok).toBe(false)
    expect(validateNodes([node('n1', { presets: { quote: 'yes' as never } })]).ok).toBe(false)
  })

  it('rejects deep config and prototype-pollution keys', () => {
    const deep = JSON.parse('{"a":{"b":{"c":{"d":{"e":{"f":{"g":{"h":{"i":1}}}}}}}}}')
    expect(validateNodes([node('n1', { config: deep })])).toMatchObject({ ok: false })

    const proto = JSON.parse('{"__proto__":{"polluted":true}}')
    expect(validateNodes([node('n1', { config: proto })])).toMatchObject({ ok: false })

    const ctor = JSON.parse('{"constructor":{"prototype":{"x":1}}}')
    expect(validateNodes([node('n1', { config: ctor })])).toMatchObject({ ok: false })
  })

  it('rejects a graph over the byte budget', () => {
    const large = Array.from({ length: 100 }, (_, index) => node(`n${index}`, {
      requirement: 'x'.repeat(4000),
    }))
    const result = validateGraph(large, [])
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.join(' ')).toContain(String(MAX_GRAPH_BYTES))
  })

  it('requires a node when publishing', () => {
    expect(validateGraph([], [], { requireNodes: true }).ok).toBe(false)
    expect(validateGraph([], []).ok).toBe(true)
  })

  it('accepts a strict export document', () => {
    const document = createExportDocument({
      name: '中韩海运',
      description: '深圳到釜山',
      lane: { origin: '深圳', destination: '釜山', commodity: '家具' },
      nodes,
      edges,
      presets: { quote: false, contact: false, timeline: false, document: false },
      bindings: {},
    }, '2026-12-06T00:00:00.000Z')

    const result = validateExportDocument(document)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value.format).toBe('tradeflow')
      expect(result.value.process.nodes).toHaveLength(4)
    }
  })

  it('defaults missing preset switches and preserves supplied ones', () => {
    const base = createExportDocument({
      name: '预设导出',
      description: '',
      lane: { origin: '', destination: '', commodity: '' },
      nodes: [node('n1')],
      edges: [],
      presets: { quote: true, contact: false, timeline: true, document: false },
      bindings: {},
    }, '2026-12-06T00:00:00.000Z')
    const supplied = validateExportDocument(base)
    expect(supplied.ok).toBe(true)
    if (supplied.ok) {
      expect(supplied.value.process.presets).toEqual({
        quote: true,
        contact: false,
        timeline: true,
        document: false,
      })
    }

    const process = { ...base.process } as Record<string, unknown>
    delete process.presets
    const legacy = validateExportDocument({ ...base, process })
    expect(legacy.ok).toBe(true)
    if (legacy.ok) {
      expect(legacy.value.process.presets).toEqual({
        quote: false,
        contact: false,
        timeline: false,
        document: false,
      })
    }
  })

  it('rejects wrong markers and unknown keys', () => {
    const base = createExportDocument({
      name: '中韩海运',
      description: '',
      lane: { origin: '', destination: '', commodity: '' },
      nodes: [node('n1')],
      edges: [],
      presets: { quote: false, contact: false, timeline: false, document: false },
      bindings: {},
    }, '2026-12-06T00:00:00.000Z')

    expect(validateExportDocument({ ...base, format: 'other' }).ok).toBe(false)
    expect(validateExportDocument({ ...base, version: 2 }).ok).toBe(false)
    expect(validateExportDocument({ ...base, app: 'other' }).ok).toBe(false)
    expect(validateExportDocument({ ...base, extra: true }).ok).toBe(false)
    expect(validateExportDocument({
      ...base,
      process: { ...base.process, nodes: [{ ...node('n1'), extra: true }] },
    }).ok).toBe(false)
  })

  it('rejects a missing process body', () => {
    const result = validateExportDocument({
      format: 'tradeflow',
      version: 1,
      app: 'dsh-trade-flow',
      exportedAt: '2026-12-06T00:00:00.000Z',
    })
    expect(result.ok).toBe(false)
  })
})
