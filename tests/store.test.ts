import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ProcessStore } from '../src/host/store.js'
import type { ProcessEdge, StepNode } from '../src/shared/types.js'

let dir: string
let file: string
let ids: number
let ticks: number

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-store-'))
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

describe('ProcessStore', () => {
  it('creates a v2 draft with defaults', async () => {
    const store = makeStore()
    const created = await store.create({ name: '  韩国客户询价  ' })

    expect(created).toMatchObject({
      id: 'p-1',
      name: '韩国客户询价',
      description: '',
      status: 'draft',
      pinned: false,
      pinnedAt: null,
      version: 1,
      publishedVersion: null,
      published: null,
      lane: { origin: '', destination: '', commodity: '' },
      nodes: [],
      edges: [],
      revision: 1,
    })
    expect(store.list()).toEqual([created])
    expect(store.get('p-1')).toEqual(created)
  })

  it('updates graph content and bumps the revision', async () => {
    const store = makeStore()
    await store.create({ name: '可编辑流程' })

    const updated = await store.update('p-1', {
      revision: 1,
      name: '可编辑流程 2',
      lane: { origin: '深圳', destination: '釜山', commodity: '家具' },
      nodes: [node('n1'), node('n2', { kind: 'agent' })],
      edges: [edge('e1', 'n1', 'n2')],
    })

    expect(updated).toMatchObject({
      name: '可编辑流程 2',
      version: 1,
      revision: 2,
      lane: { origin: '深圳', destination: '釜山', commodity: '家具' },
      nodes: [
        { id: 'n1', kind: 'human' },
        { id: 'n2', kind: 'agent' },
      ],
      edges: [{ id: 'e1', from: 'n1', to: 'n2' }],
    })
  })

  it('rejects graph validation failures and partial graph updates', async () => {
    const store = makeStore()
    await store.create({ name: '图校验' })

    await expect(store.update('p-1', {
      revision: 1,
      nodes: [node('n1')],
      edges: [edge('e1', 'n1', 'missing')],
    })).rejects.toMatchObject({ code: 'invalid-graph' })

    await expect(store.update('p-1', {
      revision: 1,
      nodes: [node('n1')],
    })).rejects.toMatchObject({ code: 'invalid-input' })
  })

  it('publishes a snapshot and locks editing', async () => {
    const store = makeStore()
    await store.create({ name: '发布流程' })
    const edited = await store.update('p-1', {
      revision: 1,
      lane: { origin: '上海', destination: '釜山', commodity: '电子件' },
      nodes: [node('n1', { title: '客户下单' }), node('n2', { kind: 'agent' })],
      edges: [edge('e1', 'n1', 'n2')],
    })

    const published = await store.publish('p-1', edited.revision)
    expect(published).toMatchObject({
      status: 'published',
      version: 1,
      publishedVersion: 1,
      revision: 3,
    })
    expect(published.published).toMatchObject({
      version: 1,
      name: '发布流程',
      nodes: [{ id: 'n1', title: '客户下单' }, { id: 'n2' }],
      edges: [{ id: 'e1', from: 'n1', to: 'n2' }],
    })

    await expect(store.update('p-1', { revision: published.revision, name: '改不了' }))
      .rejects.toMatchObject({ code: 'process-locked' })
  })

  it('rejects publishing an empty graph or a stale revision', async () => {
    const store = makeStore()
    await store.create({ name: '空流程' })

    await expect(store.publish('p-1', 1)).rejects.toMatchObject({ code: 'invalid-graph' })

    const edited = await store.update('p-1', { revision: 1, nodes: [node('n1')], edges: [] })
    await expect(store.publish('p-1', edited.revision - 1))
      .rejects.toMatchObject({ code: 'revision-conflict' })
  })

  it('continues editing into a new draft while keeping the snapshot', async () => {
    const store = makeStore()
    await store.create({ name: '再来一版' })
    const edited = await store.update('p-1', { revision: 1, nodes: [node('n1')], edges: [] })
    const published = await store.publish('p-1', edited.revision)

    const draft = await store.edit('p-1', published.revision)
    expect(draft).toMatchObject({
      status: 'draft',
      version: 2,
      publishedVersion: 1,
      revision: published.revision + 1,
    })
    expect(draft.published).toMatchObject({ version: 1 })

    await expect(store.edit('p-1', draft.revision))
      .rejects.toMatchObject({ code: 'invalid-state' })
  })

  it('pins without consuming a revision or changing content', async () => {
    const store = makeStore()
    const created = await store.create({ name: '置顶流程' })

    const pinned = await store.pin('p-1', true)
    expect(pinned).toMatchObject({
      pinned: true,
      pinnedAt: expect.any(String),
      revision: created.revision,
      updatedAt: created.updatedAt,
      nodes: [],
    })

    const unpinned = await store.pin('p-1', false)
    expect(unpinned.pinned).toBe(false)
    expect(unpinned.pinnedAt).toBeNull()
    expect(unpinned.revision).toBe(created.revision)
    expect(unpinned.updatedAt).toBe(created.updatedAt)
  })

  it('updates process preset switches without changing revision or content time', async () => {
    const store = makeStore()
    const created = await store.create({ name: '信息收集流程' })
    expect(created.presets).toEqual({
      quote: false,
      contact: false,
      timeline: false,
      document: false,
    })

    const next = await store.setPresets('p-1', {
      quote: true,
      contact: false,
      timeline: true,
      document: false,
    })
    expect(next).toMatchObject({
      presets: { quote: true, contact: false, timeline: true, document: false },
      revision: created.revision,
      updatedAt: created.updatedAt,
    })

    const reopened = makeStore()
    await reopened.ready()
    expect(reopened.get('p-1')?.presets).toEqual(next.presets)

    await expect(store.setPresets('p-1', { quote: true }))
      .rejects.toMatchObject({ code: 'invalid-input' })
  })

  it('allows preset switches on a published process', async () => {
    const store = makeStore()
    await store.create({ name: '已发布流程' })
    const edited = await store.update('p-1', {
      revision: 1,
      nodes: [node('n1')],
      edges: [],
    })
    const published = await store.publish('p-1', edited.revision)
    const next = await store.setPresets('p-1', {
      quote: true,
      contact: true,
      timeline: false,
      document: true,
    })
    expect(next).toMatchObject({
      status: 'published',
      revision: published.revision,
      presets: { quote: true, contact: true, timeline: false, document: true },
    })
  })

  it('sorts pinned processes first', async () => {
    const store = makeStore()
    await store.create({ name: '先创建' })
    await store.create({ name: '后创建' })
    await store.pin('p-1', true)

    expect(store.list().map(process => process.id)).toEqual(['p-1', 'p-2'])
    await store.pin('p-1', false)
    expect(store.list().map(process => process.id)).toEqual(['p-2', 'p-1'])
  })

  it('orders pinned processes by pinnedAt descending', async () => {
    const store = makeStore()
    await store.create({ name: '先置顶' })
    await store.create({ name: '后置顶' })
    await store.pin('p-1', true)
    await store.pin('p-2', true)

    expect(store.list().map(process => process.id)).toEqual(['p-2', 'p-1'])
    expect(store.get('p-1')?.pinnedAt).not.toBe(store.get('p-2')?.pinnedAt)
  })

  it('imports a strict content payload as a new draft', async () => {
    const store = makeStore()
    const imported = await store.import({
      name: '导入流程',
      description: '从文件导入',
      lane: { origin: '青岛', destination: '仁川', commodity: '样品' },
      nodes: [node('n1')],
      edges: [],
      presets: { quote: true, contact: false, timeline: false, document: true },
      bindings: {},
    })
    expect(imported.presets).toEqual({
      quote: true,
      contact: false,
      timeline: false,
      document: true,
    })

    expect(imported).toMatchObject({
      id: 'p-1',
      name: '导入流程',
      status: 'draft',
      version: 1,
      revision: 1,
      pinned: false,
      pinnedAt: null,
      publishedVersion: null,
      published: null,
      nodes: [{ id: 'n1' }],
    })
  })

  it('migrates v1 draft, published, and archived records and keeps a backup', async () => {
    const timestamp = '2026-01-01T00:00:00.000Z'
    const v1Record = (id: string, name: string, status: string) => ({
      id,
      name,
      description: 'v1 数据',
      status,
      revision: 3,
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    const original = JSON.stringify({
      formatVersion: 1,
      updatedAt: timestamp,
      processes: [
        v1Record('old-draft', '旧草稿', 'draft'),
        v1Record('old-pub', '旧发布', 'published'),
        v1Record('old-archived', '旧归档', 'archived'),
      ],
    })
    await writeFile(file, original, 'utf8')

    const store = makeStore()
    await store.ready()
    const records = new Map(store.list().map(process => [process.id, process]))

    expect(records.get('old-draft')).toMatchObject({
      status: 'draft',
      revision: 3,
      pinned: false,
      pinnedAt: null,
      version: 1,
      publishedVersion: null,
      published: null,
      lane: { origin: '', destination: '', commodity: '' },
      nodes: [],
      edges: [],
    })
    expect(records.get('old-pub')).toMatchObject({
      status: 'draft',
      publishedVersion: null,
      published: null,
    })
    expect(records.get('old-archived')).toMatchObject({
      status: 'archived',
      publishedVersion: null,
    })

    await store.pin('old-draft', true)
    expect(await readFile(`${file}.v1.bak`, 'utf8')).toBe(original)

    const raw = JSON.parse(await readFile(file, 'utf8')) as {
      formatVersion: number
      processes: Array<{ id: string; pinned: boolean; pinnedAt: string | null }>
    }
    expect(raw.formatVersion).toBe(2)
    expect(raw.processes.find(process => process.id === 'old-draft')).toMatchObject({
      pinned: true,
      pinnedAt: expect.any(String),
    })

    await store.pin('old-draft', false)
    expect(await readFile(`${file}.v1.bak`, 'utf8')).toBe(original)
  })

  it('rejects corrupt v2 snapshots', async () => {
    const base = {
      id: 'bad',
      name: '坏流程',
      description: '',
      status: 'published',
      pinned: false,
      pinnedAt: null,
      version: 1,
      publishedVersion: 1,
      published: null,
      lane: { origin: '', destination: '', commodity: '' },
      nodes: [node('n1')],
      edges: [],
      revision: 2,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }

    await writeFile(file, JSON.stringify({
      formatVersion: 2,
      updatedAt: '2026-01-01T00:00:00.000Z',
      processes: [base],
    }), 'utf8')
    await expect(makeStore().ready()).rejects.toMatchObject({ code: 'invalid-file' })

    await writeFile(file, JSON.stringify({
      formatVersion: 2,
      updatedAt: '2026-01-01T00:00:00.000Z',
      processes: [{
        ...base,
        published: {
          version: 2,
          publishedAt: '2026-01-01T00:00:00.000Z',
          name: '坏流程',
          description: '',
          lane: { origin: '', destination: '', commodity: '' },
          nodes: [node('n1')],
          edges: [],
        },
      }],
    }), 'utf8')
    await expect(makeStore().ready()).rejects.toMatchObject({ code: 'invalid-file' })
  })

  it('persists across store instances', async () => {
    const first = makeStore()
    await first.create({ name: '持久化流程' })

    const second = makeStore()
    await second.ready()
    expect(second.list().map(process => process.name)).toEqual(['持久化流程'])
  })

  it('serializes writes across store instances', async () => {
    const first = makeStore()
    const second = makeStore()

    await Promise.all([
      first.create({ name: 'A' }),
      second.create({ name: 'B' }),
    ])

    const raw = JSON.parse(await readFile(file, 'utf8')) as {
      formatVersion: number
      processes: Array<{ name: string }>
    }
    expect(raw.formatVersion).toBe(2)
    expect(raw.processes.map(process => process.name).sort()).toEqual(['A', 'B'])
  })

  it('reports a snapshot with the sequence and processes', async () => {
    const store = makeStore()
    expect(store.snapshot()).toEqual({ seq: 0, processes: [] })

    const created = await store.create({ name: '快照流程' })
    expect(store.snapshot()).toEqual({ seq: 1, processes: [created] })
  })

  it('rejects revision conflicts without writing', async () => {
    const store = makeStore()
    const created = await store.create({ name: '并发流程' })

    await expect(store.update('p-1', { revision: 2, name: '错误版本' }))
      .rejects.toMatchObject({ code: 'revision-conflict', current: created })
    expect(store.get('p-1')?.name).toBe('并发流程')
  })

  it('rejects updates and deletes of unknown ids', async () => {
    const store = makeStore()

    await expect(store.update('missing', { revision: 1, name: '不存在' }))
      .rejects.toMatchObject({ code: 'not-found' })
    await expect(store.delete('missing')).rejects.toMatchObject({ code: 'not-found' })
    await expect(store.publish('missing', 1)).rejects.toMatchObject({ code: 'not-found' })
    await expect(store.edit('missing', 1)).rejects.toMatchObject({ code: 'not-found' })
    await expect(store.pin('missing', true)).rejects.toMatchObject({ code: 'not-found' })
  })

  it('rejects invalid inputs', async () => {
    const store = makeStore()

    await expect(store.create({ name: '' })).rejects.toMatchObject({ code: 'invalid-input' })
    await expect(store.create({ name: '   ' })).rejects.toMatchObject({ code: 'invalid-input' })
    await expect(store.create({ name: 'x'.repeat(201) }))
      .rejects.toMatchObject({ code: 'invalid-input' })
    await expect(store.create({ name: '合法', description: 42 }))
      .rejects.toMatchObject({ code: 'invalid-input' })

    const badId = new ProcessStore({ file: join(dir, 'bad-id.json'), idFactory: () => 'bad id!' })
    await expect(badId.create({ name: '坏 ID' })).rejects.toMatchObject({ code: 'invalid-input' })

    await store.create({ name: '有效流程' })
    await expect(store.update('p-1', { revision: 0, name: '零版本' }))
      .rejects.toMatchObject({ code: 'invalid-input' })
    await expect(store.pin('p-1', 'yes' as never))
      .rejects.toMatchObject({ code: 'invalid-input' })
  })

  it('rejects a write that would exceed the library byte budget', async () => {
    const limited = new ProcessStore({
      file: join(dir, 'limited.json'),
      idFactory: () => 'p1',
      maxStoreBytes: 500,
    })
    await expect(limited.create({ name: 'x'.repeat(200) }))
      .rejects.toMatchObject({ code: 'store-full' })
  })

  it('serializes concurrent creates', async () => {
    const store = makeStore()
    const created = await Promise.all(
      Array.from({ length: 10 }, (_, index) => store.create({ name: `流程 ${index}` })),
    )

    expect(new Set(created.map(process => process.id)).size).toBe(10)
    const raw = JSON.parse(await readFile(join(dir, 'workbench.json'), 'utf8')) as {
      processes: unknown[]
    }
    expect(raw.processes).toHaveLength(10)
  })

  it('rejects corrupt files and duplicate ids', async () => {
    await writeFile(file, '{', 'utf8')
    await expect(makeStore().ready()).rejects.toMatchObject({ code: 'invalid-file' })

    await rm(file, { force: true })
    const store = new ProcessStore({ file, idFactory: () => 'same-id' })
    await store.create({ name: '一' })
    await expect(store.create({ name: '二' })).rejects.toMatchObject({ code: 'invalid-input' })
  })

  it('retries ready after a failed load', async () => {
    await writeFile(file, '{', 'utf8')
    const store = makeStore()

    await expect(store.ready()).rejects.toMatchObject({ code: 'invalid-file' })

    await rm(file, { force: true })
    await expect(store.ready()).resolves.toBeUndefined()
    expect(store.list()).toEqual([])
  })

  it('publishes sequenced events', async () => {
    const store = makeStore()
    const events: { type: string; seq: number }[] = []
    const off = store.subscribe(event => events.push({ type: event.type, seq: event.seq }))

    const created = await store.create({ name: '事件流程' })
    const updated = await store.update('p-1', { revision: 1, name: '事件流程 2' })
    const pinned = await store.pin('p-1', true)
    await store.delete('p-1')
    off()

    expect(created.revision).toBe(1)
    expect(updated.revision).toBe(2)
    expect(pinned.revision).toBe(2)
    expect(events).toEqual([
      { type: 'created', seq: 1 },
      { type: 'updated', seq: 2 },
      { type: 'updated', seq: 3 },
      { type: 'deleted', seq: 4 },
    ])
  })
})
