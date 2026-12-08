import type { CapabilityDescriptor } from '../../shared/discovery.js'
import type { DiscoverySourceNote } from '../../shared/types.js'
import {
  clip,
  errorMessage,
  localizedText,
  withDeadline,
  type DiscoveryServices,
  type MarketEntryLike,
} from './services.js'

export interface CollectedSources {
  readonly descriptors: readonly CapabilityDescriptor[]
  readonly notes: readonly DiscoverySourceNote[]
}

interface SourceOptions {
  readonly skillCwd?: string
  readonly timeoutMs: number
  readonly signal: AbortSignal
}

function note(
  source: DiscoverySourceNote['source'],
  status: DiscoverySourceNote['status'],
  count: number,
  message?: string,
): DiscoverySourceNote {
  return {
    source,
    status,
    count,
    ...(message === undefined ? {} : { message }),
  }
}

function toolDescriptors(tools: ReadonlyArray<{ name: string; description: string }>): CapabilityDescriptor[] {
  return tools
    .filter(tool => typeof tool.name === 'string' && tool.name.trim() !== '')
    .map(tool => ({
      id: `tool:${clip(tool.name, 200)}`,
      source: 'tool',
      name: clip(tool.name, 200),
      description: clip(typeof tool.description === 'string' ? tool.description : '', 400),
      tags: [],
      resolved: true,
    }))
}

function skillDescriptors(skills: ReadonlyArray<{
  name: string
  description: string
  whenToUse?: string
  source?: string
  provider?: string
}>): CapabilityDescriptor[] {
  return skills
    .filter(skill => typeof skill.name === 'string' && skill.name.trim() !== '')
    .map(skill => ({
      id: `skill:${clip(skill.name, 200)}`,
      source: 'skill',
      name: clip(skill.name, 200),
      description: clip(typeof skill.description === 'string' ? skill.description : '', 400),
      tags: [skill.whenToUse, skill.provider, skill.source]
        .filter((tag): tag is string => typeof tag === 'string' && tag.trim() !== '')
        .map(tag => clip(tag, 200)),
      resolved: true,
    }))
}

function pluginDescriptors(bundles: ReadonlyArray<{
  name: string
  description?: string
  meta?: { title?: unknown; description?: unknown }
  enabled?: boolean
  installed?: boolean
  rows?: ReadonlyArray<{ rowId?: string; meta?: { title?: unknown } }>
}>): CapabilityDescriptor[] {
  return bundles
    .filter(bundle => typeof bundle.name === 'string'
      && bundle.name.trim() !== ''
      && bundle.installed === true)
    .map(bundle => {
      const installed = bundle.installed === true
      const enabled = bundle.enabled === true
      const title = localizedText(bundle.meta?.title, clip(bundle.name, 200))
      const description = localizedText(
        bundle.meta?.description,
        clip(typeof bundle.description === 'string' ? bundle.description : '', 400),
      )
      const tags = [
        bundle.name,
        ...(bundle.rows ?? []).flatMap(row => [
          row.rowId,
          localizedText(row.meta?.title),
        ]),
      ].filter((tag): tag is string => typeof tag === 'string' && tag.trim() !== '')
      return {
        id: `plugin:${clip(bundle.name, 200)}`,
        source: 'plugin' as const,
        name: title,
        description,
        tags: tags.map(tag => clip(tag, 200)),
        resolved: installed && enabled,
        ...(installed && !enabled ? { note: '已安装但未启用' } : {}),
        ...(!installed ? { note: '未安装' } : {}),
      }
    })
}

function marketDescriptors(entries: ReadonlyArray<MarketEntryLike>): CapabilityDescriptor[] {
  const seen = new Set<string>()
  const output: CapabilityDescriptor[] = []
  for (const entry of entries) {
    if (typeof entry.name !== 'string' || entry.name.trim() === '' || seen.has(entry.name)) {
      continue
    }
    if (entry.installation?.status !== 'not-installed') continue
    seen.add(entry.name)
    const title = localizedText(entry.title, clip(entry.name, 200))
    const description = localizedText(entry.description)
    const tags = [
      ...(entry.metadata?.keywords ?? []),
      entry.metadata?.category,
    ].filter((tag): tag is string => typeof tag === 'string' && tag.trim() !== '')
    output.push({
      id: `market:${clip(entry.name, 200)}`,
      source: 'market',
      name: title,
      description: description === '' ? '来自已配置的插件市场索引。' : description,
      tags: tags.map(tag => clip(tag, 200)),
      resolved: false,
      installTarget: clip(entry.name, 300),
      note: '未安装，需在插件页手动安装',
    })
  }
  return output
}

