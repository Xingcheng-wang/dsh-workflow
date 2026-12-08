import type { RecordFile } from '../../shared/types.js';
export declare const MAX_FILE_BYTES: number;
export type FileErrorCode = 'invalid-file' | 'file-too-large' | 'unsupported-file-type' | 'not-found' | 'unavailable';
export declare class FileError extends Error {
    readonly code: FileErrorCode;
    constructor(code: FileErrorCode, message: string);
}
interface FileStoreOptions {
    dir: string;
    now?: () => Date;
    idFactory?: () => string;
    maxBytes?: number;
    log?: (error: unknown) => void;
}
export interface FileBytes {
    readonly file: RecordFile;
    readonly data: Buffer;
}
export declare class FileStore {
    private readonly dir;
    private readonly clock;
    private readonly idFactory;
    private readonly maxBytes;
    private readonly log?;
    constructor(options: FileStoreOptions);
    get maxFileBytes(): number;
    ready(): Promise<void>;
    write(input: {
        name: unknown;
        mime: unknown;
        data: Buffer;
    }): Promise<RecordFile>;
    read(id: string): Promise<FileBytes>;
    private metaPath;
    private binPath;
}
export {};
