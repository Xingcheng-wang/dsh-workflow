import { mkdir, readdir, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { withFileLock, writeFileAtomic } from '@deepseek-ai/dsh-atomic-write';
import { normalizeBindings } from '../../shared/discovery.js';
import { emptyPresetMap, effectivePresetMap, normalizePresetMap, } from '../../shared/presets.js';
import { validateGraph, validateJsonObject, validateLane } from '../../shared/process.js';
import { MAX_LOG_TEXT, MAX_RECORDS_PER_RUN, MAX_RUN_FILE_BYTES, MAX_RUNS_PER_PROCESS, MAX_STEP_INPUT_BYTES, MAX_STEP_INPUT_DEPTH, MAX_STEP_LOGS, MAX_STEP_OUTPUT_BYTES, RUN_FORMAT_VERSION, isActiveRunStatus, isRunStatus, isStepStatus, isTerminalRunStatus, makeLog, summarizeRun, } from '../../shared/run.js';
import { RunServiceError } from './errors.js';
const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const STEP_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const LOCK_WAIT_MS = 5_000;
const RUN_FILE_KEYS = ['formatVersion', 'run'];
const RUN_KEYS = [
    'id', 'processId', 'processVersion', 'mode', 'status', 'pauseRequested',
    'definition', 'steps', 'records', 'presetPlan', 'startedAt', 'endedAt',
    'error', 'revision',
];
const STEP_KEYS = [
    'stepId', 'title', 'kind', 'attempt', 'status', 'input', 'output', 'progress',
    'prompt', 'logs', 'error', 'startedAt', 'endedAt',
];
const RECORD_KEYS = [
    'id', 'runId', 'stepId', 'schemaId', 'payload', 'files', 'createdAt',
];
const SNAPSHOT_KEYS = [
    'version', 'publishedAt', 'name', 'description', 'lane', 'nodes', 'edges', 'bindings',
];
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function hasOnlyKeys(value, keys) {
    const allowed = new Set(keys);
    return Object.keys(value).every(key => allowed.has(key));
}
function invalidFile(message) {
    return new RunServiceError('invalid-file', message);
}
function assertTimestamp(value, label) {
    if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
        throw invalidFile(`invalid ${label}`);
    }
}
function assertError(value, label) {
    if (!isRecord(value) || !hasOnlyKeys(value, ['code', 'message'])) {
        throw invalidFile(`invalid ${label}`);
    }
    if (typeof value.code !== 'string' || value.code.length < 1 || value.code.length > 100) {
        throw invalidFile(`invalid ${label} code`);
    }
    if (typeof value.message !== 'string' || value.message.length > 1000) {
        throw invalidFile(`invalid ${label} message`);
    }
}
function assertJsonPayload(value, label, maxBytes) {
    const result = validateJsonObject(value, {
        label,
        maxDepth: MAX_STEP_INPUT_DEPTH,
        maxBytes,
    });
    if (!result.ok)
        throw invalidFile(result.errors.join('; '));
}
function assertLogs(value) {
    if (!Array.isArray(value) || value.length > MAX_STEP_LOGS) {
        throw invalidFile('invalid step logs');
    }
    for (const entry of value) {
        if (!isRecord(entry) || !hasOnlyKeys(entry, ['at', 'level', 'text'])) {
            throw invalidFile('invalid log entry');
        }
        assertTimestamp(entry.at, 'log timestamp');
        if (entry.level !== 'info' && entry.level !== 'warn' && entry.level !== 'error') {
            throw invalidFile('invalid log level');
        }
        if (typeof entry.text !== 'string' || entry.text.length > MAX_LOG_TEXT) {
            throw invalidFile('invalid log text');
        }
    }
}
function assertStep(value, nodeIds) {
    if (!isRecord(value) || !hasOnlyKeys(value, STEP_KEYS)) {
        throw invalidFile('invalid step run');
    }
    if (typeof value.stepId !== 'string' || !STEP_ID_PATTERN.test(value.stepId)) {
        throw invalidFile('invalid step id');
    }
    if (!nodeIds.has(value.stepId))
        throw invalidFile('step is not in the run definition');
    if (typeof value.title !== 'string' || value.title.trim().length < 1 || value.title.length > 200) {
        throw invalidFile('invalid step title');
    }
    if (value.kind !== 'human' && value.kind !== 'agent'
        && value.kind !== 'wait' && value.kind !== 'auto') {
        throw invalidFile('invalid step kind');
    }
    if (typeof value.attempt !== 'number'
        || !Number.isInteger(value.attempt) || value.attempt < 0) {
        throw invalidFile('invalid step attempt');
    }
    if (!isStepStatus(value.status))
        throw invalidFile('invalid step status');
    if (value.input !== undefined)
        assertJsonPayload(value.input, 'step input', MAX_STEP_INPUT_BYTES);
    if (value.output !== undefined)
        assertJsonPayload(value.output, 'step output', MAX_STEP_OUTPUT_BYTES);
    if (value.progress !== undefined) {
        if (!isRecord(value.progress) || !hasOnlyKeys(value.progress, ['percent', 'label'])) {
            throw invalidFile('invalid step progress');
        }
        if (typeof value.progress.percent !== 'number'
            || !Number.isFinite(value.progress.percent)
            || value.progress.percent < 0
            || value.progress.percent > 100) {
            throw invalidFile('invalid step progress percent');
        }
        if (value.progress.label !== undefined
            && (typeof value.progress.label !== 'string' || value.progress.label.length > 200)) {
            throw invalidFile('invalid step progress label');
        }
    }
    if (value.prompt !== undefined) {
        if (!isRecord(value.prompt) || !hasOnlyKeys(value.prompt, ['schemaId', 'text'])) {
            throw invalidFile('invalid step prompt');
        }
        if (typeof value.prompt.schemaId !== 'string'
            || value.prompt.schemaId.length < 1
            || value.prompt.schemaId.length > 100
            || typeof value.prompt.text !== 'string'
            || value.prompt.text.length > 1000) {
            throw invalidFile('invalid step prompt');
        }
    }
    assertLogs(value.logs);
    if (value.error !== undefined)
        assertError(value.error, 'step error');
    if (value.startedAt !== undefined)
        assertTimestamp(value.startedAt, 'step start');
    if (value.endedAt !== undefined)
        assertTimestamp(value.endedAt, 'step end');
}
function assertRecords(value, runId, stepIds) {
    if (!Array.isArray(value) || value.length > MAX_RECORDS_PER_RUN) {
        throw invalidFile('invalid run records');
    }
    const ids = new Set();
    for (const item of value) {
        if (!isRecord(item) || !hasOnlyKeys(item, RECORD_KEYS)) {
            throw invalidFile('invalid collected record');
        }
        if (typeof item.id !== 'string' || !ID_PATTERN.test(item.id) || ids.has(item.id)) {
            throw invalidFile('invalid record id');
        }
        ids.add(item.id);
        if (item.runId !== runId)
            throw invalidFile('record run mismatch');
        if (typeof item.stepId !== 'string' || !stepIds.has(item.stepId)) {
            throw invalidFile('record step mismatch');
        }
        if (typeof item.schemaId !== 'string'
            || item.schemaId.length < 1
            || item.schemaId.length > 100) {
            throw invalidFile('invalid record schema');
        }
        assertJsonPayload(item.payload, 'record payload', MAX_STEP_INPUT_BYTES);
        if (!Array.isArray(item.files) || item.files.length > 10) {
            throw invalidFile('invalid record files');
        }
        for (const file of item.files) {
            if (!isRecord(file) || !hasOnlyKeys(file, ['id', 'name', 'mime', 'size'])) {
                throw invalidFile('invalid record file');
            }
            if (typeof file.id !== 'string' || !ID_PATTERN.test(file.id)
                || typeof file.name !== 'string' || file.name.length > 200
                || typeof file.mime !== 'string' || file.mime.length > 200
                || typeof file.size !== 'number' || !Number.isInteger(file.size) || file.size < 0) {
                throw invalidFile('invalid record file');
            }
        }
        assertTimestamp(item.createdAt, 'record timestamp');
    }
}
function assertSnapshot(value, processVersion) {
    if (!isRecord(value) || !hasOnlyKeys(value, SNAPSHOT_KEYS)) {
        throw invalidFile('invalid run definition');
    }
    if (value.version !== processVersion)
        throw invalidFile('run definition version mismatch');
    assertTimestamp(value.publishedAt, 'definition publishedAt');
    if (typeof value.name !== 'string'
        || value.name.trim().length < 1
        || value.name.length > 200) {
        throw invalidFile('invalid definition name');
    }
    if (typeof value.description !== 'string' || value.description.length > 2000) {
        throw invalidFile('invalid definition description');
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
    const stepIds = new Set(graph.value.nodes.map(node => node.id));
    for (const stepId of Object.keys(bindings.value)) {
        if (!stepIds.has(stepId))
            throw invalidFile(`binding references unknown step: ${stepId}`);
    }
}
export function assertRunRecord(value) {
    if (!isRecord(value) || !hasOnlyKeys(value, RUN_KEYS)) {
        throw invalidFile('invalid run record');
    }
    if (typeof value.id !== 'string' || !ID_PATTERN.test(value.id)) {
        throw invalidFile('invalid run id');
    }
    if (typeof value.processId !== 'string' || !ID_PATTERN.test(value.processId)) {
        throw invalidFile('invalid process id');
    }
    if (typeof value.processVersion !== 'number'
        || !Number.isInteger(value.processVersion)
        || value.processVersion < 1) {
        throw invalidFile('invalid process version');
    }
    if (value.mode !== 'simulated')
        throw invalidFile('invalid run mode');
    if (!isRunStatus(value.status))
        throw invalidFile('invalid run status');
    if (typeof value.pauseRequested !== 'boolean')
        throw invalidFile('invalid pause flag');
    assertSnapshot(value.definition, value.processVersion);
    assertTimestamp(value.startedAt, 'run start');
    if (value.endedAt !== undefined)
        assertTimestamp(value.endedAt, 'run end');
    if (value.error !== undefined)
        assertError(value.error, 'run error');
    if (typeof value.revision !== 'number'
        || !Number.isInteger(value.revision)
        || value.revision < 1) {
        throw invalidFile('invalid run revision');
    }
    if (!Array.isArray(value.steps))
        throw invalidFile('run steps must be an array');
    const definition = value.definition;
    const nodeIds = new Set(definition.nodes.map(node => node.id));
    if (value.steps.length !== nodeIds.size)
        throw invalidFile('run step count mismatch');
    const stepIds = new Set();
    for (const step of value.steps) {
        assertStep(step, nodeIds);
        const stepId = step.stepId;
        if (stepIds.has(stepId))
            throw invalidFile(`duplicate step run: ${stepId}`);
        stepIds.add(stepId);
    }
    for (const nodeId of nodeIds) {
        if (!stepIds.has(nodeId))
            throw invalidFile(`missing step run: ${nodeId}`);
    }
    assertRecords(value.records, value.id, stepIds);
    assertPresetPlan(value.presetPlan, stepIds);
}
function assertPresetPlan(value, stepIds) {
    if (!isRecord(value) || !hasOnlyKeys(value, ['process', 'steps'])) {
        throw invalidFile('invalid run preset plan');
    }
    const process = normalizePresetMap(value.process);
    if (!process.ok)
        throw invalidFile(process.errors.join('; '));
    if (!isRecord(value.steps))
        throw invalidFile('invalid run step preset plan');
    const keys = Object.keys(value.steps);
    if (keys.length !== stepIds.size
        || !keys.every(stepId => stepIds.has(stepId))) {
        throw invalidFile('run preset plan step mismatch');
    }
    for (const stepId of keys) {
        const step = normalizePresetMap(value.steps[stepId]);
        if (!step.ok)
            throw invalidFile(step.errors.join('; '));
    }
}
function normalizeRunFile(value) {
    if (!isRecord(value) || !isRecord(value.run))
        return value;
    const run = value.run;
    const definition = isRecord(run.definition) ? run.definition : {};
    const nodes = Array.isArray(definition.nodes)
        ? definition.nodes.filter(isRecord)
        : [];
    const empty = emptyPresetMap();
    return {
        ...value,
        run: {
            ...run,
            definition: definition.bindings === undefined
                ? { ...definition, bindings: {} }
                : definition,
            ...(run.presetPlan === undefined
                ? {
                    presetPlan: {
                        process: empty,
                        steps: Object.fromEntries(nodes
                            .filter(node => typeof node.id === 'string')
                            .map(node => [
                            node.id,
                            effectivePresetMap(empty, isRecord(node.presets) ? node.presets : undefined),
                        ])),
                    },
                }
                : {}),
        },
    };
}
function parseRunFile(text) {
    let value;
    try {
        value = JSON.parse(text);
    }
    catch {
        throw invalidFile('run file is not valid JSON');
    }
    const normalized = normalizeRunFile(value);
    if (!isRecord(normalized)
        || !hasOnlyKeys(normalized, RUN_FILE_KEYS)
        || normalized.formatVersion !== RUN_FORMAT_VERSION
        || !('run' in normalized)) {
        throw invalidFile('unsupported run file format');
    }
    assertRunRecord(normalized.run);
    return normalized.run;
}
function clone(value) {
    return structuredClone(value);
}
function jsonBytes(value) {
    return Buffer.byteLength(JSON.stringify(value));
}
function logTotal(run) {
    return run.steps.reduce((total, step) => total + step.logs.length, 0);
}
function withLogs(run, index, logs) {
    const steps = run.steps.map((step, stepIndex) => stepIndex === index
        ? { ...step, logs }
        : step);
    return { ...run, steps };
}
function withStepData(run, index, change) {
    return {
        ...run,
        steps: run.steps.map((step, stepIndex) => stepIndex === index ? change(step) : step),
    };
}
function trimLogs(run) {
    let next = run;
    while (logTotal(next) > 50) {
        let chosen = -1;
        for (let index = 0; index < next.steps.length; index += 1) {
            if ((next.steps[index]?.logs.length ?? 0) > 0) {
                chosen = index;
                break;
            }
        }
        if (chosen < 0)
            break;
        const step = next.steps[chosen];
        next = withLogs(next, chosen, step.logs.slice(1));
    }
    return next;
}
function compactRun(run, maxBytes) {
    let next = run;
    let trimmed = false;
    while (jsonBytes({ formatVersion: RUN_FORMAT_VERSION, run: next }) > maxBytes
        && logTotal(next) > 50) {
        next = trimLogs(next);
        trimmed = true;
    }
    while (jsonBytes({ formatVersion: RUN_FORMAT_VERSION, run: next }) > maxBytes
        && next.records.length > 10) {
        next = { ...next, records: next.records.slice(1) };
        trimmed = true;
    }
    while (jsonBytes({ formatVersion: RUN_FORMAT_VERSION, run: next }) > maxBytes) {
        const index = next.steps.findIndex(step => (step.output !== undefined && step.output.truncated !== true)
            || (step.input !== undefined && step.input.truncated !== true));
        if (index < 0)
            break;
        next = withStepData(next, index, step => ({
            ...step,
            ...(step.output !== undefined && step.output.truncated !== true
                ? { output: { truncated: true } }
                : {}),
            ...(step.input !== undefined && step.input.truncated !== true
                ? { input: { truncated: true } }
                : {}),
        }));
        trimmed = true;
    }
    if (trimmed) {
        const lastIndex = next.steps.length - 1;
        if (lastIndex >= 0) {
            const step = next.steps[lastIndex];
            const alreadyNoted = step.logs.some(entry => entry.text.includes('已截断'));
            if (!alreadyNoted) {
                const before = next;
                next = withLogs(next, lastIndex, [
                    ...step.logs.slice(-(MAX_STEP_LOGS - 1)),
                    makeLog('运行日志、记录或输出已截断以控制文件大小', run.startedAt, 'warn'),
                ]);
                if (jsonBytes({ formatVersion: RUN_FORMAT_VERSION, run: next }) > maxBytes) {
                    next = before;
                }
            }
        }
    }
    if (jsonBytes({ formatVersion: RUN_FORMAT_VERSION, run: next }) > maxBytes) {
        throw new RunServiceError('run-full', '运行记录已达到大小上限');
    }
    return next;
}
function interruptedRun(run, now, code) {
    if (isTerminalRunStatus(run.status))
        return run;
    const steps = run.steps.map(step => {
        if (step.status !== 'running' && step.status !== 'awaiting-input')
            return step;
        return {
            ...step,
            status: 'pending',
            prompt: undefined,
            progress: undefined,
            logs: [
                ...step.logs.slice(-(MAX_STEP_LOGS - 1)),
                makeLog(code === 'host-restart' ? 'Host 重启，步骤将重新执行' : 'Host 关闭，步骤将重新执行', now, 'warn'),
            ],
        };
    });
    return {
        ...run,
        status: 'interrupted',
        pauseRequested: false,
        steps,
        error: {
            code,
            message: code === 'host-restart'
                ? 'Host 重启，运行已中断；可继续运行。'
                : 'Host 关闭，运行已中断；可继续运行。',
        },
        revision: run.revision + 1,
    };
}
function compareStartedAtDesc(a, b) {
    if (a.startedAt !== b.startedAt)
        return a.startedAt < b.startedAt ? 1 : -1;
    return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
}
export class RunStore {
    dir;
    clock;
    log;
    maxFileBytes;
    retention;
    runs = new Map();
    loaded = false;
    readyPromise;
    queue = Promise.resolve();
    listeners = new Set();
    allListeners = new Set();
    constructor(options) {
        this.dir = options.dir;
        this.clock = options.now ?? (() => new Date());
        this.log = options.log;
        this.maxFileBytes = options.maxFileBytes ?? MAX_RUN_FILE_BYTES;
        this.retention = options.retention ?? MAX_RUNS_PER_PROCESS;
    }
    ready() {
        if (this.loaded)
            return Promise.resolve();
        if (this.readyPromise !== undefined)
            return this.readyPromise;
        this.readyPromise = this.readFromDisk().then(() => { this.loaded = true; }, error => {
            this.readyPromise = undefined;
            throw error;
        });
        return this.readyPromise;
    }
    get(id) {
        const run = this.runs.get(id);
        return run === undefined ? undefined : clone(run);
    }
    listByProcess(processId) {
        return [...this.runs.values()]
            .filter(run => run.processId === processId)
            .map(summarizeRun)
            .sort(compareStartedAtDesc);
    }
    latestByProcess() {
        const latest = new Map();
        for (const run of this.runs.values()) {
            const summary = summarizeRun(run);
            const current = latest.get(run.processId);
            if (current === undefined || compareStartedAtDesc(summary, current) < 0) {
                latest.set(run.processId, summary);
            }
        }
        return [...latest.values()].sort(compareStartedAtDesc);
    }
    activeForProcess(processId) {
        for (const run of this.runs.values()) {
            if (run.processId === processId && isActiveRunStatus(run.status)) {
                return clone(run);
            }
        }
        return undefined;
    }
    activeRuns() {
        return [...this.runs.values()]
            .filter(run => isActiveRunStatus(run.status))
            .map(run => clone(run));
    }
    create(run) {
        assertRunRecord(run);
        return this.enqueue(async () => {
            await this.ensureDir();
            return withFileLock(this.file(run.id), async () => {
                if (this.runs.has(run.id)) {
                    throw new RunServiceError('invalid-input', `duplicate run id: ${run.id}`);
                }
                if (this.activeForProcess(run.processId) !== undefined) {
                    throw new RunServiceError('active-run', '这个流程已有运行中的记录，请先继续或取消它。');
                }
                const next = await this.write(run);
                this.runs.set(next.id, next);
                this.emit(next, false);
                await this.prune(run.processId);
                return clone(next);
            }, { waitMs: LOCK_WAIT_MS });
        });
    }
    update(id, change) {
        return this.enqueue(async () => {
            return withFileLock(this.file(id), async () => {
                let previous;
                try {
                    previous = parseRunFile(await readFile(this.file(id), 'utf8'));
                }
                catch (error) {
                    if (error.code === 'ENOENT') {
                        throw new RunServiceError('not-found', `no run ${id}`);
                    }
                    throw error;
                }
                const changed = change(clone(previous));
                const next = {
                    ...changed,
                    id: previous.id,
                    processId: previous.processId,
                    processVersion: previous.processVersion,
                    mode: previous.mode,
                    definition: previous.definition,
                    presetPlan: previous.presetPlan,
                    startedAt: previous.startedAt,
                    revision: previous.revision + 1,
                };
                assertRunRecord(next);
                const compacted = compactRun(next, this.maxFileBytes);
                await this.write(compacted);
                this.runs.set(compacted.id, compacted);
                const ended = !isTerminalRunStatus(previous.status)
                    && isTerminalRunStatus(compacted.status);
                this.emit(compacted, false);
                if (ended) {
                    this.emit(compacted, true);
                    await this.prune(compacted.processId);
                }
                return clone(compacted);
            }, { waitMs: LOCK_WAIT_MS });
        });
    }
    subscribe(runId, listener) {
        const entry = { runId, listener };
        this.listeners.add(entry);
        return () => { this.listeners.delete(entry); };
    }
    subscribeAll(listener) {
        this.allListeners.add(listener);
        return () => { this.allListeners.delete(listener); };
    }
    emit(run, ended) {
        const payload = { event: ended ? 'ended' : 'run', run: clone(run) };
        for (const entry of [...this.listeners]) {
            if (entry.runId !== run.id)
                continue;
            try {
                entry.listener(payload);
            }
            catch { /* one subscriber must not block others */ }
        }
        for (const listener of [...this.allListeners]) {
            try {
                listener(clone(run), ended);
            }
            catch { /* isolated */ }
        }
    }
    async readFromDisk() {
        await this.ensureDir();
        let entries;
        try {
            entries = await readdir(this.dir, { withFileTypes: true });
        }
        catch (error) {
            throw new RunServiceError('unavailable', '无法读取运行记录目录');
        }
        const files = entries
            .filter(entry => entry.isFile() && entry.name.endsWith('.json'))
            .map(entry => entry.name)
            .sort();
        for (const name of files) {
            try {
                const run = parseRunFile(await readFile(join(this.dir, name), 'utf8'));
                if (this.runs.has(run.id))
                    throw invalidFile(`duplicate run id: ${run.id}`);
                this.runs.set(run.id, run);
            }
            catch (error) {
                this.log?.(error);
            }
        }
        const now = this.clock().toISOString();
        for (const [id, run] of [...this.runs]) {
            if (run.status !== 'queued' && run.status !== 'running')
                continue;
            const repaired = interruptedRun(run, now, 'host-restart');
            this.runs.set(id, repaired);
            try {
                await this.write(repaired);
            }
            catch (error) {
                this.log?.(error);
            }
        }
    }
    async write(run) {
        const compacted = compactRun(run, this.maxFileBytes);
        const text = `${JSON.stringify({
            formatVersion: RUN_FORMAT_VERSION,
            run: compacted,
        }, undefined, 2)}\n`;
        await writeFileAtomic(this.file(run.id), text, {
            mode: 0o600,
            dirMode: 0o700,
        });
        return compacted;
    }
    async prune(processId) {
        const candidates = [...this.runs.values()]
            .filter(run => run.processId === processId && isTerminalRunStatus(run.status))
            .map(summarizeRun)
            .sort(compareStartedAtDesc);
        const remove = candidates.slice(this.retention);
        for (const summary of remove) {
            try {
                await unlink(this.file(summary.id));
                this.runs.delete(summary.id);
            }
            catch (error) {
                this.log?.(error);
            }
        }
    }
    file(id) {
        if (!ID_PATTERN.test(id))
            throw new RunServiceError('not-found', 'invalid run id');
        return join(this.dir, `${id}.json`);
    }
    async ensureDir() {
        await mkdir(this.dir, { recursive: true, mode: 0o700 });
    }
    enqueue(task) {
        const run = this.queue.then(task);
        this.queue = run.then(() => undefined, () => undefined);
        return run;
    }
}