export async function collectBaseSources(
  services: Pick<DiscoveryServices, 'tools' | 'skills' | 'pluginManager'>,
  options: SourceOptions,
): Promise<CollectedSources> {
  const descriptors: CapabilityDescriptor[] = []
  const notes: DiscoverySourceNote[] = []

  if (services.tools === undefined) {
    notes.push(note('tool', 'skipped', 0, '工具服务不可用'))
  } else {
    try {
      const tools = await withDeadline(
        Promise.resolve().then(() => services.tools!.getAll()),
        options.signal,
        options.timeoutMs,
      )
      descriptors.push(...toolDescriptors(tools))
      const ptcOnly = tools.length === 1 && tools[0]?.name === 'run_code'
      notes.push(note(
        'tool',
        'ok',
        tools.length,
        ptcOnly ? '当前工具根仅暴露 run_code（PTC 根限制），其他工具可能不可见' : undefined,
      ))
    } catch (error) {
      notes.push(note('tool', 'error', 0, clip(errorMessage(error), 200)))
    }
  }

  if (services.skills === undefined) {
    notes.push(note('skill', 'skipped', 0, '技能服务不可用'))
  } else {
    try {
      const skills = await withDeadline(
        Promise.resolve().then(() => services.skills!.list({
          ...(options.skillCwd === undefined ? {} : { cwd: options.skillCwd }),
          signal: options.signal,
        })),
        options.signal,
        options.timeoutMs,
      )
      descriptors.push(...skillDescriptors(skills))
      notes.push(note('skill', 'ok', skills.length))
    } catch (error) {
      notes.push(note('skill', 'error', 0, clip(errorMessage(error), 200)))
    }
  }

  if (services.pluginManager === undefined) {
    notes.push(note('plugin', 'skipped', 0, '插件管理器不可用'))
  } else {
    try {
      const bundles = await withDeadline(
        Promise.resolve().then(() => services.pluginManager!.listBundles()),
        options.signal,
        options.timeoutMs,
      )
      const plugins = pluginDescriptors(bundles)
      descriptors.push(...plugins)
      notes.push(note('plugin', 'ok', plugins.length))
    } catch (error) {
      notes.push(note('plugin', 'error', 0, clip(errorMessage(error), 200)))
    }
  }

  return { descriptors, notes }
}

export async function collectMarketSources(
  market: DiscoveryServices['pluginMarket'],
  keywords: readonly string[],
  options: {
    readonly enabled: boolean
    readonly timeoutMs: number
    readonly signal: AbortSignal
  },
): Promise<CollectedSources> {
  if (!options.enabled) {
    return { descriptors: [], notes: [note('market', 'skipped', 0, '插件市场查询已关闭')] }
  }
  if (keywords.length === 0) {
    return { descriptors: [], notes: [note('market', 'skipped', 0, '没有可用于市场检索的关键词')] }
  }
  if (market === undefined) {
    return { descriptors: [], notes: [note('market', 'skipped', 0, '插件市场服务不可用')] }
  }

  let indexes: ReadonlyArray<{ url: string; error?: string }>
  try {
    indexes = market.listIndexes()
  } catch (error) {
    return { descriptors: [], notes: [note('market', 'error', 0, clip(errorMessage(error), 200))] }
  }
  const usable = indexes.filter(index => index.error === undefined)
  if (usable.length === 0) {
    return {
      descriptors: [],
      notes: [note(
        'market',
        'skipped',
        0,
        indexes.length === 0 ? '未配置插件市场索引' : '插件市场索引当前不可用',
      )],
    }
  }

  const text = keywords.slice(0, 4).join(' ')
  const failures: string[] = []
  const pages = await Promise.all(usable.map(async index => {
    try {
      const result = await withDeadline(
        market.search(index.url, {
          text,
          sort: { kind: 'relevance' },
          offset: 0,
          limit: 6,
        }),
        options.signal,
        options.timeoutMs,
      )
      return Array.isArray(result.entries) ? result.entries : []
    } catch (error) {
      failures.push(clip(errorMessage(error), 160))
      return []
    }
  }))
  const descriptors = marketDescriptors(pages.flat())
  const status = failures.length === usable.length ? 'error' : 'ok'
  return {
    descriptors,
    notes: [note(
      'market',
      status,
      descriptors.length,
      failures.length === 0
        ? undefined
        : `${failures.length} 个市场索引读取失败`,
    )],
  }
}
