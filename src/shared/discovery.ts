import type {
  CapabilityBinding,
  CapabilityCandidate,
  CapabilitySource,
  ProcessRecord,
} from './types.js'

export const CAPABILITY_SOURCES: readonly CapabilitySource[] = [
  'tool',
  'skill',
  'plugin',
  'market',
  'model',
  'human',
]

export const CAPABILITY_SOURCE_META: Readonly<Record<CapabilitySource, {
  readonly label: string
  readonly plural: string
  readonly order: number
}>> = {
  tool: { label: '工具', plural: '工具', order: 0 },
  skill: { label: '技能', plural: '技能', order: 1 },
  plugin: { label: '插件', plural: '插件', order: 2 },
  market: { label: '市场', plural: '市场', order: 3 },
  model: { label: '模型', plural: '模型', order: 4 },
  human: { label: '人工', plural: '人工', order: 5 },
}

/** One capability as collected from a DSH service, before ranking. */
export interface CapabilityDescriptor {
  readonly id: string
  readonly source: CapabilitySource
  readonly name: string
  readonly description: string
  readonly tags: readonly string[]
  readonly resolved: boolean
  readonly installTarget?: string
  readonly note?: string
}

export interface KeywordResult {
  readonly intent: string
  readonly keywords: readonly string[]
}

const STOPWORDS = new Set([
  '的', '了', '和', '与', '及', '或', '在', '把', '被', '对', '从', '到',
  '请', '帮', '我', '我们', '你', '一个', '这个', '那个', '需要', '可以',
  '如何', '怎么', '进行', '实现', '完成', '处理', '使用', '通过', '然后',
  '以及', '还有', '一下', '一些', '相关', 'the', 'and', 'for', 'with',
  'from', 'that', 'this', 'into', 'using', 'use', 'a', 'an', 'to',
])

const SYNONYMS: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['货代', ['货代', 'forwarder', 'freight', 'logistics']],
  ['船司', ['船司', 'carrier', 'shipping line']],
  ['报价', ['报价', '询价', 'quote', 'quotation', 'price']],
  ['海运', ['海运', '海运费', 'ocean', 'freight', 'shipping']],
  ['空运', ['空运', 'air freight', 'airfreight']],
  ['订舱', ['订舱', 'booking', 'space booking']],
  ['报关', ['报关', 'customs', 'declaration']],
  ['清关', ['清关', 'customs clearance']],
  ['单证', ['单证', 'document', 'documents']],
  ['发票', ['发票', 'invoice']],
  ['装箱单', ['装箱单', 'packing list']],
  ['提单', ['提单', 'bill of lading', 'b/l']],
  ['船期', ['船期', 'schedule', 'vessel schedule']],
  ['航线', ['航线', 'route', 'shipping route']],
  ['港口', ['港口', 'port']],
  ['上海', ['上海', 'shanghai']],
  ['釜山', ['釜山', 'busan', 'pusan']],
  ['宁波', ['宁波', 'ningbo']],
  ['青岛', ['青岛', 'qingdao']],
  ['仁川', ['仁川', 'incheon']],
  ['汇率', ['汇率', 'exchange rate', 'fx']],
  ['翻译', ['翻译', 'translate', 'translation']],
  ['邮件', ['邮件', 'email', 'mail']],
  ['日历', ['日历', 'calendar']],
  ['提醒', ['提醒', 'reminder', 'remind']],
  ['地图', ['地图', 'map', 'geo']],
  ['表格', ['表格', 'spreadsheet', 'excel', 'sheet']],
  ['文档', ['文档', 'document', 'pdf', 'word']],
  ['搜索', ['搜索', 'search', 'query']],
  ['抓取', ['抓取', 'scrape', 'crawl', 'fetch']],
  ['客户', ['客户', 'customer', 'client']],
  ['联系人', ['联系人', 'contact']],
  ['合同', ['合同', 'contract']],
  ['付款', ['付款', 'payment', 'pay']],
  ['物流', ['物流', 'logistics', 'tracking']],
  ['追踪', ['追踪', 'track', 'tracking']],
]

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s_\-./:：、，,;；()（）[\]{}]+/g, ' ')
    .trim()
}

function compact(text: string): string {
  return normalize(text).replace(/ /g, '')
}

