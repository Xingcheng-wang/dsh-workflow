import { createServer } from 'node:http'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMapHandler, parseByteRange } from '../src/host/map.js'
import { listenSafe } from './support/listen-safe.js'

let dir: string
let file: string
let data: Buffer
let server: ReturnType<typeof createServer>
let base: string
let peerKind: 'owner' | 'guest'

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-map-'))
  file = join(dir, 'map.pmtiles')
  data = Buffer.from(Array.from({ length: 1024 }, (_, index) => index % 256))
  await writeFile(file, data)
  peerKind = 'owner'
  const map = createMapHandler({ file })
  server = createServer((req, res) => {
    void map.handler(req, res, { principal: { kind: peerKind } })
  })
  const port = await listenSafe(server)
  base = `http://127.0.0.1:${port}/trade-flow/assets/map.pmtiles`
})

afterEach(async () => {
  await new Promise<void>(resolve => server.close(() => resolve()))
  await rm(dir, { recursive: true, force: true })
})

describe('parseByteRange', () => {
  it('parses closed, open, and suffix ranges', () => {
    expect(parseByteRange('bytes=10-19', 100)).toEqual({ start: 10, end: 19 })
    expect(parseByteRange('bytes=90-', 100)).toEqual({ start: 90, end: 99 })
    expect(parseByteRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 })
    expect(parseByteRange('bytes=90-200', 100)).toEqual({ start: 90, end: 99 })
    expect(parseByteRange(undefined, 100)).toBeUndefined()
  })

  it('rejects malformed and unsatisfiable ranges', () => {
    expect(parseByteRange('items=0-1', 100)).toBe('invalid')
    expect(parseByteRange('bytes=0-1,4-5', 100)).toBe('invalid')
    expect(parseByteRange('bytes=100-', 100)).toBe('invalid')
    expect(parseByteRange('bytes=20-10', 100)).toBe('invalid')
    expect(parseByteRange('bytes=-0', 100)).toBe('invalid')
  })
})

describe('map asset route', () => {
  it('serves the full archive with byte-range support', async () => {
    const response = await fetch(base)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/vnd.pmtiles')
    expect(response.headers.get('accept-ranges')).toBe('bytes')
    expect(response.headers.get('content-length')).toBe('1024')
    expect(Buffer.from(await response.arrayBuffer())).toEqual(data)
  })

  it('answers HEAD without a body', async () => {
    const response = await fetch(base, { method: 'HEAD' })
    expect(response.status).toBe(200)
    expect(response.headers.get('content-length')).toBe('1024')
    expect((await response.arrayBuffer()).byteLength).toBe(0)
  })

  it('serves partial content', async () => {
    const response = await fetch(base, { headers: { range: 'bytes=10-19' } })
    expect(response.status).toBe(206)
    expect(response.headers.get('content-range')).toBe('bytes 10-19/1024')
    expect(Buffer.from(await response.arrayBuffer())).toEqual(data.subarray(10, 20))

    const suffix = await fetch(base, { headers: { range: 'bytes=-20' } })
    expect(suffix.status).toBe(206)
    expect(Buffer.from(await suffix.arrayBuffer())).toEqual(data.subarray(1004))

    const open = await fetch(base, { headers: { range: 'bytes=1000-' } })
    expect(open.status).toBe(206)
    expect(Buffer.from(await open.arrayBuffer())).toEqual(data.subarray(1000))
  })

  it('rejects an unsatisfiable or multiplexed range', async () => {
    const unsatisfiable = await fetch(base, { headers: { range: 'bytes=99999-' } })
    expect(unsatisfiable.status).toBe(416)
    expect(unsatisfiable.headers.get('content-range')).toBe('bytes */1024')

    const multiple = await fetch(base, { headers: { range: 'bytes=0-1,4-5' } })
    expect(multiple.status).toBe(416)
  })

  it('honors If-None-Match', async () => {
    const first = await fetch(base)
    const etag = first.headers.get('etag')
    expect(etag).not.toBeNull()
    const second = await fetch(base, { headers: { 'if-none-match': etag! } })
    expect(second.status).toBe(304)
  })

  it('requires the owner and GET or HEAD', async () => {
    peerKind = 'guest'
    expect((await fetch(base)).status).toBe(403)
    peerKind = 'owner'
    expect((await fetch(base, { method: 'POST' })).status).toBe(405)
  })

  it('reports a missing asset', async () => {
    const missing = createMapHandler({ file: join(dir, 'missing.pmtiles') })
    const missingServer = createServer((req, res) => {
      void missing.handler(req, res, { principal: { kind: 'owner' } })
    })
    const port = await listenSafe(missingServer)
    try {
      const response = await fetch(`http://127.0.0.1:${port}/trade-flow/assets/map.pmtiles`)
      expect(response.status).toBe(404)
    } finally {
      await new Promise<void>(resolve => missingServer.close(() => resolve()))
    }
  })
})
