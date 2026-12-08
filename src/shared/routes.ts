/** Absolute pathname owned by the Host webserver route. */
export const API_PREFIX = '/trade-flow/api'
/** Document-relative base used by browser fetch (no leading slash). */
export const API_BASE = API_PREFIX.slice(1)

/** Exact Host route serving the offline PMTiles archive. */
export const MAP_ASSET_PATH = '/trade-flow/assets/map.pmtiles'
/** Document-relative map URL used by MapLibre's pmtiles:// protocol. */
export const MAP_ASSET_URL = MAP_ASSET_PATH.slice(1)

export const HEALTH_ROUTE = `${API_BASE}/health`
export const PROCESSES_ROUTE = `${API_BASE}/processes`
export const EVENTS_ROUTE = `${API_BASE}/events`
export const IMPORT_ROUTE = `${API_BASE}/import`
export const DISCOVER_ROUTE = `${API_BASE}/discover`
export const processRoute = (id: string): string =>
  `${PROCESSES_ROUTE}/${encodeURIComponent(id)}`
export const processRunsRoute = (processId: string): string =>
  `${processRoute(processId)}/runs`
export const processPresetsRoute = (processId: string): string =>
  `${processRoute(processId)}/presets`
export const processBindingsRoute = (processId: string): string =>
  `${processRoute(processId)}/bindings`
export const FILES_ROUTE = `${API_BASE}/files`
export const fileRoute = (fileId: string): string =>
  `${FILES_ROUTE}/${encodeURIComponent(fileId)}`
export const TRACKING_STATUS_ROUTE = `${API_BASE}/tracking/status`
export const TRACKING_QUERY_ROUTE = `${API_BASE}/tracking/query`
export const STUDIO_API_PREFIX = '/trade-flow-studio/api'
export const STUDIO_API_BASE = STUDIO_API_PREFIX.slice(1)
export const STUDIO_BOOTSTRAP_ROUTE = `${STUDIO_API_BASE}/bootstrap`
export const STUDIO_MODELS_ROUTE = `${STUDIO_API_BASE}/models`
export const STUDIO_WORKFLOWS_ROUTE = `${STUDIO_API_BASE}/workflows`
export const STUDIO_RUNS_ROUTE = `${STUDIO_API_BASE}/runs`
export const STUDIO_TASKS_ROUTE = `${STUDIO_API_BASE}/tasks`
export const STUDIO_EVENTS_ROUTE = `${STUDIO_API_BASE}/events`
export const STUDIO_FILES_ROUTE = `${STUDIO_API_BASE}/files`
export const STUDIO_ACCOUNT_ROUTE = `${STUDIO_API_BASE}/account`
export const STUDIO_ACCOUNT_LOGIN_ROUTE = `${STUDIO_ACCOUNT_ROUTE}/login`
export const STUDIO_ACCOUNT_REGISTER_ROUTE = `${STUDIO_ACCOUNT_ROUTE}/register`
export const STUDIO_ACCOUNT_LOGOUT_ROUTE = `${STUDIO_ACCOUNT_ROUTE}/logout`
export const STUDIO_ACCOUNT_PASSWORD_ROUTE = `${STUDIO_ACCOUNT_ROUTE}/password`
export const STUDIO_ACCOUNT_DELETE_ROUTE = `${STUDIO_ACCOUNT_ROUTE}/delete`
export const STUDIO_ACCOUNT_TOOLS_ROUTE = `${STUDIO_ACCOUNT_ROUTE}/tools`
export const studioAccountToolRoute = (id: string): string =>
  `${STUDIO_ACCOUNT_TOOLS_ROUTE}/${encodeURIComponent(id)}`
export const STUDIO_DATASETS_ROUTE = `${STUDIO_API_BASE}/datasets`
export const studioDatasetRoute = (id: string): string =>
  `${STUDIO_DATASETS_ROUTE}/${encodeURIComponent(id)}`
export const studioDatasetRowsRoute = (id: string): string =>
  `${studioDatasetRoute(id)}/rows`
export const studioArtifactRoute = (runId: string, name: string): string =>
  `${STUDIO_API_BASE}/artifacts/${encodeURIComponent(runId)}/${encodeURIComponent(name)}`
export const studioWorkflowRoute = (id: string): string =>
  `${STUDIO_WORKFLOWS_ROUTE}/${encodeURIComponent(id)}`
export const studioWorkflowPublishRoute = (id: string): string =>
  `${studioWorkflowRoute(id)}/publish`
export const studioWorkflowRunsRoute = (id: string): string =>
  `${studioWorkflowRoute(id)}/runs`
export const studioRunRoute = (id: string): string =>
  `${STUDIO_RUNS_ROUTE}/${encodeURIComponent(id)}`
export const studioRunCancelRoute = (id: string): string =>
  `${studioRunRoute(id)}/cancel`
export const studioTaskDecisionRoute = (runId: string, taskId: string): string =>
  `${studioRunRoute(runId)}/tasks/${encodeURIComponent(taskId)}/decide`
export const studioWaitReceiveRoute = (runId: string, nodeId: string): string =>
  `${studioRunRoute(runId)}/waits/${encodeURIComponent(nodeId)}/receive`

export const RUNS_ROUTE = `${API_BASE}/runs`
export const runRoute = (runId: string): string =>
  `${RUNS_ROUTE}/${encodeURIComponent(runId)}`
export const runEventsRoute = (runId: string): string =>
  `${runRoute(runId)}/events`
export const runActionRoute = (
  runId: string,
  action: 'pause' | 'resume' | 'cancel',
): string => `${runRoute(runId)}/${action}`
export const runStepInputRoute = (runId: string, stepId: string): string =>
  `${runRoute(runId)}/steps/${encodeURIComponent(stepId)}/input`
export const runRecordsRoute = (runId: string): string =>
  `${runRoute(runId)}/records`
