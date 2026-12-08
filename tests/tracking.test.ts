import { createServer } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApiHandler } from '../src/host/api.js'
import { ProcessStore } from '../src/host/store.js'
import {
  TrackingService,
  UnconfiguredTrackingProvider,
  type TrackingProvider,
} from '../src/host/tracking/service.js'
import { normalizeTrackingQuery } from '../src/shared/tracking.js'
import { listenSafe } from './support/listen-safe.js'

let dir: string
let store: ProcessStore

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-tracking-'))
  store = new ProcessStore({ file: join(dir, 'workbench.json') })
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

describe('tracking query validation', () => {
  it('accepts and trims sparse identifiers', () => {
    expect(normalizeTrackingQuery({ blNo: '  ABC123  ', vesselName: 'EVER GIVEN' }))
      .toEqual({ ok: true, value: { blNo: 'ABC123', vesselName: 'EVER GIVEN' } })
  })

  it('rejects empty, unknown, and malformed fields', () => {
    expect(normalizeTrackingQuery({}).ok).toBe(false)
    expect(normalizeTrackingQuery({ unknown: 'x' }).ok).toBe(false)
    expect(normalizeTrackingQuery({ blNo: 42 }).ok).toBe(false)
    expect(normalizeTrackingQuery({ blNo: 'x'.repeat(129) }).ok).toBe(false)
  })
})

describe('tracking provider seam', () => {
  it('reports an unconfigured provider and never invents data', async () => {
    const service = new TrackingService(new UnconfiguredTrackingProvider())
    expect(service.configured).toBe(false)
    await expect(service.query({ blNo: 'ABC' }, new AbortController().signal))
      .rejects.toMatchObject({ code: 'not-configured' })
  })

  it('passes a configured provider result through unchanged', async () => {
    const provider: TrackingProvider = {
      id: 'internal-web',
      configured: true,
      async query(query) {
        return {
          source: '内部系统',
          fetchedAt: '2026-12-07T00:00:00.000Z',
          query,
          route: [],
          ports: [],
        }
      },
    }
    const service = new TrackingService(provider)
    const result = await service.query({ containerNo: 'CSNU1234567' }, new AbortController().signal)
    expect(result.source).toBe('内部系统')
    expect(result.route).toEqual([])
    expect(result.status).toBeUndefined()
  })
})

async function listen(service: TrackingService): Promise<{
  server: ReturnType<typeof createServer>
  base: string
  peer: { value: 'owner' | 'guest' }
}> {
  const peer = { value: 'owner' as 'owner' | 'guest' }
  const api = createApiHandler({ store, tracking: service, maxBodyBytes: 8192, heartbeatMs: 40 })
  const server = createServer((req, res) => {
    void api.handler(req, res, { principal: { kind: peer.value } })
  })
  const port = await listenSafe(server)
  return { server, base: `http://127.0.0.1:${port}/trade-flow/api`, peer }
}

describe('tracking API', () => {
  it('reports status and returns tracking-not-configured', async () => {
    const { server, base, peer } = await listen(new TrackingService(new UnconfiguredTrackingProvider()))
    try {
      const status = await fetch(`${base}/tracking/status`)
      expect(status.status).toBe(200)
      expect(await status.json()).toEqual({ provider: 'unconfigured', configured: false })

      const response = await fetch(`${base}/tracking/query`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ blNo: 'ABC123' }),
      })
      expect(response.status).toBe(503)
      expect(await response.json()).toMatchObject({ error: 'tracking-not-configured' })

      peer.value = 'guest'
      expect((await fetch(`${base}/tracking/status`)).status).toBe(403)
    } finally {
      await new Promise<void>(resolve => server.close(() => resolve()))
    }
  })

  it('validates an empty query and serves a configured provider', async () => {
    const provider: TrackingProvider = {
      id: 'internal-web',
      configured: true,
      async query(query) {
        return {
          source: '内部系统',
          fetchedAt: '2026-12-07T00:00:00.000Z',
          query,
          route: [],
          ports: [],
        }
      },
    }
    const { server, base } = await listen(new TrackingService(provider))
    try {
      const empty = await fetch(`${base}/tracking/query`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({}),
      })
      expect(empty.status).toBe(400)
      expect(await empty.json()).toMatchObject({ error: 'invalid-tracking-query' })

      const response = await fetch(`${base}/tracking/query`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ blNo: 'ABC123' }),
      })
      expect(response.status).toBe(200)
      expect(await response.json()).toMatchObject({
        status: 'ok',
        snapshot: { source: '内部系统', query: { blNo: 'ABC123' }, route: [] },
      })
    } finally {
      await new Promise<void>(resolve => server.close(() => resolve()))
    }
  })
})
