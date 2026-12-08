import { createServer } from 'node:http'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { FileLockError } from '@deepseek-ai/dsh-atomic-write'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApiHandler } from '../src/host/api.js'
import { ProcessStore } from '../src/host/store.js'
import type { ExportDocument, StepNode } from '../src/shared/types.js'
import { listenSafe } from './support/listen-safe.js'

let dir: string
let file: string
let store: ProcessStore
let api: ReturnType<typeof createApiHandler>
let server: ReturnType<typeof createServer>
let base: string
let peerKind: 'owner' | 'guest'

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-api-'))
  file = join(dir, 'workbench.json')
  store = new ProcessStore({ file, idFactory: () => `p-${Math.random().toString(36).slice(2)}` })
  api = createApiHandler({ store, maxBodyBytes: 8192, heartbeatMs: 40 })
  peerKind = 'owner'
  server = createServer((req, res) => {
    void api.handler(req, res, { principal: { kind: peerKind } })
  })
  const port = await listenSafe(server)
  base = `http://127.0.0.1:${port}/trade-flow/api`
})

afterEach(async () => {
  await api.dispose()
  await new Promise<void>(resolve => server.close(() => resolve()))
  await rm(dir, { recursive: true, force: true })
})

function jsonBody(value: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(value),
  }
}

function jsonRequest(method: string, value: unknown): RequestInit {
  return {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(value),
  }
}

function node(id: string): StepNode {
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
  }
}

function exportDocument(overrides: Partial<ExportDocument> = {}): ExportDocument {
  return {
    format: 'tradeflow',
    version: 1,
    app: 'dsh-trade-flow',
    exportedAt: '2026-12-06T00:00:00.000Z',
    process: {
      name: '导入流程',
      description: '',
      lane: { origin: '上海', destination: '釜山', commodity: '家具' },
      nodes: [node('n1')],
      edges: [],
      presets: { quote: false, contact: false, timeline: false, document: false },
      bindings: {},
    },
    ...overrides,
  }
}

