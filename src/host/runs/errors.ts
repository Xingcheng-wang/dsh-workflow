export type RunServiceErrorCode =
  | 'not-found'
  | 'invalid-input'
  | 'invalid-graph'
  | 'invalid-state'
  | 'not-published'
  | 'active-run'
  | 'preset-disabled'
  | 'run-full'
  | 'invalid-file'
  | 'unavailable'

/** A rejected run operation, mapped to an HTTP error by the API layer. */
export class RunServiceError extends Error {
  constructor(
    readonly code: RunServiceErrorCode,
    message: string,
    readonly details?: readonly string[],
  ) {
    super(message)
    this.name = 'RunServiceError'
  }
}
