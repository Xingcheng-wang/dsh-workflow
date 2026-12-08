/** A rejected run operation, mapped to an HTTP error by the API layer. */
export class RunServiceError extends Error {
    code;
    details;
    constructor(code, message, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = 'RunServiceError';
    }
}