describe('trade-flow API', () => {
  it('reports health and lists processes', async () => {
    const health = await fetch(`${base}/health`)
    expect(health.status).toBe(200)
    expect(await health.json()).toMatchObject({ ok: true, store: { status: 'ready', processes: 0 } })

    const list = await fetch(`${base}/processes`)
    expect(list.status).toBe(200)
    expect(await list.json()).toEqual({ processes: [] })
  })

  it('creates, gets, patches, and deletes a process', async () => {
    const created = await fetch(`${base}/processes`, jsonBody({ name: '韩国海运' }))
    expect(created.status).toBe(201)
    const { process } = await created.json() as { process: { id: string; revision: number } }

    const got = await fetch(`${base}/processes/${process.id}`)
    expect(got.status).toBe(200)

    const patched = await fetch(`${base}/processes/${process.id}`, jsonRequest('PATCH', {
      revision: process.revision,
      name: '韩国海运 2',
      lane: { origin: '深圳', destination: '釜山', commodity: '家具' },
      nodes: [node('n1'), node('n2')],
      edges: [{ id: 'e1', from: 'n1', to: 'n2' }],
    }))
    expect(patched.status).toBe(200)
    expect(await patched.json()).toMatchObject({
      process: { name: '韩国海运 2', revision: 2, nodes: [{ id: 'n1' }, { id: 'n2' }] },
    })

    const deleted = await fetch(`${base}/processes/${process.id}`, { method: 'DELETE' })
    expect(deleted.status).toBe(204)
    expect((await fetch(`${base}/processes/${process.id}`)).status).toBe(404)
  })

  it('publishes, locks, continues editing, and pins', async () => {
    const created = await fetch(`${base}/processes`, jsonBody({ name: '发布流程' }))
    const { process } = await created.json() as { process: { id: string; revision: number } }

    const patched = await fetch(`${base}/processes/${process.id}`, jsonRequest('PATCH', {
      revision: 1,
      nodes: [node('n1'), node('n2')],
      edges: [{ id: 'e1', from: 'n1', to: 'n2' }],
    }))
    const edited = (await patched.json() as { process: { revision: number } }).process

    const published = await fetch(
      `${base}/processes/${process.id}/publish`,
      jsonBody({ revision: edited.revision }),
    )
    expect(published.status).toBe(200)
    const publishedRecord = (await published.json() as {
      process: { status: string; version: number; publishedVersion: number; revision: number }
    }).process
    expect(publishedRecord).toMatchObject({
      status: 'published',
      version: 1,
      publishedVersion: 1,
    })

    const locked = await fetch(`${base}/processes/${process.id}`, jsonRequest('PATCH', {
      revision: publishedRecord.revision,
      name: '改不了',
    }))
    expect(locked.status).toBe(409)
    expect(await locked.json()).toMatchObject({
      error: 'process-locked',
      message: expect.any(String),
    })

    const draft = await fetch(
      `${base}/processes/${process.id}/edit`,
      jsonBody({ revision: publishedRecord.revision }),
    )
    expect(draft.status).toBe(200)
    const draftRecord = (await draft.json() as {
      process: { status: string; version: number; publishedVersion: number; revision: number }
    }).process
    expect(draftRecord).toMatchObject({
      status: 'draft',
      version: 2,
      publishedVersion: 1,
    })

    const pinned = await fetch(
      `${base}/processes/${process.id}/pin`,
      jsonBody({ pinned: true }),
    )
    expect(pinned.status).toBe(200)
    expect(await pinned.json()).toMatchObject({
      process: { pinned: true, revision: draftRecord.revision },
    })
  })

  it('reports invalid graph details on publish', async () => {
    const created = await fetch(`${base}/processes`, jsonBody({ name: '空流程' }))
    const { process } = await created.json() as { process: { id: string } }

    const response = await fetch(
      `${base}/processes/${process.id}/publish`,
      jsonBody({ revision: 1 }),
    )
    expect(response.status).toBe(400)
    const body = await response.json() as { error: string; message: string; details: string[] }
    expect(body.error).toBe('invalid-graph')
    expect(body.message).toContain('至少')
    expect(body.details.length).toBeGreaterThan(0)
  })

  it('imports a strict export and rejects malformed envelopes', async () => {
    const imported = await fetch(`${base}/import`, jsonBody(exportDocument()))
    expect(imported.status).toBe(201)
    expect(await imported.json()).toMatchObject({
      process: {
        name: '导入流程',
        status: 'draft',
        version: 1,
        revision: 1,
        nodes: [{ id: 'n1' }],
      },
    })

    const extra = { ...exportDocument(), extra: true }
    const rejected = await fetch(`${base}/import`, jsonBody(extra))
    expect(rejected.status).toBe(400)
    expect(await rejected.json()).toMatchObject({
      error: 'invalid-import',
      message: expect.any(String),
      details: expect.any(Array),
    })

    const wrongVersion = await fetch(`${base}/import`, jsonBody({
      ...exportDocument(),
      version: 2,
    }))
    expect(wrongVersion.status).toBe(400)
  })

  it('returns 409 with the current record on revision conflict', async () => {
    const created = await fetch(`${base}/processes`, jsonBody({ name: '冲突流程' }))
    const { process } = await created.json() as { process: { id: string } }

    const conflict = await fetch(`${base}/processes/${process.id}`, jsonRequest('PATCH', {
      revision: 99,
      name: '错误版本',
    }))
    expect(conflict.status).toBe(409)
    expect(await conflict.json()).toMatchObject({
      error: 'revision-conflict',
      current: { id: process.id, name: '冲突流程' },
    })
  })

  it('enforces method, media type, size, and owner rules', async () => {
    expect((await fetch(`${base}/processes`, { method: 'DELETE' })).status).toBe(405)
    expect((await fetch(`${base}/processes`, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: 'nope',
    })).status).toBe(415)
    expect((await fetch(`${base}/processes`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'x'.repeat(9000) }),
    })).status).toBe(413)
    expect((await fetch(`${base}/processes`, jsonBody({ name: '' }))).status).toBe(400)
    expect((await fetch(`${base}/missing`)).status).toBe(404)

    peerKind = 'guest'
    expect((await fetch(`${base}/health`)).status).toBe(403)
    expect((await fetch(`${base}/import`, jsonBody(exportDocument()))).status).toBe(403)
  })

  it('rejects status patches and unknown action routes', async () => {
    const created = await fetch(`${base}/processes`, jsonBody({ name: '状态流程' }))
    const { process } = await created.json() as { process: { id: string } }

    const statusPatch = await fetch(`${base}/processes/${process.id}`, jsonRequest('PATCH', {
      revision: 1,
      status: 'published',
    }))
    expect(statusPatch.status).toBe(400)

    const unknownField = await fetch(`${base}/processes/${process.id}`, jsonRequest('PATCH', {
      revision: 1,
      name: '未知字段',
      nope: true,
    }))
    expect(unknownField.status).toBe(400)

    const unknown = await fetch(
      `${base}/processes/${process.id}/nope`,
      jsonBody({ revision: 1 }),
    )
    expect(unknown.status).toBe(404)
  })

  it('reports an unavailable store for a corrupt file', async () => {
    await writeFile(file, '{')

    const health = await fetch(`${base}/health`)
    expect(health.status).toBe(503)
    expect(await health.json()).toMatchObject({ ok: false, store: { status: 'error' } })

    const list = await fetch(`${base}/processes`)
    expect(list.status).toBe(503)
    expect(await list.json()).toEqual({ error: 'store-unavailable' })
  })

  it('rejects malformed JSON', async () => {
    const response = await fetch(`${base}/processes`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{',
    })
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'invalid-json' })
  })

  it('returns 404 for unknown process ids', async () => {
    const patched = await fetch(`${base}/processes/missing`, jsonRequest('PATCH', {
      revision: 1,
      name: '缺失流程',
    }))
    expect(patched.status).toBe(404)
    expect(await patched.json()).toEqual({ error: 'not-found' })

    const published = await fetch(`${base}/processes/missing/publish`, jsonBody({ revision: 1 }))
    expect(published.status).toBe(404)

    const deleted = await fetch(`${base}/processes/missing`, { method: 'DELETE' })
    expect(deleted.status).toBe(404)
    expect(await deleted.json()).toEqual({ error: 'not-found' })
  })

  it('advertises allowed methods on 405 responses', async () => {
    const processes = await fetch(`${base}/processes`, { method: 'DELETE' })
    expect(processes.status).toBe(405)
    expect(processes.headers.get('allow')).toBe('GET, POST')

    const health = await fetch(`${base}/health`, { method: 'POST' })
    expect(health.status).toBe(405)
    expect(health.headers.get('allow')).toBe('GET')

    const publish = await fetch(`${base}/processes/any/publish`)
    expect(publish.status).toBe(405)
    expect(publish.headers.get('allow')).toBe('POST')

    const imported = await fetch(`${base}/import`)
    expect(imported.status).toBe(405)
    expect(imported.headers.get('allow')).toBe('POST')
  })

  it('maps file lock failures to 503', async () => {
    const busyStore = new ProcessStore({ file: join(dir, 'busy.json') })
    busyStore.ready = () => Promise.reject(new FileLockError(join(dir, 'busy.json.lock')))
    const busyApi = createApiHandler({ store: busyStore, maxBodyBytes: 1024, heartbeatMs: 40 })
    const busyServer = createServer((req, res) => {
      void busyApi.handler(req, res, { principal: { kind: 'owner' } })
    })
    try {
      const port = await listenSafe(busyServer)
      const response = await fetch(`http://127.0.0.1:${port}/trade-flow/api/processes`)
      expect(response.status).toBe(503)
      expect(await response.json()).toEqual({ error: 'store-busy' })
    } finally {
      await busyApi.dispose()
      await new Promise<void>(resolve => busyServer.close(() => resolve()))
    }
  })
})
