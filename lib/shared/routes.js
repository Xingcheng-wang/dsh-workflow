/** Absolute pathname owned by the Host webserver route. */
export const API_PREFIX = '/trade-flow/api';
/** Document-relative base used by browser fetch (no leading slash). */
export const API_BASE = API_PREFIX.slice(1);
/** Exact Host route serving the offline PMTiles archive. */
export const MAP_ASSET_PATH = '/trade-flow/assets/map.pmtiles';
/** Document-relative map URL used by MapLibre's pmtiles:// protocol. */
export const MAP_ASSET_URL = MAP_ASSET_PATH.slice(1);
export const HEALTH_ROUTE = `${API_BASE}/health`;
export const PROCESSES_ROUTE = `${API_BASE}/processes`;
export const EVENTS_ROUTE = `${API_BASE}/events`;
export const IMPORT_ROUTE = `${API_BASE}/import`;
export const DISCOVER_ROUTE = `${API_BASE}/discover`;
export const processRoute = (id) => `${PROCESSES_ROUTE}/${encodeURIComponent(id)}`;
export const processRunsRoute = (processId) => `${processRoute(processId)}/runs`;
export const processPresetsRoute = (processId) => `${processRoute(processId)}/presets`;
export const processBindingsRoute = (processId) => `${processRoute(processId)}/bindings`;
export const FILES_ROUTE = `${API_BASE}/files`;
export const fileRoute = (fileId) => `${FILES_ROUTE}/${encodeURIComponent(fileId)}`;
export const TRACKING_STATUS_ROUTE = `${API_BASE}/tracking/status`;
export const TRACKING_QUERY_ROUTE = `${API_BASE}/tracking/query`;
export const STUDIO_API_PREFIX = '/trade-flow-studio/api';
export const STUDIO_API_BASE = STUDIO_API_PREFIX.slice(1);
export const STUDIO_BOOTSTRAP_ROUTE = `${STUDIO_API_BASE}/bootstrap`;
export const STUDIO_WORKFLOWS_ROUTE = `${STUDIO_API_BASE}/workflows`;
export const STUDIO_RUNS_ROUTE = `${STUDIO_API_BASE}/runs`;
export const STUDIO_TASKS_ROUTE = `${STUDIO_API_BASE}/tasks`;
export const STUDIO_EVENTS_ROUTE = `${STUDIO_API_BASE}/events`;
export const STUDIO_FILES_ROUTE = `${STUDIO_API_BASE}/files`;
export const STUDIO_DATASETS_ROUTE = `${STUDIO_API_BASE}/datasets`;
export const studioDatasetRoute = (id) => `${STUDIO_DATASETS_ROUTE}/${encodeURIComponent(id)}`;
export const studioDatasetRowsRoute = (id) => `${studioDatasetRoute(id)}/rows`;
export const studioArtifactRoute = (runId, name) => `${STUDIO_API_BASE}/artifacts/${encodeURIComponent(runId)}/${encodeURIComponent(name)}`;
export const studioWorkflowRoute = (id) => `${STUDIO_WORKFLOWS_ROUTE}/${encodeURIComponent(id)}`;
export const studioWorkflowPublishRoute = (id) => `${studioWorkflowRoute(id)}/publish`;
export const studioWorkflowRunsRoute = (id) => `${studioWorkflowRoute(id)}/runs`;
export const studioRunRoute = (id) => `${STUDIO_RUNS_ROUTE}/${encodeURIComponent(id)}`;
export const studioRunCancelRoute = (id) => `${studioRunRoute(id)}/cancel`;
export const studioTaskDecisionRoute = (runId, taskId) => `${studioRunRoute(runId)}/tasks/${encodeURIComponent(taskId)}/decide`;
export const studioWaitReceiveRoute = (runId, nodeId) => `${studioRunRoute(runId)}/waits/${encodeURIComponent(nodeId)}/receive`;
export const RUNS_ROUTE = `${API_BASE}/runs`;
export const runRoute = (runId) => `${RUNS_ROUTE}/${encodeURIComponent(runId)}`;
export const runEventsRoute = (runId) => `${runRoute(runId)}/events`;
export const runActionRoute = (runId, action) => `${runRoute(runId)}/${action}`;
export const runStepInputRoute = (runId, stepId) => `${runRoute(runId)}/steps/${encodeURIComponent(stepId)}/input`;
export const runRecordsRoute = (runId) => `${runRoute(runId)}/records`;