function clip(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`
}

/** Deterministic Chinese/English keyword extraction with no network dependency. */
export function extractKeywords(text: string, limit = 14): KeywordResult {
  const normalized = normalize(text)
  const seen = new Set<string>()
  const keywords: string[] = []
  const add = (value: string): void => {
    const key = value.trim()
    if (key.length < 2 || key.length > 40) return
    const folded = key.toLowerCase()
    if (seen.has(folded) || STOPWORDS.has(folded)) return
    seen.add(folded)
    keywords.push(key)
  }

  const matched = SYNONYMS
    .filter(([needle]) => normalized.includes(needle))
    .sort((a, b) => normalized.indexOf(a[0]) - normalized.indexOf(b[0]))
  for (const [needle] of matched) add(needle)
  for (const [, aliases] of matched) {
    for (const alias of aliases) add(alias)
  }

  let segments: string[] = []
  try {
    const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' })
    segments = [...segmenter.segment(text)]
      .filter(part => part.isWordLike)
      .map(part => part.segment)
  } catch {
    segments = text.split(/[\s，。！？、；：,.!?;:()（）[\]{}"“”'']+/)
  }
  for (const segment of segments) {
    add(segment)
    if (keywords.length >= limit * 2) break
  }

  const intent = clip(text.trim().replace(/\s+/g, ' '), 120) || '未命名需求'
  return { intent, keywords: keywords.slice(0, limit) }
}

/** Rank local descriptors with exact-name > name > tag > description scoring. */
export function rankCandidates(
  descriptors: readonly CapabilityDescriptor[],
  keywords: readonly string[],
  limit = 20,
): CapabilityCandidate[] {
  const expanded = new Set<string>()
  for (const keyword of keywords) {
    const trimmed = keyword.trim()
    if (trimmed.length < 2) continue
    expanded.add(trimmed)
    const folded = normalize(trimmed)
    for (const [needle, aliases] of SYNONYMS) {
      const matched = aliases.some(alias => normalize(alias) === folded)
        || folded.includes(normalize(needle))
      if (!matched) continue
      expanded.add(needle)
      for (const alias of aliases) expanded.add(alias)
    }
  }
  const effective = [...expanded].filter(keyword => keyword.length >= 2)
  const scored = descriptors.map(descriptor => {
    const name = compact(descriptor.name)
    const id = compact(descriptor.id.replace(/^[^:]+:/, ''))
    const tags = descriptor.tags.map(tag => compact(tag)).join(' ')
    const description = compact(descriptor.description)
    let score = 0
    const reasons: string[] = []
    for (const keyword of effective) {
      const key = compact(keyword)
      if (key.length < 2) continue
      const bonus = Math.min(keyword.length, 8)
      if (name === key || id === key) {
        score += 120 + bonus
        reasons.push(`名称与关键词「${keyword}」完全匹配`)
      } else if (name.includes(key) || id.includes(key)) {
        score += 70 + bonus
        reasons.push(`名称包含「${keyword}」`)
      } else if (tags.includes(key)) {
        score += 42 + bonus
        reasons.push(`标签包含「${keyword}」`)
      } else if (description.includes(key)) {
        score += 22 + bonus
        reasons.push(`描述提到「${keyword}」`)
      }
    }
    const fallback = score === 0
    if (fallback) score = 8 - CAPABILITY_SOURCE_META[descriptor.source].order
    return {
      id: descriptor.id,
      source: descriptor.source,
      name: descriptor.name,
      description: descriptor.description,
      tags: descriptor.tags,
      resolved: descriptor.resolved,
      ...(descriptor.installTarget === undefined ? {} : { installTarget: descriptor.installTarget }),
      score,
      reason: fallback
        ? (descriptor.note ?? '尚未匹配关键词，可以手动绑定')
        : (descriptor.note === undefined
            ? reasons.slice(0, 2).join('；')
            : `${reasons.slice(0, 1).join('')}；${descriptor.note}`),
    } satisfies CapabilityCandidate
  })
  const sorted = scored.sort((a, b) =>
    b.score - a.score
    || CAPABILITY_SOURCE_META[a.source].order - CAPABILITY_SOURCE_META[b.source].order
    || a.name.localeCompare(b.name, 'zh-CN'))
  const matched = sorted.filter(candidate => candidate.score >= 20)
  const unmatched = sorted.filter(candidate => candidate.score < 20).slice(0, 6)
  return [...matched, ...unmatched].slice(0, limit)
}

/** Final fallback when no installed capability fits. */
export function directModelCandidate(): CapabilityCandidate {
  return {
    id: 'model:direct',
    source: 'model',
    name: '直接由大模型实现',
    description: '没有合适的已安装能力时，由 Agent 按步骤需求直接完成。',
    reason: '兜底方案：不依赖外部工具',
    score: 0,
    resolved: true,
    tags: ['agent', 'llm'],
  }
}

/** Last-resort option: a person does the work offline. */
export function humanCandidate(): CapabilityCandidate {
  return {
    id: 'human:manual',
    source: 'human',
    name: '人工处理',
    description: '由操作者线下完成，并在运行中提交结果。',
    reason: '兜底方案：人工确认',
    score: 0,
    resolved: true,
    tags: ['manual'],
  }
}

const BINDING_KEYS = new Set([
  'stepId', 'source', 'capabilityId', 'name', 'reason', 'resolved',
  'installTarget', 'boundAt',
])

export function isCapabilitySource(value: unknown): value is CapabilitySource {
  return typeof value === 'string'
    && (CAPABILITY_SOURCES as readonly string[]).includes(value)
}

/** Validate one binding from the wire or disk. */
export function normalizeBinding(value: unknown): {
  ok: true
  value: CapabilityBinding
} | {
  ok: false
  errors: string[]
} {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ok: false, errors: ['binding must be an object'] }
  }
  const record = value as Record<string, unknown>
  const errors: string[] = []
  for (const key of Object.keys(record)) {
    if (!BINDING_KEYS.has(key)) errors.push(`unknown binding field: ${key}`)
  }
  if (typeof record.stepId !== 'string' || record.stepId.length < 1 || record.stepId.length > 128) {
    errors.push('invalid binding stepId')
  }
  if (!isCapabilitySource(record.source)) errors.push('invalid binding source')
  if (typeof record.capabilityId !== 'string'
    || record.capabilityId.length < 1
    || record.capabilityId.length > 300) {
    errors.push('invalid binding capabilityId')
  }
  if (typeof record.name !== 'string' || record.name.length < 1 || record.name.length > 200) {
    errors.push('invalid binding name')
  }
  if (typeof record.reason !== 'string' || record.reason.length > 500) {
    errors.push('invalid binding reason')
  }
  if (typeof record.resolved !== 'boolean') errors.push('invalid binding resolved flag')
  if (record.installTarget !== undefined
    && (typeof record.installTarget !== 'string' || record.installTarget.length > 300)) {
    errors.push('invalid binding installTarget')
  }
  if (typeof record.boundAt !== 'string' || Number.isNaN(Date.parse(record.boundAt))) {
    errors.push('invalid binding timestamp')
  }
  if (errors.length > 0) return { ok: false, errors }
  return {
    ok: true,
    value: {
      stepId: record.stepId as string,
      source: record.source as CapabilitySource,
      capabilityId: record.capabilityId as string,
      name: record.name as string,
      reason: record.reason as string,
      resolved: record.resolved as boolean,
      ...(record.installTarget === undefined
        ? {}
        : { installTarget: record.installTarget as string }),
      boundAt: record.boundAt as string,
    },
  }
}

/** Validate a step-id-keyed binding map. */
export function normalizeBindings(value: unknown): {
  ok: true
  value: Readonly<Record<string, CapabilityBinding>>
} | {
  ok: false
  errors: string[]
} {
  if (value === undefined) return { ok: true, value: {} }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ok: false, errors: ['bindings must be an object'] }
  }
  const out: Record<string, CapabilityBinding> = {}
  const errors: string[] = []
  for (const [stepId, candidate] of Object.entries(value)) {
    const normalized = normalizeBinding(candidate)
    if (!normalized.ok) {
      errors.push(...normalized.errors.map(error => `${stepId}: ${error}`))
      continue
    }
    if (normalized.value.stepId !== stepId) {
      errors.push(`${stepId}: binding stepId does not match its key`)
      continue
    }
    out[stepId] = normalized.value
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: out }
}

export function bindingFromCandidate(
  candidate: CapabilityCandidate,
  stepId: string,
  boundAt: string,
): CapabilityBinding {
  return {
    stepId,
    source: candidate.source,
    capabilityId: candidate.id,
    name: candidate.name,
    reason: candidate.reason,
    resolved: candidate.resolved,
    ...(candidate.installTarget === undefined
      ? {}
      : { installTarget: candidate.installTarget }),
    boundAt,
  }
}

/** Human-readable publish warnings for bindings that do not resolve yet. */
export function unresolvedBindingWarnings(process: ProcessRecord): string[] {
  const titles = new Map(process.nodes.map(node => [node.id, node.title.trim() || node.id]))
  return Object.values(process.bindings)
    .filter(binding => !binding.resolved)
    .map(binding => {
      const title = titles.get(binding.stepId) ?? binding.stepId
      const target = binding.installTarget === undefined
        ? ''
        : `（安装目标：${binding.installTarget}）`
      return `步骤「${title}」绑定的${CAPABILITY_SOURCE_META[binding.source].label}「${binding.name}」尚未解析${target}`
    })
}
