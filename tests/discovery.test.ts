import { describe, expect, it } from 'vitest'
import {
  bindingFromCandidate,
  directModelCandidate,
  extractKeywords,
  humanCandidate,
  normalizeBinding,
  normalizeBindings,
  rankCandidates,
  unresolvedBindingWarnings,
  type CapabilityDescriptor,
} from '../src/shared/discovery.js'
import type { ProcessRecord, StepNode } from '../src/shared/types.js'

describe('extractKeywords', () => {
  it('extracts trade terms and English aliases from a Chinese requirement', () => {
    const result = extractKeywords('帮我查询上海到釜山的海运费，比较三家货代的报价和船期')
    expect(result.keywords).toContain('海运')
    expect(result.keywords).toContain('货代')
    expect(result.keywords).toContain('报价')
    expect(result.keywords).toContain('船期')
    expect(result.keywords.some(keyword => /shanghai|busan/i.test(keyword))).toBe(true)
    expect(result.keywords.length).toBeLessThanOrEqual(14)
    expect(result.intent).toContain('上海')
  })

  it('drops stopwords and keeps Latin words', () => {
    const result = extractKeywords('please search the invoice parser and the packing list')
    expect(result.keywords).toContain('search')
    expect(result.keywords).toContain('invoice')
    expect(result.keywords).toContain('parser')
    expect(result.keywords).not.toContain('the')
  })

  it('returns a stable intent for empty text', () => {
    expect(extractKeywords('   ').intent).toBe('未命名需求')
  })
})

function descriptor(
  partial: Partial<CapabilityDescriptor> & Pick<CapabilityDescriptor, 'id' | 'name'>,
): CapabilityDescriptor {
  return {
    source: 'tool',
    description: '',
    tags: [],
    resolved: true,
    ...partial,
  }
}

describe('rankCandidates', () => {
  it('ranks exact names above names, tags, and descriptions', () => {
    const ranked = rankCandidates([
      descriptor({ id: 'tool:helper', name: '报价辅助', description: '生成报价单' }),
      descriptor({ id: 'tool:quote', name: 'quote', description: 'unrelated helper' }),
      descriptor({
        id: 'skill:freight', name: 'Freight desk', description: 'compare forwarders', tags: ['quote'],
      }),
    ], ['quote'])
    expect(ranked[0]?.name).toBe('quote')
    expect(ranked[0]?.reason).toContain('完全匹配')
    expect(ranked[1]?.name).toBe('报价辅助')
    expect(ranked[2]?.name).toBe('Freight desk')
  })

  it('keeps unmatched installed capabilities as manual options', () => {
    const ranked = rankCandidates([
      descriptor({ id: 'tool:calendar', name: 'calendar', description: 'schedule events' }),
      descriptor({ id: 'tool:chart', name: 'chart', description: 'draw charts' }),
    ], ['invoice'])
    expect(ranked).toHaveLength(2)
    expect(ranked[0]?.reason).toContain('尚未匹配关键词')
    expect(ranked[0]?.score).toBeGreaterThanOrEqual(ranked[1]?.score ?? 0)
  })

  it('caps the candidate list', () => {
    const many = Array.from({ length: 30 }, (_, index) =>
      descriptor({ id: `tool:t${index}`, name: `tool ${index}` }))
    expect(rankCandidates(many, ['tool'], 7)).toHaveLength(7)
  })
})

describe('bindings', () => {
  it('validates a candidate-derived binding', () => {
    const binding = bindingFromCandidate(directModelCandidate(), 'n1', '2026-12-06T00:00:00.000Z')
    expect(normalizeBinding(binding)).toEqual({ ok: true, value: binding })
  })

  it('rejects unknown fields and bad sources', () => {
    const result = normalizeBinding({
      stepId: 'n1',
      source: 'cloud',
      capabilityId: 'x',
      name: 'x',
      reason: '',
      resolved: true,
      boundAt: '2026-12-06T00:00:00.000Z',
      extra: true,
    })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors).toContain('invalid binding source')
      expect(result.errors).toContain('unknown binding field: extra')
    }
  })

  it('rejects a map whose key and stepId disagree', () => {
    const result = normalizeBindings({
      n1: {
        stepId: 'n2',
        source: 'human',
        capabilityId: 'human:manual',
        name: '人工处理',
        reason: '',
        resolved: true,
        boundAt: '2026-12-06T00:00:00.000Z',
      },
    })
    expect(result.ok).toBe(false)
  })

  it('warns about unresolved bindings with the step title', () => {
    const node: StepNode = {
      id: 'n1',
      kind: 'auto',
      title: '订舱',
      description: '',
      requirement: '',
      bindingId: null,
      config: {},
      presets: {},
      position: { x: 0, y: 0 },
    }
    const process: ProcessRecord = {
      id: 'p1',
      name: '测试',
      description: '',
      status: 'draft',
      pinned: false,
      pinnedAt: null,
      version: 1,
      publishedVersion: null,
      published: null,
      lane: { origin: '上海', destination: '釜山', commodity: '家具' },
      nodes: [node],
      edges: [],
      presets: { quote: false, contact: false, timeline: false, document: false },
      bindings: {
        n1: {
          stepId: 'n1',
          source: 'market',
          capabilityId: 'market:dsh-booking',
          name: 'dsh-booking',
          reason: '匹配',
          resolved: false,
          installTarget: 'dsh-booking',
          boundAt: '2026-12-06T00:00:00.000Z',
        },
      },
      revision: 1,
      createdAt: '2026-12-06T00:00:00.000Z',
      updatedAt: '2026-12-06T00:00:00.000Z',
    }
    const warnings = unresolvedBindingWarnings(process)
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).toContain('订舱')
    expect(warnings[0]).toContain('dsh-booking')
    expect(humanCandidate().source).toBe('human')
  })
})
