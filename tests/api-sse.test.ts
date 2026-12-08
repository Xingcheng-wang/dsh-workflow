import { createServer } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApiHandler } from '../src/host/api.js'
import { ProcessStore } from '../src/host/store.js'
import { listenSafe } from './support/listen-safe.js'

let dir: string
let store: ProcessStore
let api: ReturnType<typeof createApiHandler>
let server: ReturnType<typeof createServer>
let base: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-sse-'))
  store = new ProcessStore({ file: join(dir, 'workbench.json') })
  api = createApiHandler({ store, maxBodyBytes: 1024, heartbeatMs: 40 })
  server = createServer((req, res) => {
    void api.handler(req, res, { principal: { kind: 'owner' } })
  })
  const port = await listenSafe(server)
  base = `http://127.0.0.1:${port}/trade-flow/api`
})

afterEach(async () => {
  await api.dispose()
  await new Promise<void>(resolve => server.close(() => resolve()))
  await rm(dir, { recursive: true, force: true })
})

async function nextFrame(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  decode: TextDecoder,
  buffer: { text: string },
): Promise<string> {
  while (!buffer.text.includes('\n\n')) {
    const { value, done } = await reader.read()
    if (done) throw new Error('stream ended')
    buffer.text += decode.decode(value, { stream: true })
  }
  const index = buffer.text.indexOf('\n\n')
  const frame = buffer.text.slice(0, index)
  buffer.text = buffer.text.slice(index + 2)
  return frame
}

async function nextEventFrame(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  decode: TextDecoder,
  buffer: { text: string },
): Promise<string> {
  for (;;) {
    const frame = await nextFrame(reader, decode, buffer)
    if (!frame.startsWith(':')) return frame
  }
}

async function readToEnd(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  decode: TextDecoder,
  buffer: { text: string },
  timeoutMs = 1000,
): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('stream did not end in time')), timeoutMs)
  })
  try {
    for (;;) {
      const { value, done } = await Promise.race([reader.read(), timeout])
      if (done) return true
      buffer.text += decode.decode(value, { stream: true })
    }
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

async function waitFor(predicate: () => boolean, timeoutMs = 1000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (predicate()) return true
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  return predicate()
}

describe('SSE', () => {
  it('sends a baseline, process increments, and heartbeats', async () => {
    const controller = new AbortController()
    const response = await fetch(`${base}/events`, { signal: controller.signal })
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/event-stream')

    const reader = response.body!.getReader()
    const decode = new TextDecoder()
    const buffer = { text: '' }

    const baseline = await nextFrame(reader, decode, buffer)
    expect(baseline).toContain('event: baseline')
    expect(baseline).toContain('"seq":0')
    expect(baseline).toContain('"processes":[]')

    await store.create({ name: '实时流程' })
    const processFrame = await nextEventFrame(reader, decode, buffer)
    expect(processFrame).toContain('event: process')
    expect(processFrame).toContain('实时流程')

    const heartbeat = await nextFrame(reader, decode, buffer)
    expect(heartbeat).toBe(': ping')

    expect(api.streamCount()).toBe(1)
    controller.abort()
    expect(await waitFor(() => api.streamCount() === 0)).toBe(true)
  })

  it('ends an open stream on dispose', async () => {
    const controller = new AbortController()
    const response = await fetch(`${base}/events`, { signal: controller.signal })
    expect(response.status).toBe(200)

    const reader = response.body!.getReader()
    const decode = new TextDecoder()
    const buffer = { text: '' }

    expect(await nextFrame(reader, decode, buffer)).toContain('event: baseline')

    await api.dispose()
    expect(api.streamCount()).toBe(0)
    expect(await readToEnd(reader, decode, buffer)).toBe(true)
    controller.abort()
  })

  it('rejects a stream opened while ready() is pending and the API is disposed', async () => {
    let release!: () => void
    const gate = new Promise<void>(resolve => { release = resolve })
    const deferredStore = new ProcessStore({ file: join(dir, 'deferred.json') })
    deferredStore.ready = () => gate
    const deferredApi = createApiHandler({ store: deferredStore, maxBodyBytes: 1024, heartbeatMs: 40 })
    const deferredServer = createServer((req, res) => {
      void deferredApi.handler(req, res, { principal: { kind: 'owner' } })
    })
    try {
      const port = await listenSafe(deferredServer)
      const pending = fetch(`http://127.0.0.1:${port}/trade-flow/api/events`)
      await new Promise(resolve => setTimeout(resolve, 20))
      await deferredApi.dispose()
      release()

      const response = await pending
      expect(response.status).toBe(503)
      expect(await response.json()).toEqual({ error: 'store-unavailable' })
      expect(deferredApi.streamCount()).toBe(0)
    } finally {
      release()
      await deferredApi.dispose()
      await new Promise<void>(resolve => deferredServer.close(() => resolve()))
    }
  })
})
