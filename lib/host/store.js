import { randomUUID } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { withFileLock, writeFileAtomic } from '@deepseek-ai/dsh-atomic-write';
import { normalizeBinding, normalizeBindings } from '../shared/discovery.js';
import { compareProcesses } from '../shared/order.js';
import { emptyPresetMap, normalizePresetMap, PRESET_IDS, } from '../shared/presets.js';
import { MAX_LIBRARY_BYTES, defaultLane, validateGraph, validateLane, } from '../shared/process.js';
/** A rejected store operation, catchable by the API layer. */
export class StoreError extends Error {
    code;
    current;
    details;
    constructor(code, message, current, details) {
        super(message);
        this.code = code;
        this.current = current;
        this.details = details;
        this.name = 'StoreError';
    }
}
const STORE_FORMAT_VERSION = 2;
const MAX_NAME = 200;
const MAX_DESCRIPTION = 2000;
const LOCK_WAIT_MS = 5_000;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const SNAPSHOT_KEYS = [
    'version', 'publishedAt', 'name', 'description', 'lane', 'nodes', 'edges', 'bindings',
];
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function invalidFile(message) {
    return new StoreError('invalid-file', message);
}
function isStatus(value) {
    return value === 'draft' || value === 'published' || value === 'archived';
}
function assertRecordV1(value) {
    if (!isRecord(value))
        throw invalidFile('process must be an object');
    const { id, name, description, status, revision, createdAt, updatedAt } = value;
    if (typeof id !== 'string' || !ID_PATTERN.test(id))
        throw invalidFile('invalid process id');
    if (typeof name !== 'string' || name.trim().length < 1 || name.trim().length > MAX_NAME) {
        throw invalidFile('invalid process name');
    }
    if (typeof description !== 'string' || description.length > MAX_DESCRIPTION) {
        throw invalidFile('invalid process description');
    }
    if (!isStatus(status))
        throw invalidFile('invalid process status');
    if (typeof revision !== 'number' || !Number.isInteger(revision) || revision < 1) {
        throw invalidFile('invalid revision');
    }
    if (typeof createdAt !== 'string'
        || Number.isNaN(Date.parse(createdAt))
        || typeof updatedAt !== 'string'
        || Number.isNaN(Date.parse(updatedAt))) {
        throw invalidFile('invalid process timestamps');
    }
}
function upgradeV1(value) {
    return {
        ...value,
        status: value.status === 'published' ? 'draft' : value.status,
        pinned: false,
        pinnedAt: null,
        version: 1,
        publishedVersion: null,
        published: null,
        lane: defaultLane(),
        nodes: [],
        edges: [],
        presets: emptyPresetMap(),
        bindings: {},
    };
}
/** Intermediate v2 builds lacked pinnedAt, process presets, and/or bindings. */
function normalizeV2Record(value) {
    if (!isRecord(value))
        return value;
    return {
        ...value,
        ...(value.pinnedAt === undefined
            ? {
                pinnedAt: value.pinned === true
                    ? (typeof value.updatedAt === 'string' ? value.updatedAt : null)
                    : null,
            }
            : {}),
        ...(value.presets === undefined ? { presets: emptyPresetMap() } : {}),
        ...(value.bindings === undefined ? { bindings: {} } : {}),
        ...(isRecord(value.published) && value.published.bindings === undefined
            ? { published: { ...value.published, bindings: {} } }
            : {}),
    };
}
function assertSnapshot(value, publishedVersion) {
    if (!isRecord(value))
        throw invalidFile('published snapshot must be an object');
    const allowed = new Set(SNAPSHOT_KEYS);
    for (const key of Object.keys(value)) {
        if (!allowed.has(key))
            throw invalidFile(`unknown snapshot field: ${key}`);
    }
    if (!Number.isInteger(value.version) || value.version !== publishedVersion) {
        throw invalidFile('published snapshot version mismatch');
    }
    if (typeof value.publishedAt !== 'string' || Number.isNaN(Date.parse(value.publishedAt))) {
        throw invalidFile('invalid published timestamp');
    }
    if (typeof value.name !== 'string'
        || value.name.trim().length < 1
        || value.name.trim().length > MAX_NAME) {
        throw invalidFile('invalid published name');
    }
    if (typeof value.description !== 'string' || value.description.length > MAX_DESCRIPTION) {
        throw invalidFile('invalid published description');
    }
    const lane = validateLane(value.lane);
    if (!lane.ok)
        throw invalidFile(lane.errors.join('; '));
    const graph = validateGraph(value.nodes, value.edges, { requireNodes: true });
    if (!graph.ok)
        throw invalidFile(graph.errors.join('; '));
    const bindings = normalizeBindings(value.bindings);
    if (!bindings.ok)
        throw invalidFile(bindings.errors.join('; '));
    const stepIds = new Set(value.nodes.map(node => node.id));
    for (const stepId of Object.keys(bindings.value)) {
        if (!stepIds.has(stepId))
            throw invalidFile(`binding references unknown step: ${stepId}`);
    }
}
function assertRecord(value) {
    if (!isRecord(value))
        throw invalidFile('process must be an object');
    const { id, name, description, status, revision, createdAt, updatedAt, pinned, pinnedAt, version, publishedVersion, published, lane, nodes, edges, presets, bindings, } = value;
    if (typeof id !== 'string' || !ID_PATTERN.test(id))
        throw invalidFile('invalid process id');
    if (typeof name !== 'string' || name.trim().length < 1 || name.trim().length > MAX_NAME) {
        throw invalidFile('invalid process name');
    }
    if (typeof description !== 'string' || description.length > MAX_DESCRIPTION) {
        throw invalidFile('invalid process description');
    }
    if (!isStatus(status))
        throw invalidFile('invalid process status');
    if (typeof revision !== 'number' || !Number.isInteger(revision) || revision < 1) {
        throw invalidFile('invalid revision');
    }
    if (typeof createdAt !== 'string'
        || Number.isNaN(Date.parse(createdAt))
        || typeof updatedAt !== 'string'
        || Number.isNaN(Date.parse(updatedAt))) {
        throw invalidFile('invalid process timestamps');
    }
    if (typeof pinned !== 'boolean')
        throw invalidFile('invalid pinned flag');
    if (pinned) {
        if (typeof pinnedAt !== 'string' || Number.isNaN(Date.parse(pinnedAt))) {
            throw invalidFile('invalid pinned timestamp');
        }
    }
    else if (pinnedAt !== null) {
        throw invalidFile('unpinned process has a pinned timestamp');
    }
    if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
        throw invalidFile('invalid process version');
    }
    if (publishedVersion !== null
        && (typeof publishedVersion !== 'number'
            || !Number.isInteger(publishedVersion)
            || publishedVersion < 1)) {
        throw invalidFile('invalid published version');
    }
    if (publishedVersion !== null && publishedVersion > version) {
        throw invalidFile('published version is newer than process version');
    }
    const laneResult = validateLane(lane);
    if (!laneResult.ok)
        throw invalidFile(laneResult.errors.join('; '));
    const graphResult = validateGraph(nodes, edges);
    if (!graphResult.ok)
        throw invalidFile(graphResult.errors.join('; '));
    const presetsResult = normalizePresetMap(presets);
    if (!presetsResult.ok)
        throw invalidFile(presetsResult.errors.join('; '));
    const bindingsResult = normalizeBindings(bindings);
    if (!bindingsResult.ok)
        throw invalidFile(bindingsResult.errors.join('; '));
    const stepIds = new Set((graphResult.ok ? graphResult.value.nodes : []).map(node => node.id));
    for (const stepId of Object.keys(bindingsResult.value)) {
        if (!stepIds.has(stepId))
            throw invalidFile(`binding references unknown step: ${stepId}`);
    }
    if (published === null) {
        if (publishedVersion !== null)
            throw invalidFile('published version without snapshot');
    }
    else {
        if (publishedVersion === null)
            throw invalidFile('snapshot without published version');
        assertSnapshot(published, publishedVersion);
    }
    if (status === 'published') {
        if (published === null || publishedVersion !== version) {
            throw invalidFile('published process must snapshot its current version');
        }
    }
    if (status === 'draft' && publishedVersion !== null && version <= publishedVersion) {
        throw invalidFile('draft must be newer than its published version');
    }
}
function parseStoreFile(text) {
    let value;
    try {
        value = JSON.parse(text);
    }
    catch {
        throw invalidFile('store file is not valid JSON');
    }
    if (!isRecord(value) || (value.formatVersion !== 1 && value.formatVersion !== 2)) {
        throw invalidFile('unsupported store format');
    }
    if (!Array.isArray(value.processes))
        throw invalidFile('processes must be an array');
    const seen = new Set();
    const records = [];
    if (value.formatVersion === 1) {
        for (const item of value.processes) {
            assertRecordV1(item);
            if (seen.has(item.id))
                throw invalidFile(`duplicate process id: ${item.id}`);
            seen.add(item.id);
            const upgraded = upgradeV1(item);
            assertRecord(upgraded);
            records.push(upgraded);
        }
        return { records, sourceVersion: 1 };
    }
    for (const item of value.processes) {
        const normalized = normalizeV2Record(item);
        assertRecord(normalized);
        if (seen.has(normalized.id))
            throw invalidFile(`duplicate process id: ${normalized.id}`);
        seen.add(normalized.id);
        records.push(normalized);
    }
    return { records, sourceVersion: 2 };
}
function normalizeName(value) {
    if (typeof value !== 'string')
        throw new StoreError('invalid-input', 'name must be a string');
    const name = value.trim();
    if (name.length < 1 || name.length > MAX_NAME) {
        throw new StoreError('invalid-input', `name must be 1-${MAX_NAME} characters`);
    }
    return name;
}
function normalizeDescription(value) {
    if (value === undefined)
        return '';
    if (typeof value !== 'string') {
        throw new StoreError('invalid-input', 'description must be a string');
    }
    if (value.length > MAX_DESCRIPTION) {
        throw new StoreError('invalid-input', `description must be at most ${MAX_DESCRIPTION} characters`);
    }
    return value;
}
function normalizeRevision(value) {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
        throw new StoreError('invalid-input', 'invalid revision');
    }
    return value;
}
/** Keep the original v1 bytes before the first v2 write; never overwrite a backup. */
async function backupV1(file, rawText) {
    const backup = `${file}.v1.bak`;
    try {
        await readFile(backup);
        return;
    }
    catch (error) {
        if (error.code !== 'ENOENT')
            throw error;
    }
    await writeFileAtomic(backup, rawText, { mode: 0o600, dirMode: 0o700 });
}
export class ProcessStore {
    file;
    clock;
    idFactory;
    maxStoreBytes;
    records = [];
    loaded = false;
    readyPromise;
    queue = Promise.resolve();
    listeners = new Set();
    seq = 0;
    constructor(options) {
        this.file = options.file;
        this.clock = options.now ?? (() => new Date());
        this.idFactory = options.idFactory ?? (() => randomUUID());
        this.maxStoreBytes = options.maxStoreBytes ?? MAX_LIBRARY_BYTES;
    }
    /** Load the file once; a failed load is retried by the next call. */
    ready() {
        if (this.loaded)
            return Promise.resolve();
        if (this.readyPromise !== undefined)
            return this.readyPromise;
        this.readyPromise = this.readFromDisk().then(loaded => {
            if (this.loaded)
                return;
            this.records = loaded.records;
            this.loaded = true;
        }, error => {
            this.readyPromise = undefined;
            throw error;
        });
        return this.readyPromise;
    }
    list() {
        return [...this.records].sort(compareProcesses);
    }
    get(id) {
        return this.records.find(process => process.id === id);
    }
    async create(input) {
        const name = normalizeName(input.name);
        const description = normalizeDescription(input.description);
        const id = this.idFactory();
        if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
            throw new StoreError('invalid-input', 'invalid process id');
        }
        const now = this.clock().toISOString();
        const record = {
            id,
            name,
            description,
            status: 'draft',
            pinned: false,
            pinnedAt: null,
            version: 1,
            publishedVersion: null,
            published: null,
            lane: defaultLane(),
            nodes: [],
            edges: [],
            presets: emptyPresetMap(),
            bindings: {},
            revision: 1,
            createdAt: now,
            updatedAt: now,
        };
        return this.mutate(records => {
            if (records.some(process => process.id === id)) {
                throw new StoreError('invalid-input', `duplicate process id: ${id}`);
            }
            return {
                next: [...records, record],
                result: record,
                event: { type: 'created', process: record },
            };
        });
    }
    async update(id, input) {
        const revision = normalizeRevision(input.revision);
        return this.mutate(records => {
            const index = records.findIndex(process => process.id === id);
            if (index < 0)
                throw new StoreError('not-found', `no process ${id}`);
            const current = records[index];
            if (current.status !== 'draft') {
                throw new StoreError('process-locked', '已发布或已归档的流程为只读，请先继续编辑', current);
            }
            if (current.revision !== revision) {
                throw new StoreError('revision-conflict', `revision ${revision} is stale`, current);
            }
            const hasField = input.name !== undefined
                || input.description !== undefined
                || input.lane !== undefined
                || input.nodes !== undefined
                || input.edges !== undefined;
            if (!hasField)
                throw new StoreError('invalid-input', 'no updatable fields');
            let lane = current.lane;
            if (input.lane !== undefined) {
                const laneResult = validateLane(input.lane);
                if (!laneResult.ok) {
                    throw new StoreError('invalid-input', laneResult.errors.join('; '), undefined, laneResult.errors);
                }
                lane = laneResult.value;
            }
            let nodes = current.nodes;
            let edges = current.edges;
            if (input.nodes !== undefined || input.edges !== undefined) {
                if (input.nodes === undefined || input.edges === undefined) {
                    throw new StoreError('invalid-input', 'nodes and edges must be updated together');
                }
                const graph = validateGraph(input.nodes, input.edges);
                if (!graph.ok) {
                    throw new StoreError('invalid-graph', graph.errors.join('；'), undefined, graph.errors);
                }
                nodes = graph.value.nodes;
                edges = graph.value.edges;
            }
            const stepIds = new Set(nodes.map(node => node.id));
            const bindings = Object.fromEntries(Object.entries(current.bindings).filter(([stepId]) => stepIds.has(stepId)));
            const next = {
                ...current,
                name: input.name === undefined ? current.name : normalizeName(input.name),
                description: input.description === undefined
                    ? current.description
                    : normalizeDescription(input.description),
                lane,
                nodes,
                edges,
                bindings,
                revision: current.revision + 1,
                updatedAt: this.clock().toISOString(),
            };
            const nextRecords = [...records];
            nextRecords[index] = next;
            return { next: nextRecords, result: next, event: { type: 'updated', process: next } };
        });
    }
    async publish(id, revisionValue) {
        const revision = normalizeRevision(revisionValue);
        return this.mutate(records => {
            const index = records.findIndex(process => process.id === id);
            if (index < 0)
                throw new StoreError('not-found', `no process ${id}`);
            const current = records[index];
            if (current.status !== 'draft') {
                throw new StoreError('invalid-state', '只有草稿可以发布', current);
            }
            if (current.revision !== revision) {
                throw new StoreError('revision-conflict', `revision ${revision} is stale`, current);
            }
            if (current.publishedVersion !== null && current.version <= current.publishedVersion) {
                throw new StoreError('invalid-state', '当前版本没有新的内容可以发布', current);
            }
            const graph = validateGraph(current.nodes, current.edges, { requireNodes: true });
            if (!graph.ok) {
                throw new StoreError('invalid-graph', graph.errors.join('；'), current, graph.errors);
            }
            const now = this.clock().toISOString();
            const snapshot = {
                version: current.version,
                publishedAt: now,
                name: current.name,
                description: current.description,
                lane: structuredClone(current.lane),
                nodes: structuredClone(current.nodes),
                edges: structuredClone(current.edges),
                bindings: structuredClone(current.bindings),
            };
            const next = {
                ...current,
                status: 'published',
                publishedVersion: current.version,
                published: snapshot,
                revision: current.revision + 1,
                updatedAt: now,
            };
            const nextRecords = [...records];
            nextRecords[index] = next;
            return { next: nextRecords, result: next, event: { type: 'updated', process: next } };
        });
    }
    async edit(id, revisionValue) {
        const revision = normalizeRevision(revisionValue);
        return this.mutate(records => {
            const index = records.findIndex(process => process.id === id);
            if (index < 0)
                throw new StoreError('not-found', `no process ${id}`);
            const current = records[index];
            if (current.status !== 'published') {
                throw new StoreError('invalid-state', '只有已发布流程可以继续编辑', current);
            }
            if (current.revision !== revision) {
                throw new StoreError('revision-conflict', `revision ${revision} is stale`, current);
            }
            const next = {
                ...current,
                status: 'draft',
                version: current.version + 1,
                revision: current.revision + 1,
                updatedAt: this.clock().toISOString(),
            };
            const nextRecords = [...records];
            nextRecords[index] = next;
            return { next: nextRecords, result: next, event: { type: 'updated', process: next } };
        });
    }
    async pin(id, pinned) {
        if (typeof pinned !== 'boolean') {
            throw new StoreError('invalid-input', 'pinned must be a boolean');
        }
        return this.mutate(records => {
            const index = records.findIndex(process => process.id === id);
            if (index < 0)
                throw new StoreError('not-found', `no process ${id}`);
            const current = records[index];
            if (current.pinned === pinned) {
                return { next: records, result: current, noWrite: true };
            }
            const next = {
                ...current,
                pinned,
                pinnedAt: pinned ? this.clock().toISOString() : null,
            };
            const nextRecords = [...records];
            nextRecords[index] = next;
            return { next: nextRecords, result: next, event: { type: 'updated', process: next } };
        });
    }
    async setPresets(id, value) {
        const normalized = normalizePresetMap(value);
        if (!normalized.ok) {
            throw new StoreError('invalid-input', normalized.errors.join('；'), undefined, normalized.errors);
        }
        return this.mutate(records => {
            const index = records.findIndex(process => process.id === id);
            if (index < 0)
                throw new StoreError('not-found', `no process ${id}`);
            const current = records[index];
            if (PRESET_IDS.every(presetId => current.presets[presetId] === normalized.value[presetId])) {
                return { next: records, result: current, noWrite: true };
            }
            const next = { ...current, presets: normalized.value };
            const nextRecords = [...records];
            nextRecords[index] = next;
            return { next: nextRecords, result: next, event: { type: 'updated', process: next } };
        });
    }
    async setBinding(id, stepIdValue, value) {
        if (typeof stepIdValue !== 'string' || stepIdValue.length < 1 || stepIdValue.length > 128) {
            throw new StoreError('invalid-input', 'invalid step id');
        }
        return this.mutate(records => {
            const index = records.findIndex(process => process.id === id);
            if (index < 0)
                throw new StoreError('not-found', `no process ${id}`);
            const current = records[index];
            if (!current.nodes.some(node => node.id === stepIdValue)) {
                throw new StoreError('invalid-input', 'step not found in process');
            }
            if (value === null) {
                if (current.bindings[stepIdValue] === undefined) {
                    return { next: records, result: current, noWrite: true };
                }
                const bindings = { ...current.bindings };
                delete bindings[stepIdValue];
                const next = { ...current, bindings };
                const nextRecords = [...records];
                nextRecords[index] = next;
                return { next: nextRecords, result: next, event: { type: 'updated', process: next } };
            }
            const normalized = normalizeBinding(value);
            if (!normalized.ok) {
                throw new StoreError('invalid-input', normalized.errors.join('；'), undefined, normalized.errors);
            }
            if (normalized.value.stepId !== stepIdValue) {
                throw new StoreError('invalid-input', 'binding stepId does not match the requested step');
            }
            const next = {
                ...current,
                bindings: { ...current.bindings, [stepIdValue]: normalized.value },
            };
            const nextRecords = [...records];
            nextRecords[index] = next;
            return { next: nextRecords, result: next, event: { type: 'updated', process: next } };
        });
    }
    async import(content) {
        const name = normalizeName(content.name);
        const description = normalizeDescription(content.description);
        const lane = validateLane(content.lane);
        if (!lane.ok) {
            throw new StoreError('invalid-input', lane.errors.join('; '), undefined, lane.errors);
        }
        const graph = validateGraph(content.nodes, content.edges);
        if (!graph.ok) {
            throw new StoreError('invalid-graph', graph.errors.join('；'), undefined, graph.errors);
        }
        const presets = normalizePresetMap(content.presets);
        if (!presets.ok) {
            throw new StoreError('invalid-input', presets.errors.join('；'), undefined, presets.errors);
        }
        const bindings = normalizeBindings(content.bindings);
        if (!bindings.ok) {
            throw new StoreError('invalid-input', bindings.errors.join('；'), undefined, bindings.errors);
        }
        const stepIds = new Set(graph.value.nodes.map(node => node.id));
        for (const stepId of Object.keys(bindings.value)) {
            if (!stepIds.has(stepId)) {
                throw new StoreError('invalid-input', `binding references unknown step: ${stepId}`);
            }
        }
        const id = this.idFactory();
        if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
            throw new StoreError('invalid-input', 'invalid process id');
        }
        const now = this.clock().toISOString();
        const record = {
            id,
            name,
            description,
            status: 'draft',
            pinned: false,
            pinnedAt: null,
            version: 1,
            publishedVersion: null,
            published: null,
            lane: lane.value,
            nodes: graph.value.nodes,
            edges: graph.value.edges,
            presets: presets.value,
            bindings: bindings.value,
            revision: 1,
            createdAt: now,
            updatedAt: now,
        };
        return this.mutate(records => {
            if (records.some(process => process.id === id)) {
                throw new StoreError('invalid-input', `duplicate process id: ${id}`);
            }
            return {
                next: [...records, record],
                result: record,
                event: { type: 'created', process: record },
            };
        });
    }
    async delete(id) {
        await this.mutate(records => {
            const next = records.filter(process => process.id !== id);
            if (next.length === records.length)
                throw new StoreError('not-found', `no process ${id}`);
            return { next, result: undefined, event: { type: 'deleted', id } };
        });
    }
    subscribe(listener) {
        this.listeners.add(listener);
        return () => { this.listeners.delete(listener); };
    }
    snapshot() {
        return { seq: this.seq, processes: this.list() };
    }
    async readFromDisk() {
        try {
            const rawText = await readFile(this.file, 'utf8');
            return { ...parseStoreFile(rawText), rawText };
        }
        catch (error) {
            if (error.code === 'ENOENT') {
                return { records: [], sourceVersion: 2, rawText: '' };
            }
            throw error;
        }
    }
    mutate(change) {
        const run = this.queue.then(async () => {
            await mkdir(dirname(this.file), { recursive: true, mode: 0o700 });
            return withFileLock(this.file, async () => {
                const loaded = await this.readFromDisk();
                const { next, result, event, noWrite } = change(loaded.records);
                if (noWrite === true) {
                    this.records = loaded.records;
                    this.loaded = true;
                    this.readyPromise = Promise.resolve();
                    return result;
                }
                if (loaded.sourceVersion === 1) {
                    await backupV1(this.file, loaded.rawText);
                }
                const file = {
                    formatVersion: STORE_FORMAT_VERSION,
                    updatedAt: this.clock().toISOString(),
                    processes: next,
                };
                const text = `${JSON.stringify(file, undefined, 2)}\n`;
                const nextBytes = Buffer.byteLength(text);
                const currentBytes = Buffer.byteLength(loaded.rawText);
                if (nextBytes > this.maxStoreBytes && nextBytes >= currentBytes) {
                    throw new StoreError('store-full', '流程库已达到大小上限');
                }
                await writeFileAtomic(this.file, text, {
                    mode: 0o600,
                    dirMode: 0o700,
                });
                this.records = next;
                this.loaded = true;
                this.readyPromise = Promise.resolve();
                if (event !== undefined)
                    this.emit(event);
                return result;
            }, { waitMs: LOCK_WAIT_MS });
        });
        this.queue = run.then(() => undefined, () => undefined);
        return run;
    }
    emit(event) {
        const seq = ++this.seq;
        for (const listener of [...this.listeners]) {
            try {
                const payload = event.type === 'deleted'
                    ? { seq, type: 'deleted', id: event.id }
                    : { seq, type: event.type, process: event.process };
                listener(payload);
            }
            catch {
                // One failing SSE subscriber must not block the store or other subscribers.
            }
        }
    }
}
