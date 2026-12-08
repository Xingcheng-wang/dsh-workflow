import { join } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-host-webserver'
import { API_PREFIX, MAP_ASSET_PATH, STUDIO_API_PREFIX } from './shared/routes.js'
import { createApiHandler } from './host/api.js'
import { Config } from './host/config.js'
import type { TradeFlowConfig } from './host/config.js'
import {
  resolveFileDir,
  resolveMapFile,
  resolveRunDir,
  resolveStoreFile,
  resolveStudioDir,
} from './host/config.js'
import { createStudioApi } from './host/studio/api.js'
import { StudioAccountStore } from './host/studio/accounts.js'
import { createStudioAgentRunner, type StudioAgentServices } from './host/studio/agent-runner.js'
import { StudioDataStore } from './host/studio/data.js'
import { StudioEngine } from './host/studio/engine.js'
import { loadStudioModelCatalog } from './host/studio/models.js'
import { StudioStore } from './host/studio/store.js'
import { DiscoveryService } from './host/discovery/service.js'
import {
  service,
  type DefaultModelLike,
  type LlmServiceLike,
  type PluginManagerLike,
  type PluginMarketLike,
  type SkillServiceLike,
  type ToolServiceLike,
} from './host/discovery/services.js'
import { FileStore } from './host/files/store.js'
import { createMapHandler } from './host/map.js'
import { TrackingService, UnconfiguredTrackingProvider } from './host/tracking/service.js'
import { RunService } from './host/runs/service.js'
import { RunStore } from './host/runs/store.js'
import { ProcessStore } from './host/store.js'

export { Config }
export const name = 'dsh-trade-flow'
export const inject = ['webServer']

