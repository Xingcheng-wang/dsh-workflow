import { dirname, isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dshPath } from '@deepseek-ai/dsh-home-paths'
import Schema from '@deepseek-ai/schemastery'

export interface TradeFlowConfig {
  dshHome?: string
  storeFile?: string
  mapFile?: string
  maxBodyBytes: number
  heartbeatMs: number
  simulationStepMs: number
  agentTimeoutMs?: number
  maxFileBytes: number
  llm?: {
    provider?: string
    model?: string
  }
  skillCwd?: string
  discoveryTimeoutMs?: number
  marketEnabled?: boolean
  marketTimeoutMs?: number
}

export const Config: Schema<TradeFlowConfig> = Schema.object({
  dshHome: Schema.string(),
  storeFile: Schema.string(),
  mapFile: Schema.string(),
  maxBodyBytes: Schema.natural()
    .min(64 * 1024)
    .max(4 * 1024 * 1024)
    .default(1024 * 1024),
  heartbeatMs: Schema.natural().min(5_000).max(60_000).default(15_000),
  simulationStepMs: Schema.natural().min(0).max(5_000).default(600),
  agentTimeoutMs: Schema.natural().min(10_000).max(1_800_000).default(300_000),
  maxFileBytes: Schema.natural()
    .min(1024)
    .max(20 * 1024 * 1024)
    .default(5 * 1024 * 1024),
  llm: Schema.object({
    provider: Schema.string(),
    model: Schema.string(),
  }),
  skillCwd: Schema.string(),
  discoveryTimeoutMs: Schema.natural().min(1_000).max(120_000).default(25_000),
  marketEnabled: Schema.boolean().default(true),
  marketTimeoutMs: Schema.natural().min(500).max(30_000).default(6_000),
})

export function resolveStoreFile(
  config: Pick<TradeFlowConfig, 'dshHome' | 'storeFile'>,
): string {
  if (config.storeFile !== undefined) {
    if (!isAbsolute(config.storeFile)) {
      throw new Error('dsh-trade-flow: config.storeFile must be an absolute path')
    }
    return config.storeFile
  }
  if (config.dshHome !== undefined && config.dshHome.trim() === '') {
    throw new Error('dsh-trade-flow: config.dshHome must not be empty')
  }
  return dshPath(
    { category: 'data', dshHome: config.dshHome },
    'trade-flow',
    'workbench.json',
  )
}

export function resolveRunDir(
  config: Pick<TradeFlowConfig, 'dshHome' | 'storeFile'>,
): string {
  return join(dirname(resolveStoreFile(config)), 'runs')
}

export function resolveFileDir(
  config: Pick<TradeFlowConfig, 'dshHome' | 'storeFile'>,
): string {
  return join(dirname(resolveStoreFile(config)), 'files')
}

export function resolveStudioDir(
  config: Pick<TradeFlowConfig, 'dshHome' | 'storeFile'>,
): string {
  return join(dirname(resolveStoreFile(config)), 'studio')
}

export function resolveMapFile(
  config: Pick<TradeFlowConfig, 'mapFile'>,
): string {
  if (config.mapFile !== undefined) {
    if (!isAbsolute(config.mapFile)) {
      throw new Error('dsh-trade-flow: config.mapFile must be an absolute path')
    }
    return config.mapFile
  }
  return fileURLToPath(new URL('../../assets/east-asia.pmtiles', import.meta.url))
}
