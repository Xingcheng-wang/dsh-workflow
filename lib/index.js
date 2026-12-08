import { join } from 'node:path';
import { API_PREFIX, MAP_ASSET_PATH, STUDIO_API_PREFIX } from './shared/routes.js';
import { createApiHandler } from './host/api.js';
import { Config } from './host/config.js';
import { resolveFileDir, resolveMapFile, resolveRunDir, resolveStoreFile, resolveStudioDir, } from './host/config.js';
import { createStudioApi } from './host/studio/api.js';
import { StudioDataStore } from './host/studio/data.js';
import { StudioEngine } from './host/studio/engine.js';
import { StudioStore } from './host/studio/store.js';
import { DiscoveryService } from './host/discovery/service.js';
import { service, } from './host/discovery/services.js';
import { FileStore } from './host/files/store.js';
import { createMapHandler } from './host/map.js';
import { TrackingService, UnconfiguredTrackingProvider } from './host/tracking/service.js';
import { RunService } from './host/runs/service.js';
import { RunStore } from './host/runs/store.js';
import { ProcessStore } from './host/store.js';
export { Config };
export const name = 'dsh-trade-flow';
export const inject = ['webServer'];
export function apply(ctx, config) {
    const webServer = ctx.get('webServer');
    if (webServer === undefined) {
        throw new Error('dsh-trade-flow: requires the webServer service');
    }
    const logger = ctx.logger('trade-flow');
    const store = new ProcessStore({ file: resolveStoreFile(config) });
    const runStore = new RunStore({
        dir: resolveRunDir(config),
        log: error => logger.warn(error),
    });
    const runs = new RunService({
        processes: store,
        runs: runStore,
        stepDelayMs: config.simulationStepMs,
        log: error => logger.warn(error),
    });
    const files = new FileStore({
        dir: resolveFileDir(config),
        maxBytes: config.maxFileBytes,
        log: error => logger.warn(error),
    });
    const discovery = new DiscoveryService({
        services: () => ({
            llm: service(ctx, 'llm'),
            defaultModel: service(ctx, 'agentDefaultModel'),
            tools: service(ctx, 'tools'),
            skills: service(ctx, 'skills'),
            pluginManager: service(ctx, 'pluginManager'),
            pluginMarket: service(ctx, 'pluginMarket'),
        }),
        ...(config.llm?.provider === undefined ? {} : { llmProvider: config.llm.provider }),
        ...(config.llm?.model === undefined ? {} : { llmModel: config.llm.model }),
        ...(config.skillCwd === undefined ? {} : { skillCwd: config.skillCwd }),
        marketEnabled: config.marketEnabled ?? true,
        timeoutMs: config.discoveryTimeoutMs ?? 25_000,
        marketTimeoutMs: config.marketTimeoutMs ?? 6_000,
    });
    const mapAsset = createMapHandler({
        file: resolveMapFile(config),
        log: error => logger.warn(error),
    });
    const tracking = new TrackingService(new UnconfiguredTrackingProvider());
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
    });
    const studioData = new StudioDataStore({
        dir: join(resolveStudioDir(config), 'data'),
        log: error => logger.warn(error),
    });
    const studioStore = new StudioStore({
        dir: resolveStudioDir(config),
        log: error => logger.warn(error),
    });
    const studioEngine = new StudioEngine({
        store: studioStore,
        data: studioData,
        agentDelayMs: config.simulationStepMs,
        log: error => logger.warn(error),
    });
    const studioApi = createStudioApi({
        store: studioStore,
        engine: studioEngine,
        data: studioData,
        maxBodyBytes: config.maxBodyBytes,
        log: error => logger.warn(error),
    });
    ctx.effect(() => {
        void Promise.all([store.ready(), runs.ready(), files.ready()])
            .catch(error => logger.warn(error));
        const disposeRoute = webServer.register({
            kind: 'prefix',
            path: API_PREFIX,
            auth: 'required',
            handler: (req, res, peer) => api.handler(req, res, peer),
        });
        const disposeMap = webServer.register({
            kind: 'exact',
            path: MAP_ASSET_PATH,
            auth: 'required',
            handler: (req, res, peer) => mapAsset.handler(req, res, peer),
        });
        return async () => {
            try {
                disposeMap();
                disposeRoute();
            }
            finally {
                await api.dispose();
                await runs.dispose();
            }
        };
    }, 'dsh-trade-flow: /trade-flow/api');
    ctx.effect(() => {
        void Promise.all([studioData.ready(), studioEngine.start()]).catch(error => logger.warn(error));
        const disposeStudio = webServer.register({
            kind: 'prefix',
            path: STUDIO_API_PREFIX,
            auth: 'required',
            handler: (req, res, peer) => studioApi.handler(req, res, peer),
        });
        return async () => {
            try {
                disposeStudio();
            }
            finally {
                studioEngine.stop();
                await studioApi.dispose();
            }
        };
    }, 'dsh-trade-flow: /trade-flow-studio/api');
}
