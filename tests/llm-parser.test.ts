import { describe, expect, it } from 'vitest'
import {
  createLlmParser,
  extractJsonObject,
  parseRequirementPayload,
} from '../src/host/discovery/llm-parser.js'
import type {
  LlmChunkLike,
  LlmStreamOptionsLike,
  LlmServiceLike,
} from '../src/host/discovery/services.js'

const VALID = {
  intent: '比较上海到釜山的海运费',
  keywords: ['海运', 'quote'],
  constraints: { destination: '釜山' },
}

function streamOf(...chunks: LlmChunkLike[]): AsyncIterable<LlmChunkLike> {
  return {
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk
    },
  }
}

function fakeLlm(
  options: {
    providers?: Array<{ id: string; name: string }>
    models?: Array<{ id: string; name: string }>
    chunks?: LlmChunkLike[]
    calls?: LlmStreamOptionsLike[]
  } = {},
): LlmServiceLike {
  return {
    listProviders: () => options.providers ?? [{ id: 'deepseek', name: 'DeepSeek' }],
    listModels: async () => options.models ?? [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }],
    stream: (call) => {
      options.calls?.push(call)
      return streamOf(...(options.chunks ?? [
        { type: 'text-delta', index: 0, text: JSON.stringify(VALID) },
        { type: 'finish', reason: { kind: 'stop' } },
      ]))
    },
  }
}

describe('requirement payload parsing', () => {
  it('extracts a plain or fenced JSON object', () => {
    expect(extractJsonObject(`prefix {"a":1} suffix`)).toBe('{"a":1}')
    expect(extractJsonObject('```json\n{"a":1}\n```')).toBe('{"a":1}')
    expect(extractJsonObject('no json')).toBeUndefined()
  })

  it('accepts the expected shape', () => {
    expect(parseRequirementPayload(JSON.stringify(VALID))).toEqual({
      ok: true,
      value: VALID,
    })
  })

  it('rejects missing keywords and oversized fields', () => {
    expect(parseRequirementPayload('{"intent":"x","keywords":[]}').ok).toBe(false)
    expect(parseRequirementPayload(JSON.stringify({
      intent: 'x',
      keywords: ['a'.repeat(41)],
    })).ok).toBe(false)
  })

  it('treats missing or null constraints as an empty object', () => {
    expect(parseRequirementPayload(JSON.stringify({
      intent: 'x',
      keywords: ['海运费'],
      constraints: null,
    }))).toEqual({
      ok: true,
      value: { intent: 'x', keywords: ['海运费'], constraints: {} },
    })
  })

  it('coerces numeric and boolean constraints to strings', () => {
    const result = parseRequirementPayload(JSON.stringify({
      intent: 'x',
      keywords: ['海运费'],
      constraints: { carrier_quotes: 3, urgent: true },
    }))
    expect(result).toEqual({
      ok: true,
      value: {
        intent: 'x',
        keywords: ['海运费'],
        constraints: { carrier_quotes: '3', urgent: 'true' },
      },
    })
  })
})

describe('createLlmParser', () => {
  it('follows the default model and returns a parsed result', async () => {
    const calls: LlmStreamOptionsLike[] = []
    const parser = createLlmParser(
      () => ({
        llm: fakeLlm({ calls }),
        defaultModel: { currentSelection: () => ({ provider: 'deepseek', model: 'deepseek-chat' }) },
      }),
      {},
    )
    const outcome = await parser.parse({ text: '上海到釜山海运费' }, new AbortController().signal)
    expect(outcome.status).toEqual({
      status: 'ok',
      provider: 'deepseek',
      model: 'deepseek-chat',
    })
    expect(outcome.parse).toEqual(VALID)
    expect(calls[0]?.messages[0]?.content[0]?.text).toContain('上海到釜山海运费')
  })

  it('returns unavailable without a registered provider', async () => {
    const parser = createLlmParser(
      () => ({ llm: fakeLlm({ providers: [] }) }),
      {},
    )
    const outcome = await parser.parse({ text: 'x' }, new AbortController().signal)
    expect(outcome.status.status).toBe('unavailable')
    expect(outcome.parse).toBeUndefined()
  })

  it('falls back when the model returns invalid JSON', async () => {
    const parser = createLlmParser(
      () => ({ llm: fakeLlm({ chunks: [
        { type: 'text-delta', index: 0, text: 'not json' },
        { type: 'finish', reason: { kind: 'stop' } },
      ] }) }),
      {},
    )
    const outcome = await parser.parse({ text: 'x' }, new AbortController().signal)
    expect(outcome.status.status).toBe('fallback')
    expect(outcome.status.message).toContain('已回退关键词匹配')
  })

  it('sanitizes provider failures', async () => {
    const parser = createLlmParser(
      () => ({ llm: fakeLlm({ chunks: [
        { type: 'finish', reason: { kind: 'error', failure: { message: 'key sk-secret123 rejected' } } },
      ] }) }),
      {},
    )
    const outcome = await parser.parse({ text: 'x' }, new AbortController().signal)
    expect(outcome.status.status).toBe('fallback')
    expect(outcome.status.message).not.toContain('sk-secret123')
    expect(outcome.status.message).toContain('sk-***')
  })

  it('refuses an unregistered configured provider', async () => {
    const parser = createLlmParser(
      () => ({ llm: fakeLlm() }),
      { provider: 'missing', model: 'm' },
    )
    const outcome = await parser.parse({ text: 'x' }, new AbortController().signal)
    expect(outcome.status).toEqual({
      status: 'unavailable',
      message: '模型提供方「missing」未注册',
    })
  })
})
