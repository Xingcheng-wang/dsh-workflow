/** Absolute pathname owned by the Host webserver route. */
export declare const API_PREFIX = "/trade-flow/api";
/** Document-relative base used by browser fetch (no leading slash). */
export declare const API_BASE: string;
/** Exact Host route serving the offline PMTiles archive. */
export declare const MAP_ASSET_PATH = "/trade-flow/assets/map.pmtiles";
/** Document-relative map URL used by MapLibre's pmtiles:// protocol. */
export declare const MAP_ASSET_URL: string;
export declare const HEALTH_ROUTE: string;
export declare const PROCESSES_ROUTE: string;
export declare const EVENTS_ROUTE: string;
export declare const IMPORT_ROUTE: string;
export declare const DISCOVER_ROUTE: string;
export declare const processRoute: (id: string) => string;
export declare const processRunsRoute: (processId: string) => string;
export declare const processPresetsRoute: (processId: string) => string;
export declare const processBindingsRoute: (processId: string) => string;
export declare const FILES_ROUTE: string;
export declare const fileRoute: (fileId: string) => string;
export declare const TRACKING_STATUS_ROUTE: string;
export declare const TRACKING_QUERY_ROUTE: string;
export declare const STUDIO_API_PREFIX = "/trade-flow-studio/api";
export declare const STUDIO_API_BASE: string;
export declare const STUDIO_BOOTSTRAP_ROUTE: string;
export declare const STUDIO_WORKFLOWS_ROUTE: string;
export declare const STUDIO_RUNS_ROUTE: string;
export declare const STUDIO_TASKS_ROUTE: string;
export declare const STUDIO_EVENTS_ROUTE: string;
export declare const STUDIO_FILES_ROUTE: string;
export declare const STUDIO_DATASETS_ROUTE: string;
export declare const studioDatasetRoute: (id: string) => string;
export declare const studioDatasetRowsRoute: (id: string) => string;
export declare const studioArtifactRoute: (runId: string, name: string) => string;
export declare const studioWorkflowRoute: (id: string) => string;
export declare const studioWorkflowPublishRoute: (id: string) => string;
export declare const studioWorkflowRunsRoute: (id: string) => string;
export declare const studioRunRoute: (id: string) => string;
export declare const studioRunCancelRoute: (id: string) => string;
export declare const studioTaskDecisionRoute: (runId: string, taskId: string) => string;
export declare const studioWaitReceiveRoute: (runId: string, nodeId: string) => string;
export declare const RUNS_ROUTE: string;
export declare const runRoute: (runId: string) => string;
export declare const runEventsRoute: (runId: string) => string;
export declare const runActionRoute: (runId: string, action: "pause" | "resume" | "cancel") => string;
export declare const runStepInputRoute: (runId: string, stepId: string) => string;
export declare const runRecordsRoute: (runId: string) => string;
