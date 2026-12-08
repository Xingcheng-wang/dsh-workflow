export type RunServiceErrorCode = 'not-found' | 'invalid-input' | 'invalid-graph' | 'invalid-state' | 'not-published' | 'active-run' | 'preset-disabled' | 'run-full' | 'invalid-file' | 'unavailable';
/** A rejected run operation, mapped to an HTTP error by the API layer. */
export declare class RunServiceError extends Error {
    readonly code: RunServiceErrorCode;
    readonly details?: readonly string[] | undefined;
    constructor(code: RunServiceErrorCode, message: string, details?: readonly string[] | undefined);
}
