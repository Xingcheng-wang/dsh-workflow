import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { writeFileAtomic } from '@deepseek-ai/dsh-atomic-write';
import { STUDIO_ACCOUNT_DEMO_ID } from '../../shared/studio-account.js';
const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function safeName(value, fallback) {
    const name = value
        .trim()
        .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-')
        .replace(/\s+/g, ' ')
        .slice(0, 120);
    return name === '' || name === '.' || name === '..' ? fallback : name;
}
function safeDatasetName(value) {
    const name = safeName(value, 'dataset');
    return name.replace(/\.(csv|json|jsonl|txt)$/i, '') || 'dataset';
}
function detectFormat(text, fileName) {
    const extension = fileName?.split('.').pop()?.toLowerCase();
    if (extension === 'json' || extension === 'jsonl')
        return 'json';
    if (extension === 'csv' || extension === 'tsv')
        return 'csv';
    const trimmed = text.trimStart();
    return trimmed.startsWith('[') || trimmed.startsWith('{') ? 'json' : 'csv';
}
function parseCsv(text, delimiter, hasHeader, maxRows) {
    const rows = [];
    let field = '';
    let row = [];
    let quoted = false;
    const source = text.replace(/^﻿/, '');
    for (let index = 0; index < source.length; index += 1) {
        const character = source[index];
        if (quoted) {
            if (character === '"') {
                if (source[index + 1] === '"') {
                    field += '"';
                    index += 1;
                }
                else {
                    quoted = false;
                }
            }
            else {
                field += character;
            }
            continue;
        }
        if (character === '"') {
            quoted = true;
        }
        else if (character === delimiter) {
            row.push(field);
            field = '';
        }
        else if (character === '\n') {
            row.push(field);
            rows.push(row);
            row = [];
            field = '';
        }
        else if (character !== '\r') {
            field += character;
        }
    }
    if (field !== '' || row.length > 0) {
        row.push(field);
        rows.push(row);
    }
    while (rows.length > 0 && rows[rows.length - 1]?.every(cell => cell.trim() === ''))
        rows.pop();
    if (rows.length === 0)
        return { rows: [], format: 'csv', truncated: false };
    const headerRow = hasHeader ? rows.shift() : [];
    const width = Math.max(headerRow.length, ...rows.map(entry => entry.length));
    const keys = [];
    const seen = new Set();
    for (let index = 0; index < width; index += 1) {
        const raw = headerRow[index]?.trim() ?? '';
        const base = raw === '' ? `column_${index + 1}` : raw;
        let key = base;
        let suffix = 2;
        while (seen.has(key))
            key = `${base}_${suffix++}`;
        seen.add(key);
        keys.push(key);
    }
    const truncated = rows.length > maxRows;
    const limited = rows.slice(0, maxRows);
    return {
        format: 'csv',
        truncated,
        rows: limited.map(entry => {
            const record = {};
            keys.forEach((key, index) => {
                record[key] = entry[index] ?? '';
            });
            return record;
        }),
    };
}
function parseJson(text, maxRows) {
    const parsed = JSON.parse(text);
    const values = Array.isArray(parsed) ? parsed : [parsed];
    const rows = values.map(value => isRecord(value) ? value : { value });
    return {
        format: 'json',
        truncated: rows.length > maxRows,
        rows: rows.slice(0, maxRows),
    };
}
export function parseTabularText(text, options) {
    const format = options.format === 'auto'
        ? detectFormat(text, options.fileName)
        : options.format;
    if (format === 'json')
        return parseJson(text, options.maxRows);
    const delimiter = options.delimiter === '\\t' ? '\t' : options.delimiter || ',';
    return parseCsv(text, delimiter, options.hasHeader, options.maxRows);
}
function inferColumnType(values) {
    const present = values.filter(value => value !== undefined && value !== null && value !== '');
    if (present.length === 0)
        return 'string';
    if (present.every(value => typeof value === 'boolean'))
        return 'boolean';
    if (present.every(value => typeof value === 'number' || (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))))) {
        return 'number';
    }
    if (present.some(value => typeof value === 'object'))
        return 'json';
    return 'string';
}
function columnsFor(rows) {
    const keys = [];
    const seen = new Set();
    for (const row of rows.slice(0, 200)) {
        for (const key of Object.keys(row)) {
            if (seen.has(key))
                continue;
            seen.add(key);
            keys.push(key);
        }
    }
    return keys.map(key => ({
        key,
        label: key,
        type: inferColumnType(rows.slice(0, 100).map(row => row[key])),
    }));
}
function jsonSafe(value) {
    if (value === undefined)
        return null;
    try {
        return JSON.parse(JSON.stringify(value));
    }
    catch {
        return String(value);
    }
}
export class StudioDataStore {
    dir;
    filesDir;
    datasetsDir;
    artifactsDir;
    maxRows;
    log;
    readyPromise;
    constructor(options) {
        this.dir = options.dir;
        this.filesDir = join(options.dir, 'files');
        this.datasetsDir = join(options.dir, 'datasets');
        this.artifactsDir = join(options.dir, 'artifacts');
        this.maxRows = Math.max(1, options.maxRows ?? 100_000);
        this.log = options.log;
    }
    ready() {
        if (this.readyPromise !== undefined)
            return this.readyPromise;
        this.readyPromise = (async () => {
            await mkdir(this.dir, { recursive: true, mode: 0o700 });
            await mkdir(this.filesDir, { recursive: true, mode: 0o700 });
            await mkdir(this.datasetsDir, { recursive: true, mode: 0o700 });
            await mkdir(this.artifactsDir, { recursive: true, mode: 0o700 });
        })().catch(error => {
            this.readyPromise = undefined;
            throw error;
        });
        return this.readyPromise;
    }
    async saveFile(name, content, mime, accountId = STUDIO_ACCOUNT_DEMO_ID) {
        await this.ready();
        const id = `file-${randomUUID()}`;
        const createdAt = new Date().toISOString();
        const meta = {
            id,
            accountId,
            name: safeName(name, 'upload.txt'),
            size: content.byteLength,
            mime,
            createdAt,
        };
        await writeFileAtomic(join(this.filesDir, `${id}.bin`), content, { mode: 0o600, dirMode: 0o700 });
        await writeFileAtomic(join(this.filesDir, `${id}.json`), `${JSON.stringify(meta, null, 2)}\n`, {
            mode: 0o600,
            dirMode: 0o700,
        });
        return meta;
    }
    async getFile(id, accountId) {
        if (!ID_PATTERN.test(id))
            return undefined;
        try {
            const meta = JSON.parse(await readFile(join(this.filesDir, `${id}.json`), 'utf8'));
            if (accountId !== undefined && (meta.accountId ?? STUDIO_ACCOUNT_DEMO_ID) !== accountId) {
                return undefined;
            }
            const content = await readFile(join(this.filesDir, `${id}.bin`));
            return { meta, content };
        }
        catch (error) {
            if (error.code === 'ENOENT')
                return undefined;
            throw error;
        }
    }
    async createDataset(input, accountId = STUDIO_ACCOUNT_DEMO_ID) {
        await this.ready();
        const id = `ds-${randomUUID()}`;
        const columns = columnsFor(input.rows);
        const preview = input.rows.slice(0, 20).map(row => {
            const next = {};
            for (const column of columns)
                next[column.key] = jsonSafe(row[column.key]);
            return next;
        });
        const text = input.rows.map(row => JSON.stringify(row)).join('\n');
        const content = text === '' ? '' : `${text}\n`;
        await writeFileAtomic(join(this.datasetsDir, `${id}.jsonl`), content, { mode: 0o600, dirMode: 0o700 });
        const meta = {
            id,
            accountId,
            name: safeDatasetName(input.name),
            format: input.format,
            columns,
            rowCount: input.rows.length,
            preview,
            source: input.source,
            truncated: input.truncated,
            sizeBytes: Buffer.byteLength(content),
            createdAt: new Date().toISOString(),
        };
        await writeFileAtomic(join(this.datasetsDir, `${id}.meta.json`), `${JSON.stringify(meta, null, 2)}\n`, {
            mode: 0o600,
            dirMode: 0o700,
        });
        return meta;
    }
    async listDatasets(accountId, limit = 100) {
        await this.ready();
        const entries = await readdir(this.datasetsDir, { withFileTypes: true });
        const metas = [];
        for (const entry of entries) {
            if (!entry.isFile() || !entry.name.endsWith('.meta.json'))
                continue;
            try {
                const parsed = JSON.parse(await readFile(join(this.datasetsDir, entry.name), 'utf8'));
                if (accountId !== undefined
                    && (parsed.accountId ?? STUDIO_ACCOUNT_DEMO_ID) !== accountId)
                    continue;
                metas.push(parsed);
            }
            catch (error) {
                this.log?.(error);
            }
        }
        return metas
            .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
            .slice(0, Math.max(1, Math.min(limit, 500)));
    }
    async getDataset(id, accountId) {
        if (!ID_PATTERN.test(id))
            return undefined;
        try {
            const meta = JSON.parse(await readFile(join(this.datasetsDir, `${id}.meta.json`), 'utf8'));
            if (accountId !== undefined && (meta.accountId ?? STUDIO_ACCOUNT_DEMO_ID) !== accountId) {
                return undefined;
            }
            return meta;
        }
        catch (error) {
            if (error.code === 'ENOENT')
                return undefined;
            throw error;
        }
    }
    async readDatasetRows(id, accountId) {
        if (!ID_PATTERN.test(id))
            throw new Error('dataset id is invalid');
        if (accountId !== undefined) {
            const meta = await this.getDataset(id, accountId);
            if (meta === undefined)
                throw new Error('dataset not found');
        }
        const text = await readFile(join(this.datasetsDir, `${id}.jsonl`), 'utf8');
        return text
            .split('\n')
            .filter(line => line.trim() !== '')
            .map(line => JSON.parse(line));
    }
    async writeArtifact(runId, name, content, mime) {
        if (!ID_PATTERN.test(runId))
            throw new Error('run id is invalid');
        await mkdir(join(this.artifactsDir, runId), { recursive: true, mode: 0o700 });
        const fileName = safeName(name, 'artifact.txt');
        await writeFileAtomic(join(this.artifactsDir, runId, fileName), content, {
            mode: 0o600,
            dirMode: 0o700,
        });
        return {
            name: fileName,
            runId,
            size: Buffer.byteLength(content),
            mime,
            createdAt: new Date().toISOString(),
        };
    }
    async readArtifact(runId, name) {
        if (!ID_PATTERN.test(runId))
            return undefined;
        const fileName = safeName(name, '');
        if (fileName === '')
            return undefined;
        try {
            const content = await readFile(join(this.artifactsDir, runId, fileName));
            const extension = fileName.split('.').pop()?.toLowerCase();
            return {
                meta: {
                    name: fileName,
                    runId,
                    size: content.byteLength,
                    mime: extension === 'json' ? 'application/json; charset=utf-8'
                        : extension === 'csv' ? 'text/csv; charset=utf-8'
                            : 'text/plain; charset=utf-8',
                    createdAt: new Date().toISOString(),
                },
                content,
            };
        }
        catch (error) {
            if (error.code === 'ENOENT')
                return undefined;
            throw error;
        }
    }
    get rowLimit() {
        return this.maxRows;
    }
}
