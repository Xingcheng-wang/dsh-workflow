import { createServer } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApiHandler } from '../src/host/api.js'
import type { DiscoveryService, DiscoveryInput } from '../src/host/discovery/service.js'
import { ProcessStore } from '../src/host/store.js'
import type {
  CapabilityBinding,
  DiscoveryResult,
  StepNode,
} from '../src/shared/types.js'
import { listenSafe } from './support/listen-safe.js'

let dir: string
let file: string
let store: ProcessStore
let api: ReturnType<typeof createApiHandler>
let server: ReturnType<typeof createServer>
let base: string
let peerKind: 'owner' | 'guest'
let captured: DiscoveryInput | undefined

const RESULT: DiscoveryResult = {
  intent: '比较海运费',
  keywords: ['海运', 'quote'],
  constraints: {},
  candidates: [{
    id: 'tool:quote',
    source: 'tool',
    name: 'quote',
    description: 'Compare quotes',
    reason: '名称与关键词「quote」完全匹配',
    score: 125,
    resolved: true,
    tags: [],
  }],
  llm: { status: 'unavailable', message: '模型服务不可用' },
  sources: [{ source: 'tool', status: 'ok', count: 1 }],
  generatedAt: '2026-12-06T00:00:00.000Z',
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

function binding(stepId: string): CapabilityBinding {
  return {
    stepId,
    source: 'market',
    capabilityId: 'market:dsh-booking',
    name: '订舱助手',
    reason: '标签包含「订舱」',
    resolved: false,
    installTarget: 'dsh-booking',
    boundAt: '2026-12-06T00:00:00.000Z',
  }
}

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-api-discovery-'))
  file = join(dir, 'workbench.json')
  store = new ProcessStore({ file, idFactory: () => 'p-1' })
  captured = undefined
  const discovery = {
    async discover(input: DiscoveryInput): Promise<DiscoveryResult> {
      captured = input
      return RESULT
    },
  } as unknown as DiscoveryService
  api = createApiHandler({ store, discovery, maxBodyBytes: 16 * 1024, heartbeatMs: 40 })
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

function post(path: string, body: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  }
}

async function readyProcess(): Promise<void> {
  await store.create({ name: '绑定流程', description: '上海到釜山出口' })
  await store.update('p-1', { revision: 1, nodes: [node('n1')], edges: [] })
}

describe('discovery API', () => {
  it('parses a requirement with process context', async () => {
    await readyProcess()
    const response = await fetch(`${base}/discover`, post('/discover', {
      processId: 'p-1',
      stepId: 'n1',
      text: '比较三家货代的报价',
    }))
    expect(response.status).toBe(200)
    const body = await response.json() as { discovery: DiscoveryResult }
    expect(body.discovery.intent).toBe('比较海运费')
    expect(captured?.process?.id).toBe('p-1')
    expect(captured?.stepId).toBe('n1')
    expect(captured?.text).toContain('比较三家货代的报价')
  })

  it('validates the request, process, and step', async () => {
    expect((await fetch(`${base}/discover`, post('/discover', {}))).status).toBe(400)
    expect((await fetch(`${base}/discover`, post('/discover', {
      processId: 'missing',
      text: 'x',
    }))).status).toBe(404)
    await readyProcess()
    expect((await fetch(`${base}/discover`, post('/discover', {
      processId: 'p-1',
      stepId: 'missing',
      text: 'x',
    }))).status).toBe(400)
  })

  it('rejects guests and reports a missing service', async () => {
    peerKind = 'guest'
    expect((await fetch(`${base}/discover`, post('/discover', { text: 'x' }))).status).toBe(403)
    peerKind = 'owner'
    const bare = createApiHandler({ store, maxBodyBytes: 16 * 1024, heartbeatMs: 40 })
    const bareServer = createServer((req, res) => {
      void bare.handler(req, res, { principal: { kind: 'owner' } })
    })
    const port = await listenSafe(bareServer)
    try {
      const response = await fetch(`http://127.0.0.1:${port}/trade-flow/api/discover`,
        post('/discover', { text: 'x' }))
      expect(response.status).toBe(503)
    } finally {
      await bare.dispose()
      await new Promise<void>(resolve => bareServer.close(() => resolve()))
    }
  })
})

describe('binding API', () => {
  it('binds and unbinds a step', async () => {
    await readyProcess()
    const bound = await fetch(`${base}/processes/p-1/bindings`, post('/bindings', {
      stepId: 'n1',
      binding: binding('n1'),
    }))
    expect(bound.status).toBe(200)
    const boundBody = await bound.json() as { process: { bindings: Record<string, CapabilityBinding> } }
    expect(boundBody.process.bindings.n1?.name).toBe('订舱助手')

    const unbound = await fetch(`${base}/processes/p-1/bindings`, post('/bindings', {
      stepId: 'n1',
      binding: null,
    }))
    expect(unbound.status).toBe(200)
    const unboundBody = await unbound.json() as { process: { bindings: Record<string, CapabilityBinding> } }
    expect(unboundBody.process.bindings).toEqual({})
  })

  it('rejects an invalid or mismatched binding', async () => {
    await readyProcess()
    const response = await fetch(`${base}/processes/p-1/bindings`, post('/bindings', {
      stepId: 'n1',
      binding: { ...binding('n2') },
    }))
    expect(response.status).toBe(400)
    const body = await response.json() as { error: string }
    expect(body.error).toBe('invalid-binding')
  })

  it('publishes with unresolved binding warnings', async () => {
    await readyProcess()
    await fetch(`${base}/processes/p-1/bindings`, post('/bindings', {
      stepId: 'n1',
      binding: binding('n1'),
    }))
    const response = await fetch(`${base}/processes/p-1/publish`, post('/publish', { revision: 2 }))
    expect(response.status).toBe(200)
    const body = await response.json() as { process: unknown; warnings?: string[] }
    expect(body.warnings).toHaveLength(1)
    expect(body.warnings?.[0]).toContain('订舱助手')
    expect(body.warnings?.[0]).toContain('dsh-booking')
  })
})
