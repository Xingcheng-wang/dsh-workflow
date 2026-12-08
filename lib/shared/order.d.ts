import type { ProcessRecord } from './types.js';
/** One ordering for Host lists and client reconciliation. */
export declare function compareProcesses(left: ProcessRecord, right: ProcessRecord): number;
