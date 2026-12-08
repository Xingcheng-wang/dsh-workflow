import { describe, expect, it } from 'vitest'
import {
  buildRunView,
  createRunRecord,
  orderStepIds,
  summarizeRun,
  validateStepInput,
} from '../src/shared/run.js'
import type {
  ProcessEdge,
  PublishedSnapshot,
  StepNode,
} from '../src/shared/types.js'

function node(id: string, kind: StepNode['kind'] = 'human'): StepNode {
  return {
    id,
    kind,
    title: `步骤 ${id}`,
    description: '',
    requirement: '',
    bindingId: null,
    config: {},
    presets: {},
    position: { x: 0, y: 0 },
  }
}

function edge(id: string, from: string, to: string): ProcessEdge {
  return { id, from, to }
}

function snapshot(nodes: StepNode[], edges: ProcessEdge[]): PublishedSnapshot {
  return {
    version: 3,
    publishedAt: '2026-12-06T00:00:00.000Z',
    name: '测试流程',
    description: '',
    lane: { origin: '深圳', destination: '釜山', commodity: '家具' },
    nodes,
    edges,
    bindings: {},
  }
}

describe('orderStepIds', () => {
  it('keeps a stable topological order across branches', () => {
    const result = orderStepIds(
      [node('a'), node('b'), node('c'), node('d')],
      [edge('e1', 'a', 'c'), edge('e2', 'b', 'c'), edge('e3', 'c', 'd')],
    )
    expect(result).toEqual({ ok: true, value: ['a', 'b', 'c', 'd'] })
  })

  it('runs disconnected roots in definition order', () => {
    const result = orderStepIds([node('a'), node('b')], [])
    expect(result).toEqual({ ok: true, value: ['a', 'b'] })
  })

  it('rejects cycles and names the nodes', () => {
    const result = orderStepIds(
      [node('a'), node('b')],
      [edge('e1', 'a', 'b'), edge('e2', 'b', 'a')],
    )
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors[0]).toContain('循环')
  })
})

describe('validateStepInput', () => {
  it('accepts a bounded JSON object', () => {
    expect(validateStepInput({ text: '已联系货代' })).toEqual({
      ok: true,
      value: { text: '已联系货代' },
    })
  })

  it('rejects dangerous keys', () => {
    const value = JSON.parse('{"__proto__":{"x":1}}') as unknown
    expect(validateStepInput(value).ok).toBe(false)
  })

  it('rejects deep nesting', () => {
    expect(validateStepInput({
      a: { b: { c: { d: { e: { f: { g: { h: { i: 1 } } } } } } } },
    }).ok).toBe(false)
  })

  it('rejects oversized input', () => {
    expect(validateStepInput({ text: 'x'.repeat(17 * 1024) }).ok).toBe(false)
  })

  it('rejects non-objects', () => {
    expect(validateStepInput('hello').ok).toBe(false)
    expect(validateStepInput([]).ok).toBe(false)
  })
})

describe('run records', () => {
  it('creates ordered steps and derives a status view', () => {
    const run = createRunRecord({
      id: 'r-1',
      processId: 'p-1',
      processVersion: 3,
      snapshot: snapshot(
        [node('a'), node('b')],
        [edge('e1', 'a', 'b')],
      ),
      now: '2026-12-06T00:00:00.000Z',
    })
    expect(run.status).toBe('queued')
    expect(run.steps.map(step => step.stepId)).toEqual(['a', 'b'])
    expect(buildRunView(run).stepStatus).toEqual({ a: 'pending', b: 'pending' })
    expect(summarizeRun(run)).toMatchObject({
      totalSteps: 2,
      succeededSteps: 0,
      progress: 0,
      currentStepId: 'a',
    })
  })

  it('captures process presets and step overrides in the run plan', () => {
    const run = createRunRecord({
      id: 'r-plan',
      processId: 'p-1',
      processVersion: 3,
      snapshot: snapshot(
        [
          node('a'),
          { ...node('b'), presets: { quote: false, timeline: true } },
        ],
        [edge('e1', 'a', 'b')],
      ),
      presets: { quote: true, contact: false, timeline: false, document: true },
      now: '2026-12-06T00:00:00.000Z',
    })
    expect(run.presetPlan.process).toEqual({
      quote: true,
      contact: false,
      timeline: false,
      document: true,
    })
    expect(run.presetPlan.steps.a).toEqual({
      quote: true,
      contact: false,
      timeline: false,
      document: true,
    })
    expect(run.presetPlan.steps.b).toEqual({
      quote: false,
      contact: false,
      timeline: true,
      document: true,
    })
  })

  it('refuses cycles when creating a run', () => {
    expect(() => createRunRecord({
      id: 'r-2',
      processId: 'p-1',
      processVersion: 3,
      snapshot: snapshot(
        [node('a'), node('b')],
        [edge('e1', 'a', 'b'), edge('e2', 'b', 'a')],
      ),
      now: '2026-12-06T00:00:00.000Z',
    })).toThrow(/循环/)
  })
})
