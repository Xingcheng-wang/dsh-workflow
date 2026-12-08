import { createServer } from 'node:http'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApiHandler } from '../src/host/api.js'
import { RunService } from '../src/host/runs/service.js'
import { RunStore } from '../src/host/runs/store.js'
import { ProcessStore } from '../src/host/store.js'
import type {
  ProcessEdge,
  RunRecord,
  StepNode,
} from '../src/shared/types.js'
import { listenSafe } from './support/listen-safe.js'

let dir: string
let store: ProcessStore
let runStore: RunStore
let runs: RunService
let api: ReturnType<typeof createApiHandler>
let server: ReturnType<typeof createServer>
let base: string
let peerKind: 'owner' | 'guest'
let ticks: number
let ids: number
let pids: number

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-run-api-'))
  ticks = 0
  ids = 0
  pids = 0
  const now = (): Date => new Date(1_700_000_000_000 + (++ticks) * 1000)
  store = new ProcessStore({
    file: join(dir, 'workbench.json'),
    now,
    idFactory: () => `p-${++pids}`,
  })
  runStore = new RunStore({
    dir: join(dir, 'runs'),
    now,
    log: () => undefined,
  })
  runs = new RunService({
    processes: store,
    runs: runStore,
    stepDelayMs: 0,
    now,
    idFactory: () => `r-${++ids}`,
    sleep: async () => {},
    log: () => undefined,
  })
  api = createApiHandler({
    store,
    runs,
    maxBodyBytes: 64 * 1024,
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

async function publishProcess(
  nodes: StepNode[],
  edges: ProcessEdge[],
): Promise<string> {
  const created = await store.create({ name: 'API 运行流程' })
  const updated = await store.update(created.id, {
    revision: created.revision,
    nodes,
    edges,
  })
  await store.publish(updated.id, updated.revision)
  return created.id
}

async function waitFor(
  predicate: () => boolean,
  timeoutMs = 2_000,
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (predicate()) return true
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  return predicate()
}

function firstStep(run: RunRecord, index = 0): RunRecord['steps'][number] | undefined {
  return run.steps[index]
}

async function nextFrame(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  decode: TextDecoder,
  buffer: { text: string },
  timeoutMs = 2_000,
): Promise<string> {
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('stream frame timeout')), timeoutMs)
  })
  try {
    for (;;) {
      while (!buffer.text.includes('\n\n')) {
        const { value, done } = await Promise.race([reader.read(), timeout])
        if (done) throw new Error('stream ended')
        buffer.text += decode.decode(value, { stream: true })
      }
      const index = buffer.text.indexOf('\n\n')
      const frame = buffer.text.slice(0, index)
      buffer.text = buffer.text.slice(index + 2)
      if (!frame.startsWith(':')) return frame
    }
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

function eventName(frame: string): string {
  return frame.split('\n', 1)[0]?.replace('event: ', '') ?? ''
}

function eventData<T>(frame: string): T {
  const line = frame.split('\n').find(item => item.startsWith('data: '))!
  return JSON.parse(line.slice(6)) as T
}

describe('run API', () => {
  it('starts, reads, and lists a run', async () => {
    const processId = await publishProcess(
      [node('n1', 'human'), node('n2', 'agent')],
      [edge('e1', 'n1', 'n2')],
    )

    const response = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    expect(response.status).toBe(201)
    const body = await response.json() as { run: { id: string; status: string; stepStatus: Record<string, string> } }
    expect(body.run.status).toBe('running')
    expect(Object.keys(body.run.stepStatus)).toEqual(['n1', 'n2'])

    const got = await fetch(`${base}/runs/${body.run.id}`)
    expect(got.status).toBe(200)
    expect(await got.json()).toMatchObject({ run: { id: body.run.id, processId } })

    const list = await fetch(`${base}/processes/${processId}/runs`)
    expect(list.status).toBe(200)
    const listed = await list.json() as { runs: Array<{ id: string; totalSteps: number }> }
    expect(listed.runs).toHaveLength(1)
    expect(listed.runs[0]).toMatchObject({ id: body.run.id, totalSteps: 2 })

    await fetch(`${base}/runs/${body.run.id}/cancel`, jsonPost({}))
  })

  it('rejects unpublished, active, and cyclic runs', async () => {
    const unpublished = await store.create({ name: '未发布' })
    const unpublishedResponse = await fetch(
      `${base}/processes/${unpublished.id}/runs`,
      jsonPost({}),
    )
    expect(unpublishedResponse.status).toBe(409)
    expect(await unpublishedResponse.json()).toMatchObject({ error: 'not-published' })

    const processId = await publishProcess([node('n1', 'human')], [])
    const started = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    expect(started.status).toBe(201)
    const startedBody = await started.json() as { run: { id: string } }
    const second = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    expect(second.status).toBe(409)
    expect(await second.json()).toMatchObject({ error: 'active-run' })
    await fetch(`${base}/runs/${startedBody.run.id}/cancel`, jsonPost({}))

    const created = await store.create({ name: '循环流程' })
    const updated = await store.update(created.id, {
      revision: created.revision,
      nodes: [node('a'), node('b')],
      edges: [edge('e1', 'a', 'b'), edge('e2', 'b', 'a')],
    })
    await store.publish(updated.id, updated.revision)
    const cyclic = await fetch(`${base}/processes/${created.id}/runs`, jsonPost({}))
    expect(cyclic.status).toBe(400)
    expect(await cyclic.json()).toMatchObject({ error: 'invalid-graph' })
  })

  it('validates and submits human and wait input', async () => {
    const processId = await publishProcess(
      [node('n1', 'human'), node('n2', 'wait')],
      [edge('e1', 'n1', 'n2')],
    )
    const started = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    const { run } = await started.json() as { run: { id: string } }
    expect(await waitFor(() => firstStep(runs.get(run.id)!, 0)?.status === 'awaiting-input'))
      .toBe(true)

    const inputUrl = `${base}/runs/${run.id}/steps/n1/input`
    expect((await fetch(inputUrl, jsonPost({}))).status).toBe(400)
    expect((await fetch(inputUrl, jsonPost({ input: 'x' }))).status).toBe(400)
    expect((await fetch(inputUrl, jsonPost({
      input: JSON.parse('{"__proto__":{"x":1}}'),
    }))).status).toBe(400)
    expect((await fetch(inputUrl, jsonPost({
      input: { text: 'x'.repeat(17 * 1024) },
    }))).status).toBe(400)

    const human = await fetch(inputUrl, jsonPost({ input: { text: '已联系客户' } }))
    expect(human.status).toBe(200)
    expect(await waitFor(() => firstStep(runs.get(run.id)!, 1)?.status === 'awaiting-input'))
      .toBe(true)

    const wait = await fetch(
      `${base}/runs/${run.id}/steps/n2/input`,
      jsonPost({ input: { note: '船已离港' } }),
    )
    expect(wait.status).toBe(200)
    expect(await waitFor(() => runs.get(run.id)?.status === 'completed')).toBe(true)

    const late = await fetch(inputUrl, jsonPost({ input: { text: '迟到' } }))
    expect(late.status).toBe(409)
  })

  it('pauses, resumes, and cancels a run', async () => {
    const processId = await publishProcess([node('n1', 'human')], [])
    const started = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    const { run } = await started.json() as { run: { id: string } }
    expect(await waitFor(() => firstStep(runs.get(run.id)!, 0)?.status === 'awaiting-input'))
      .toBe(true)

    const paused = await fetch(`${base}/runs/${run.id}/pause`, jsonPost({}))
    expect(paused.status).toBe(200)
    expect(await paused.json()).toMatchObject({
      run: { status: 'paused', steps: [{ status: 'awaiting-input' }] },
    })
    expect((await fetch(
      `${base}/runs/${run.id}/steps/n1/input`,
      jsonPost({ input: { text: '暂停中' } }),
    )).status).toBe(409)

    const resumed = await fetch(`${base}/runs/${run.id}/resume`, jsonPost({}))
    expect(resumed.status).toBe(200)
    expect(await resumed.json()).toMatchObject({ run: { status: 'running' } })

    const input = await fetch(
      `${base}/runs/${run.id}/steps/n1/input`,
      jsonPost({ input: { text: '继续' } }),
    )
    expect(input.status).toBe(200)
    expect(await waitFor(() => runs.get(run.id)?.status === 'completed')).toBe(true)

    const second = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    const secondBody = await second.json() as { run: { id: string } }
    expect(await waitFor(() => firstStep(runs.get(secondBody.run.id)!, 0)?.status === 'awaiting-input'))
      .toBe(true)
    const cancelled = await fetch(`${base}/runs/${secondBody.run.id}/cancel`, jsonPost({}))
    expect(cancelled.status).toBe(200)
    expect(await cancelled.json()).toMatchObject({
      run: { status: 'cancelled', steps: [{ status: 'skipped' }] },
    })
    expect((await fetch(`${base}/runs/${secondBody.run.id}/cancel`, jsonPost({}))).status)
      .toBe(200)
    expect((await fetch(
      `${base}/runs/${secondBody.run.id}/steps/n1/input`,
      jsonPost({ input: { text: '迟到' } }),
    )).status).toBe(409)
  })

  it('reports not-found, forbidden, and wrong methods', async () => {
    expect((await fetch(`${base}/runs/missing`)).status).toBe(404)
    expect((await fetch(`${base}/runs/missing/pause`)).status).toBe(405)

    peerKind = 'guest'
    expect((await fetch(`${base}/runs/missing`)).status).toBe(403)
    peerKind = 'owner'

    const processId = await publishProcess([node('n1', 'human')], [])
    const started = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    const { run } = await started.json() as { run: { id: string } }
    expect((await fetch(
      `${base}/runs/${run.id}/steps/missing/input`,
      jsonPost({ input: { text: 'x' } }),
    )).status).toBe(404)
    await fetch(`${base}/runs/${run.id}/cancel`, jsonPost({}))
  })

  it('streams run snapshots and an ended event', async () => {
    const processId = await publishProcess(
      [node('n1', 'human'), node('n2', 'agent')],
      [edge('e1', 'n1', 'n2')],
    )
    const started = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    const { run } = await started.json() as { run: { id: string } }

    const controller = new AbortController()
    const response = await fetch(`${base}/runs/${run.id}/events`, {
      signal: controller.signal,
    })
    expect(response.status).toBe(200)
    const reader = response.body!.getReader()
    const decode = new TextDecoder()
    const buffer = { text: '' }

    const baseline = await nextFrame(reader, decode, buffer)
    expect(eventName(baseline)).toBe('baseline')
    const baselineRun = eventData<{ run: { id: string; stepStatus: Record<string, string> } }>(baseline)
    expect(baselineRun.run.id).toBe(run.id)
    expect(Object.keys(baselineRun.run.stepStatus).sort()).toEqual(['n1', 'n2'])

    expect(await waitFor(() => firstStep(runs.get(run.id)!, 0)?.status === 'awaiting-input'))
      .toBe(true)
    await fetch(`${base}/runs/${run.id}/steps/n1/input`, jsonPost({
      input: { text: 'SSE 输入' },
    }))

    let ended: string | undefined
    for (let index = 0; index < 100; index += 1) {
      const frame = await nextFrame(reader, decode, buffer)
      if (eventName(frame) === 'ended') {
        ended = frame
        break
      }
    }
    expect(ended).toBeDefined()
    expect(eventData<{ run: { status: string } }>(ended!).run.status).toBe('completed')
    controller.abort()
  })

  it('announces run summaries on the workbench stream', async () => {
    const processId = await publishProcess([node('n1', 'human')], [])
    const controller = new AbortController()
    const response = await fetch(`${base}/events`, { signal: controller.signal })
    const reader = response.body!.getReader()
    const decode = new TextDecoder()
    const buffer = { text: '' }

    const baseline = await nextFrame(reader, decode, buffer)
    expect(eventData<{ runs: unknown[] }>(baseline).runs).toEqual([])

    const started = await fetch(`${base}/processes/${processId}/runs`, jsonPost({}))
    const { run } = await started.json() as { run: { id: string } }

    let summary: { run: { id: string; processId: string; status: string } } | undefined
    for (let index = 0; index < 20; index += 1) {
      const frame = await nextFrame(reader, decode, buffer)
      if (eventName(frame) !== 'run') continue
      const parsed = eventData<{ run: { id: string; processId: string; status: string } }>(frame)
      if (parsed.run.id === run.id && parsed.run.status === 'running') {
        summary = parsed
        break
      }
    }
    expect(summary?.run).toMatchObject({
      id: run.id,
      processId,
      status: 'running',
    })
    controller.abort()
    await fetch(`${base}/runs/${run.id}/cancel`, jsonPost({}))
  })

  it('keeps the process stream alive when the run store is unavailable', async () => {
    const blocked = join(dir, 'blocked')
    await writeFile(blocked, 'not a directory', 'utf8')
    const broken = new RunService({
      processes: store,
      runs: new RunStore({ dir: blocked, log: () => undefined }),
      stepDelayMs: 0,
      log: () => undefined,
    })
    const brokenApi = createApiHandler({
      store,
      runs: broken,
      maxBodyBytes: 64 * 1024,
      heartbeatMs: 40,
    })
    const brokenServer = createServer((req, res) => {
      void brokenApi.handler(req, res, { principal: { kind: 'owner' } })
    })
    const port = await listenSafe(brokenServer)
    const brokenBase = `http://127.0.0.1:${port}/trade-flow/api`
    try {
      const process = await store.create({ name: '存储异常' })
      const runRoute = await fetch(`${brokenBase}/processes/${process.id}/runs`, jsonPost({}))
      expect(runRoute.status).toBe(503)
      expect(await runRoute.json()).toMatchObject({ error: 'run-store-unavailable' })

      const stream = await fetch(`${brokenBase}/events`)
      expect(stream.status).toBe(200)
      const reader = stream.body!.getReader()
      const frame = await nextFrame(reader, new TextDecoder(), { text: '' })
      expect(eventName(frame)).toBe('baseline')
      await reader.cancel()
    } finally {
      await brokenApi.dispose()
      await new Promise<void>(resolve => brokenServer.close(() => resolve()))
      await broken.dispose()
    }
  })
})
