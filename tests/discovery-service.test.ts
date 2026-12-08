import { describe, expect, it } from 'vitest'
import {
  buildRequirementText,
  DiscoveryService,
} from '../src/host/discovery/service.js'
import type {
  DiscoveryServices,
  LlmChunkLike,
  LlmServiceLike,
} from '../src/host/discovery/services.js'
import type { ProcessRecord, StepNode } from '../src/shared/types.js'

function streamOf(...chunks: LlmChunkLike[]): AsyncIterable<LlmChunkLike> {
  return {
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk
    },
  }
}

function llmWith(payload: unknown): LlmServiceLike {
  return {
    listProviders: () => [{ id: 'deepseek', name: 'DeepSeek' }],
    listModels: async () => [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }],
    stream: () => streamOf(
      { type: 'text-delta', index: 0, text: JSON.stringify(payload) },
      { type: 'finish', reason: { kind: 'stop' } },
    ),
  }
}

function baseServices(overrides: Partial<DiscoveryServices> = {}): DiscoveryServices {
  return {
    llm: llmWith({
      intent: '比较上海到釜山的海运费',
      keywords: ['海运费', '货代', 'quote', 'booking'],
      constraints: { destination: '釜山' },
    }),
    defaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }) },
    tools: {
      getAll: () => [
        { name: 'quote_tool', description: 'Compare freight quotes from forwarders' },
        { name: 'calendar', description: 'Create reminders' },
      ],
    },
    skills: {
      list: async () => [{
        name: 'forwarder-research',
        description: 'Find freight forwarders and shipping schedules',
        whenToUse: 'ocean freight',
      }],
    },
    pluginManager: {
      listBundles: async () => [{
        name: 'dsh-invoice',
        description: 'Invoice parser and document checklist',
        enabled: true,
        installed: true,
        rows: [],
      }, {
        name: 'dsh-packing',
        description: 'Packing list helper',
        enabled: false,
        installed: true,
        rows: [],
      }],
    },
    pluginMarket: {
      listIndexes: () => [{ url: 'https://market.example/index.json' }],
      search: async () => ({
        entries: [{
          name: 'dsh-booking',
          title: '订舱助手',
          description: 'Space booking and vessel schedules',
          metadata: { keywords: ['booking', '订舱'], category: 'logistics' },
          installation: { status: 'not-installed' },
        }, {
          name: 'dsh-installed',
          installation: { status: 'installed' },
        }],
      }),
    },
    ...overrides,
  }
}

function service(services: DiscoveryServices): DiscoveryService {
  return new DiscoveryService({
    services: () => services,
    marketEnabled: true,
    timeoutMs: 5_000,
    marketTimeoutMs: 2_000,
    now: () => new Date('2026-12-06T00:00:00.000Z'),
  })
}

describe('DiscoveryService', () => {
  it('ranks installed and market capabilities and keeps the fallbacks', async () => {
    const result = await service(baseServices()).discover(
      { text: '比较上海到釜山的海运费和货代报价' },
      new AbortController().signal,
    )
    expect(result.llm.status).toBe('ok')
    expect(result.keywords).toContain('海运费')
    expect(result.intent).toContain('海运费')
    expect(result.sources.map(note => note.source)).toEqual([
      'tool', 'skill', 'plugin', 'market',
    ])
    const names = result.candidates.map(candidate => candidate.name)
    expect(names).toContain('quote_tool')
    expect(names).toContain('订舱助手')
    expect(names).toContain('直接由大模型实现')
    expect(names).toContain('人工处理')

    const market = result.candidates.find(candidate => candidate.id === 'market:dsh-booking')
    expect(market).toMatchObject({
      source: 'market',
      resolved: false,
      installTarget: 'dsh-booking',
    })
    expect(market?.reason).toContain('未安装')
    expect(result.candidates.some(candidate => candidate.name === 'dsh-packing'
      && candidate.source === 'plugin'
      && candidate.resolved === false)).toBe(true)
  })

  it('falls back to local keywords when no model is available', async () => {
    const services = baseServices()
    const unavailable: DiscoveryServices = {
      ...services,
      llm: {
        listProviders: () => [],
        listModels: async () => [],
        stream: () => streamOf(),
      },
    }
    const result = await service(unavailable).discover(
      { text: '查询上海到釜山的海运费和船期' },
      new AbortController().signal,
    )
    expect(result.llm.status).toBe('unavailable')
    expect(result.keywords).toContain('海运费')
    expect(result.keywords).toContain('船期')
    expect(result.candidates.some(candidate => candidate.source === 'tool')).toBe(true)
  })

  it('isolates failing sources and reports them', async () => {
    const failing: DiscoveryServices = {
      ...baseServices(),
      tools: { getAll: () => { throw new Error('tools boom') } },
      skills: { list: async () => { throw new Error('skills boom') } },
      pluginManager: { listBundles: async () => { throw new Error('plugins boom') } },
      pluginMarket: {
        listIndexes: () => [{ url: 'https://market.example/index.json' }],
        search: async () => { throw new Error('market boom') },
      },
    }
    const result = await service(failing).discover(
      { text: '订舱和报关' },
      new AbortController().signal,
    )
    expect(result.sources.every(note => note.status === 'error' || note.status === 'skipped'))
      .toBe(true)
    expect(result.candidates.map(candidate => candidate.source)).toEqual(['model', 'human'])
  })

  it('skips the market when disabled', async () => {
    const disabled = new DiscoveryService({
      services: () => baseServices(),
      marketEnabled: false,
      timeoutMs: 5_000,
      marketTimeoutMs: 2_000,
    })
    const result = await disabled.discover(
      { text: '货代报价' },
      new AbortController().signal,
    )
    const market = result.sources.find(note => note.source === 'market')
    expect(market).toMatchObject({ status: 'skipped' })
    expect(result.candidates.some(candidate => candidate.source === 'market')).toBe(false)
  })
})

describe('buildRequirementText', () => {
  function node(id: string, title: string, requirement: string): StepNode {
    return {
      id,
      kind: 'agent',
      title,
      description: '',
      requirement,
      bindingId: null,
      config: {},
      presets: {},
      position: { x: 0, y: 0 },
    }
  }

  function process(): ProcessRecord {
    return {
      id: 'p1',
      name: '中韩海运',
      description: '上海到釜山的整柜出口',
      status: 'draft',
      pinned: false,
      pinnedAt: null,
      version: 1,
      publishedVersion: null,
      published: null,
      lane: { origin: '上海', destination: '釜山', commodity: '家具' },
      nodes: [node('n1', '询价', '找三家货代报价'), node('n2', '订舱', '拿到订舱确认')],
      edges: [],
      presets: { quote: false, contact: false, timeline: false, document: false },
      bindings: {},
      revision: 1,
      createdAt: '2026-12-06T00:00:00.000Z',
      updatedAt: '2026-12-06T00:00:00.000Z',
    }
  }

  it('includes process, lane, and the selected step', () => {
    const text = buildRequirementText(process(), 'n2', '尽快完成')
    expect(text).toContain('上海 → 釜山')
    expect(text).toContain('订舱')
    expect(text).not.toContain('找三家货代报价')
  })

  it('caps the prompt at 8000 characters', () => {
    const text = buildRequirementText(undefined, undefined, 'x'.repeat(20_000))
    expect(text.length).toBeLessThanOrEqual(8_000)
  })
})
