import { createServer } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApiHandler } from '../src/host/api.js'
import { FileStore } from '../src/host/files/store.js'
import { RunService } from '../src/host/runs/service.js'
import { RunStore } from '../src/host/runs/store.js'
import { ProcessStore } from '../src/host/store.js'
import type { ProcessEdge, StepNode } from '../src/shared/types.js'
import { listenSafe } from './support/listen-safe.js'

let dir: string
let store: ProcessStore
let runs: RunService
let files: FileStore
let api: ReturnType<typeof createApiHandler>
let server: ReturnType<typeof createServer>
let base: string
let peerKind: 'owner' | 'guest'
let ticks: number
let ids: number
let pids: number

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-preset-api-'))
  ticks = 0
  ids = 0
  pids = 0
  const now = (): Date => new Date(1_700_000_000_000 + (++ticks) * 1000)
  store = new ProcessStore({
    file: join(dir, 'workbench.json'),
    now,
    idFactory: () => `p-${++pids}`,
  })
  const runStore = new RunStore({ dir: join(dir, 'runs'), now, log: () => undefined })
  runs = new RunService({
    processes: store,
    runs: runStore,
    stepDelayMs: 0,
    now,
    idFactory: () => `r-${++ids}`,
    sleep: async () => {},
    log: () => undefined,
  })
  files = new FileStore({
    dir: join(dir, 'files'),
    now,
    idFactory: () => `f-${++ids}`,
    maxBytes: 1024,
    log: () => undefined,
  })
  api = createApiHandler({
    store,
    runs,
    files,
    maxBodyBytes: 64 * 1024,
    maxFileBodyBytes: 64 * 1024,
    heartbeatMs: 40,
  })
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
  await runs.dispose()
  await rm(dir, { recursive: true, force: true })
})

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

function jsonPost(value: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(value),
  }
}

async function waitFor(predicate: () => boolean, timeoutMs = 2_000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (predicate()) return true
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  return predicate()
}

async function publishProcess(
  nodes: StepNode[],
  edges: ProcessEdge[],
): Promise<string> {
  const created = await store.create({ name: '预设验收流程' })
  const updated = await store.update(created.id, {
    revision: created.revision,
    nodes,
    edges,
  })
  await store.publish(updated.id, updated.revision)
  return created.id
}

const ALL_ON = {
  quote: true,
  contact: true,
  timeline: true,
  document: true,
}

describe('preset API', () => {
  it('updates process-level switches without bumping revision', async () => {
    const created = await store.create({ name: '开关流程' })
    const response = await fetch(
      `${base}/processes/${created.id}/presets`,
      jsonPost({ presets: ALL_ON }),
    )
    expect(response.status).toBe(200)
    const body = await response.json() as {
      process: { revision: number; updatedAt: string; presets: unknown }
    }
    expect(body.process.revision).toBe(created.revision)
    expect(body.process.updatedAt).toBe(created.updatedAt)
    expect(body.process.presets).toEqual(ALL_ON)

    const bad = await fetch(
      `${base}/processes/${created.id}/presets`,
      jsonPost({ presets: { quote: true } }),
    )
    expect(bad.status).toBe(400)
  })

  it('appends valid preset records to an active run only', async () => {
    const processId = await publishProcess([node('n1')], [])
    await store.setPresets(processId, {
      quote: true,
      contact: false,
      timeline: false,
      document: false,
    })
    const started = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    const { run } = await started.json() as { run: { id: string } }
    expect(await waitFor(() => runs.get(run.id)?.steps[0]?.status === 'awaiting-input'))
      .toBe(true)

    const recordUrl = `${base}/runs/${run.id}/records`
    const added = await fetch(recordUrl, jsonPost({
      stepId: 'n1',
      presetId: 'quote',
      payload: { forwarder: '釜山快航', price: 680 },
    }))
    expect(added.status).toBe(200)
    const addedBody = await added.json() as {
      run: { records: Array<{ schemaId: string; stepId: string }> }
    }
    expect(addedBody.run.records).toHaveLength(1)
    expect(addedBody.run.records[0]).toMatchObject({
      schemaId: 'preset-quote',
      stepId: 'n1',
    })

    const disabled = await fetch(recordUrl, jsonPost({
      stepId: 'n1',
      presetId: 'contact',
      payload: { name: '金敏' },
    }))
    expect(disabled.status).toBe(409)
    expect(await disabled.json()).toMatchObject({ error: 'preset-disabled' })

    const invalid = await fetch(recordUrl, jsonPost({
      stepId: 'n1',
      presetId: 'quote',
      payload: { forwarder: '', price: -1 },
    }))
    expect(invalid.status).toBe(400)

    await fetch(`${base}/runs/${run.id}/cancel`, jsonPost({}))
    const late = await fetch(recordUrl, jsonPost({
      stepId: 'n1',
      presetId: 'quote',
      payload: { forwarder: 'A', price: 1 },
    }))
    expect(late.status).toBe(409)
  })

  it('uploads and downloads attachments with safe headers', async () => {
    const data = Buffer.from('hello attachment').toString('base64')
    const uploaded = await fetch(`${base}/files`, jsonPost({
      name: '报价单.txt',
      mime: 'text/plain',
      dataBase64: data,
    }))
    expect(uploaded.status).toBe(201)
    const body = await uploaded.json() as { file: { id: string; name: string; size: number } }
    expect(body.file).toMatchObject({ name: '报价单.txt', size: 16 })

    const download = await fetch(`${base}/files/${body.file.id}`)
    expect(download.status).toBe(200)
    expect(download.headers.get('content-type')).toBe('text/plain')
    expect(download.headers.get('content-disposition')).toContain('attachment')
    expect(download.headers.get('x-content-type-options')).toBe('nosniff')
    expect(await download.text()).toBe('hello attachment')

    const badType = await fetch(`${base}/files`, jsonPost({
      name: 'x.html',
      mime: 'text/html',
      dataBase64: Buffer.from('<script>').toString('base64'),
    }))
    expect(badType.status).toBe(415)

    const tooLarge = await fetch(`${base}/files`, jsonPost({
      name: 'big.txt',
      mime: 'text/plain',
      dataBase64: Buffer.alloc(2048, 1).toString('base64'),
    }))
    expect(tooLarge.status).toBe(413)

    peerKind = 'guest'
    expect((await fetch(`${base}/files/${body.file.id}`)).status).toBe(403)
    peerKind = 'owner'
    expect((await fetch(`${base}/files/missing`)).status).toBe(404)
  })
})