export function apply(ctx: Context, config: TradeFlowConfig): void {
  const webServer = ctx.get('webServer')
  if (webServer === undefined) {
    throw new Error('dsh-trade-flow: requires the webServer service')
  }

  const logger = ctx.logger('trade-flow')
  const store = new ProcessStore({ file: resolveStoreFile(config) })
  const runStore = new RunStore({
    dir: resolveRunDir(config),
    log: error => logger.warn(error),
  })
  const runs = new RunService({
    processes: store,
    runs: runStore,
    stepDelayMs: config.simulationStepMs,
    log: error => logger.warn(error),
  })
  const files = new FileStore({
    dir: resolveFileDir(config),
    maxBytes: config.maxFileBytes,
    log: error => logger.warn(error),
  })
  const discovery = new DiscoveryService({
    services: () => ({
      llm: service<LlmServiceLike>(ctx, 'llm'),
      defaultModel: service<DefaultModelLike>(ctx, 'agentDefaultModel'),
      tools: service<ToolServiceLike>(ctx, 'tools'),
      skills: service<SkillServiceLike>(ctx, 'skills'),
      pluginManager: service<PluginManagerLike>(ctx, 'pluginManager'),
      pluginMarket: service<PluginMarketLike>(ctx, 'pluginMarket'),
    }),
    ...(config.llm?.provider === undefined ? {} : { llmProvider: config.llm.provider }),
    ...(config.llm?.model === undefined ? {} : { llmModel: config.llm.model }),
    ...(config.skillCwd === undefined ? {} : { skillCwd: config.skillCwd }),
    marketEnabled: config.marketEnabled ?? true,
    timeoutMs: config.discoveryTimeoutMs ?? 25_000,
    marketTimeoutMs: config.marketTimeoutMs ?? 6_000,
  })
  const mapAsset = createMapHandler({
    file: resolveMapFile(config),
    log: error => logger.warn(error),
  })
  const tracking = new TrackingService(new UnconfiguredTrackingProvider())
  const api = createApiHandler({
    store,
    runs,
    files,
    discovery,
    tracking,
    maxBodyBytes: config.maxBodyBytes,
    maxFileBodyBytes: Math.ceil(config.maxFileBytes * 4 / 3) + 64 * 1024,
    heartbeatMs: config.heartbeatMs,
    log: error => logger.warn(error),
  })
  const studioData = new StudioDataStore({
    dir: join(resolveStudioDir(config), 'data'),
    log: error => logger.warn(error),
  })
  const studioStore = new StudioStore({
    dir: resolveStudioDir(config),
    log: error => logger.warn(error),
  })
  const studioAccounts = new StudioAccountStore({
    dir: resolveStudioDir(config),
    log: error => logger.warn(error),
  })
  const studioModelProvider = config.llm?.provider?.trim()
  const studioModelId = config.llm?.model?.trim()
  const configuredStudioModel = studioModelProvider !== undefined && studioModelProvider !== ''
    && studioModelId !== undefined && studioModelId !== ''
    ? { currentSelection: () => ({ provider: studioModelProvider, model: studioModelId }) }
    : undefined
  const studioAgentRunner = createStudioAgentRunner({
    services: (): StudioAgentServices => ({
      agents: service<NonNullable<StudioAgentServices['agents']>>(ctx, 'agents'),
      defaultModel: configuredStudioModel ?? service<NonNullable<StudioAgentServices['defaultModel']>>(ctx, 'agentDefaultModel'),
      llm: service<NonNullable<StudioAgentServices['llm']>>(ctx, 'llm'),
      subagents: service<NonNullable<StudioAgentServices['subagents']>>(ctx, 'subagents'),
      loader: service<NonNullable<StudioAgentServices['loader']>>(ctx, 'loader'),
      sessions: service<NonNullable<StudioAgentServices['sessions']>>(ctx, 'sessions'),
    }),
    cwd: process.cwd(),
    defaultTimeoutMs: config.agentTimeoutMs ?? 300_000,
    log: error => logger.warn(error),
  })
  const studioEngine = new StudioEngine({
    store: studioStore,
    data: studioData,
    agentDelayMs: config.simulationStepMs,
    agentRunner: studioAgentRunner,
    agentTimeoutMs: config.agentTimeoutMs ?? 300_000,
    log: error => logger.warn(error),
  })
  const studioApi = createStudioApi({
    store: studioStore,
    engine: studioEngine,
    data: studioData,
    accounts: studioAccounts,
    maxBodyBytes: config.maxBodyBytes,
    models: () => loadStudioModelCatalog({
      llm: service<NonNullable<StudioAgentServices['llm']>>(ctx, 'llm'),
      defaultModel: configuredStudioModel
        ?? service<NonNullable<StudioAgentServices['defaultModel']>>(ctx, 'agentDefaultModel'),
      presets: service<{
        readonly defaultId?: string
        list(): Promise<ReadonlyArray<{
          readonly id: string
          readonly name?: string
          readonly description?: string
          readonly broken?: string
        }>>
      }>(ctx, 'agentPresets'),
    }),
    log: error => logger.warn(error),
  })

  ctx.effect(() => {
    void Promise.all([store.ready(), runs.ready(), files.ready()])
      .catch(error => logger.warn(error))
    const disposeRoute = webServer.register({
      kind: 'prefix',
      path: API_PREFIX,
      auth: 'required',
      handler: (req, res, peer) => api.handler(req, res, peer),
    })
    const disposeMap = webServer.register({
      kind: 'exact',
      path: MAP_ASSET_PATH,
      auth: 'required',
      handler: (req, res, peer) => mapAsset.handler(req, res, peer),
    })
    return async () => {
      try {
        disposeMap()
        disposeRoute()
      } finally {
        await api.dispose()
        await runs.dispose()
      }
    }
  }, 'dsh-trade-flow: /trade-flow/api')

  ctx.effect(() => {
    void (async () => {
      await Promise.all([studioData.ready(), studioStore.ready()])
      const accountsReady = await studioAccounts.ready()
        .then(() => true)
        .catch(error => {
          logger.warn(error)
          return false
        })
      if (accountsReady) {
        const workflows = studioStore.listWorkflows()
        await studioAccounts.migrateLegacyTools([
          ...workflows.flatMap(workflow => workflow.tools),
          ...workflows.flatMap(workflow => workflow.nodes.flatMap(node =>
            node.tool === undefined ? [] : [node.tool])),
        ]).catch(error => logger.warn(error))
      }
      await studioEngine.start()
    })().catch(error => logger.warn(error))
    const disposeStudio = webServer.register({
      kind: 'prefix',
      path: STUDIO_API_PREFIX,
      auth: 'required',
      handler: (req, res, peer) => studioApi.handler(req, res, peer),
    })
    return async () => {
      try {
        disposeStudio()
      } finally {
        studioEngine.stop()
        await studioApi.dispose()
      }
    }
  }, 'dsh-trade-flow: /trade-flow-studio/api')
}
