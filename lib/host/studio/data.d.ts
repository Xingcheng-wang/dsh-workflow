import type { ArtifactMeta, DatasetMeta, FileMeta } from '../../shared/studio-data.js';
interface StudioDataStoreOptions {
    dir: string;
    maxRows?: number;
    log?: (error: unknown) => void;
}
interface ParseOptions {
    format: 'auto' | 'csv' | 'json';
    delimiter: string;
    hasHeader: boolean;
    maxRows: number;
    fileName?: string;
}
interface ParsedTable {
    rows: Record<string, unknown>[];
    format: 'csv' | 'json';
    truncated: boolean;
}
interface CreateDatasetInput {
    name: string;
    rows: readonly Record<string, unknown>[];
    format: 'csv' | 'json';
    source: string;
    truncated: boolean;
}
export declare function parseTabularText(text: string, options: ParseOptions): ParsedTable;
export declare class StudioDataStore {
    private readonly dir;
    private readonly filesDir;
    private readonly datasetsDir;
    private readonly artifactsDir;
    private readonly maxRows;
    private readonly log?;
    private readyPromise;
    constructor(options: StudioDataStoreOptions);
    ready(): Promise<void>;
    saveFile(name: string, content: Buffer, mime: string, accountId?: string): Promise<FileMeta>;
    getFile(id: string, accountId?: string): Promise<{
        meta: FileMeta;
        content: Buffer;
    } | undefined>;
    createDataset(input: CreateDatasetInput, accountId?: string): Promise<DatasetMeta>;
    listDatasets(accountId?: string, limit?: number): Promise<DatasetMeta[]>;
    getDataset(id: string, accountId?: string): Promise<DatasetMeta | undefined>;
    readDatasetRows(id: string, accountId?: string): Promise<Record<string, unknown>[]>;
    writeArtifact(runId: string, name: string, content: string, mime: string): Promise<ArtifactMeta>;
    readArtifact(runId: string, name: string): Promise<{
        meta: ArtifactMeta;
        content: Buffer;
    } | undefined>;
    get rowLimit(): number;
}
export {};
