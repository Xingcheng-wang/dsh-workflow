import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ProcessStore } from '../src/host/store.js'
import { createExportDocument, validateExportDocument } from '../src/shared/process.js'
import type { CapabilityBinding, StepNode } from '../src/shared/types.js'

let dir: string
let file: string
let ids: number
let ticks: number

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-bindings-'))
  file = join(dir, 'workbench.json')
  ids = 0
  ticks = 0
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

function makeStore(): ProcessStore {
  return new ProcessStore({
    file,
    idFactory: () => `p-${++ids}`,
    now: () => new Date(1_700_000_000_000 + (++ticks) * 1000),
  })
}

function node(id: string): StepNode {
  return {
    id,
    kind: 'auto',
    title: `步骤 ${id}`,
    description: '',
    requirement: '',
    bindingId: null,
    config: {},
    presets: {},
    position: { x: 0, y: 0 },
  }
}

function binding(stepId: string, overrides: Partial<CapabilityBinding> = {}): CapabilityBinding {
  return {
    stepId,
    source: 'tool',
    capabilityId: 'tool:invoice',
    name: 'invoice',
    reason: '名称与关键词「invoice」完全匹配',
    resolved: true,
    boundAt: '2026-12-06T00:00:00.000Z',
    ...overrides,
  }
}

async function readyNode(id = 'n1'): Promise<ProcessStore> {
  const store = makeStore()
  await store.create({ name: '绑定流程' })
  await store.update('p-1', { revision: 1, nodes: [node(id)], edges: [] })
  return store
}

describe('process bindings', () => {
  it('adds and removes a binding without bumping the revision', async () => {
    const store = await readyNode()
    const before = store.get('p-1')!
    const bound = await store.setBinding('p-1', 'n1', binding('n1'))
    expect(bound.bindings.n1?.name).toBe('invoice')
    expect(bound.revision).toBe(before.revision)
    expect(bound.updatedAt).toBe(before.updatedAt)

    const removed = await store.setBinding('p-1', 'n1', null)
    expect(removed.bindings).toEqual({})
    expect(removed.revision).toBe(before.revision)
  })

  it('rejects unknown steps and mismatched binding ids', async () => {
    const store = await readyNode()
    await expect(store.setBinding('p-1', 'missing', binding('missing')))
      .rejects.toMatchObject({ code: 'invalid-input' })
    await expect(store.setBinding('p-1', 'n1', binding('n2')))
      .rejects.toMatchObject({ code: 'invalid-input' })
  })

  it('prunes bindings when their step is removed', async () => {
    const store = await readyNode()
    await store.setBinding('p-1', 'n1', binding('n1'))
    const updated = await store.update('p-1', { revision: 2, nodes: [node('n2')], edges: [] })
    expect(updated.bindings).toEqual({})
  })

  it('captures bindings in the published snapshot', async () => {
    const store = await readyNode()
    await store.setBinding('p-1', 'n1', binding('n1'))
    const published = await store.publish('p-1', 2)
    expect(published.published?.bindings.n1?.name).toBe('invoice')
  })

  it('round-trips bindings through export and import', async () => {
    const store = await readyNode()
    const bound = await store.setBinding('p-1', 'n1', binding('n1'))
    const document = createExportDocument({
      name: bound.name,
      description: bound.description,
      lane: bound.lane,
      nodes: bound.nodes,
      edges: bound.edges,
      presets: bound.presets,
      bindings: bound.bindings,
    }, '2026-12-06T00:00:00.000Z')
    const parsed = validateExportDocument(document)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    const imported = await store.import(parsed.value.process)
    expect(imported.bindings.n1?.capabilityId).toBe('tool:invoice')
  })
})
