import { randomUUID } from 'node:crypto';
import { PRESET_IDS, presetIdFromSchema, presetMeta, presetRecordSchema, } from '../../shared/presets.js';
import { MAX_RECORDS_PER_RUN, MAX_STEP_LOGS, MAX_TOTAL_LOGS, isTerminalRunStatus, makeLog, makeRecord, validateStepOutput, } from '../../shared/run.js';
import { RunServiceError } from './errors.js';
import { executorFor } from './executors.js';
import { samplePresetPayload } from './preset-samples.js';
import { RunStore } from './store.js';
function abortError() {
    const error = new Error('aborted');
    error.name = 'AbortError';
    return error;
}
function isAbortError(error) {
    return error instanceof Error && error.name === 'AbortError';
}
function defaultSleep(ms, signal) {
    if (signal.aborted)
        return Promise.reject(abortError());
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            signal.removeEventListener('abort', onAbort);
            resolve();
        }, Math.max(0, ms));
        timer.unref?.();
        const onAbort = () => {
            clearTimeout(timer);
            reject(abortError());
        };
        signal.addEventListener('abort', onAbort, { once: true });
    });
}
function createInputGate(stepId) {
    let resolve;
    let reject;
    const promise = new Promise((onResolve, onReject) => {
        resolve = onResolve;
        reject = onReject;
    });
    return { stepId, promise, resolve, reject };
}
function appendLog(logs, entry) {
    return [...logs, entry].slice(-MAX_STEP_LOGS);
}
function capRunLogs(run) {
    let total = run.steps.reduce((sum, step) => sum + step.logs.length, 0);
    if (total <= MAX_TOTAL_LOGS)
        return run;
    const steps = run.steps.map(step => ({ ...step, logs: [...step.logs] }));
    while (total > MAX_TOTAL_LOGS) {
        const index = steps.findIndex(step => step.logs.length > 0);
        if (index < 0)
            break;
        steps[index].logs.shift();
        total -= 1;
    }
    return { ...run, steps };
}
function withStep(run, stepId, change) {
    return {
        ...run,
        steps: run.steps.map(step => step.stepId === stepId ? change(step) : step),
    };
}
function buildPredecessors(run) {
    const predecessors = new Map();
    for (const step of run.steps)
        predecessors.set(step.stepId, []);
    for (const edge of run.definition.edges) {
        predecessors.get(edge.to)?.push(edge.from);
    }
    return predecessors;
}
function skippedStep(step, at, text) {
    return {
        ...step,
        status: 'skipped',
        prompt: undefined,
        endedAt: at,
        logs: appendLog(step.logs, makeLog(text, at, 'warn')),
    };
}
export class Runner {
    store;
    stepDelayMs;
    clock;
    idFactory;
    sleep;
    log;
    controls = new Map();
    disposed = false;
    constructor(options) {
        this.store = options.store;
        this.stepDelayMs = options.stepDelayMs ?? 600;
        this.clock = options.now ?? (() => new Date());
        this.idFactory = options.idFactory ?? (() => randomUUID());
        this.sleep = options.sleep ?? defaultSleep;
        this.log = options.log;
    }
    async start(runId) {
        let run = this.store.get(runId);
        if (run === undefined)
            throw new RunServiceError('not-found', `no run ${runId}`);
        if (isTerminalRunStatus(run.status) || this.disposed)
            return run;
        if (run.status === 'queued') {
            run = await this.store.update(runId, current => current.status === 'queued'
                ? { ...current, status: 'running', pauseRequested: false }
                : current);
        }
        if (run.status !== 'running' || this.controls.has(runId))
            return run;
        this.launch(runId, run.pauseRequested);
        return run;
    }
    async pause(runId) {
        const run = this.store.get(runId);
        if (run === undefined)
            throw new RunServiceError('not-found', `no run ${runId}`);
        if (isTerminalRunStatus(run.status) || run.status === 'paused')
            return run;
        if (run.status !== 'running') {
            throw new RunServiceError('invalid-state', '当前运行不能暂停');
        }
        const control = this.controls.get(runId);
        if (control === undefined) {
            throw new RunServiceError('invalid-state', '运行控制已丢失，请刷新后重试');
        }
        control.pauseRequested = true;
        const active = run.steps.find(step => step.status === 'running' || step.status === 'awaiting-input');
        const pauseNow = active?.status === 'awaiting-input';
        return this.store.update(runId, current => {
            if (current.status !== 'running')
                return current;
            return pauseNow
                ? { ...current, status: 'paused', pauseRequested: true }
                : { ...current, pauseRequested: true };
        });
    }
    async resume(runId) {
        const run = this.store.get(runId);
        if (run === undefined)
            throw new RunServiceError('not-found', `no run ${runId}`);
        if (run.status === 'running')
            return run;
        if (run.status === 'queued')
            return this.start(runId);
        if (isTerminalRunStatus(run.status)) {
            throw new RunServiceError('invalid-state', '已结束的运行不能继续');
        }
        const existing = this.controls.get(runId);
        if (run.status === 'paused'
            && existing !== undefined
            && run.steps.some(step => step.status === 'awaiting-input')) {
            existing.pauseRequested = false;
            return this.store.update(runId, current => current.status === 'paused'
                ? { ...current, status: 'running', pauseRequested: false }
                : current);
        }
        if (existing !== undefined) {
            existing.abort.abort();
            this.controls.delete(runId);
            await existing.settled;
        }
        const now = this.now();
        const resumed = await this.store.update(runId, current => {
            if (current.status !== 'paused' && current.status !== 'interrupted')
                return current;
            return {
                ...current,
                status: 'running',
                pauseRequested: false,
                error: undefined,
                endedAt: undefined,
                steps: current.steps.map(step => {
                    if (step.status !== 'running' && step.status !== 'awaiting-input')
                        return step;
                    return {
                        ...step,
                        status: 'pending',
                        prompt: undefined,
                        progress: undefined,
                        logs: appendLog(step.logs, makeLog('恢复运行', now)),
                    };
                }),
            };
        });
        if (resumed.status === 'running' && !this.controls.has(runId)) {
            this.launch(runId, false);
        }
        return resumed;
    }
    async cancel(runId) {
        const run = this.store.get(runId);
        if (run === undefined)
            throw new RunServiceError('not-found', `no run ${runId}`);
        if (isTerminalRunStatus(run.status))
            return run;
        const control = this.controls.get(runId);
        control?.abort.abort();
        if (control !== undefined)
            control.input = undefined;
        const now = this.now();
        return this.store.update(runId, current => {
            if (isTerminalRunStatus(current.status))
                return current;
            return {
                ...current,
                status: 'cancelled',
                pauseRequested: false,
                endedAt: now,
                error: undefined,
                steps: current.steps.map(step => {
                    if (step.status !== 'pending'
                        && step.status !== 'running'
                        && step.status !== 'awaiting-input')
                        return step;
                    return skippedStep(step, now, '运行已取消');
                }),
            };
        });
    }
    async submitInput(runId, stepId, input) {
        const run = this.store.get(runId);
        if (run === undefined)
            throw new RunServiceError('not-found', `no run ${runId}`);
        if (run.status !== 'running') {
            throw new RunServiceError('invalid-state', '运行未在进行中，不能提交输入');
        }
        const step = run.steps.find(item => item.stepId === stepId);
        if (step === undefined)
            throw new RunServiceError('not-found', `no step ${stepId}`);
        if (step.status !== 'awaiting-input') {
            throw new RunServiceError('invalid-state', '这个步骤没有在等待输入');
        }
        const control = this.controls.get(runId);
        if (control?.input === undefined || control.input.stepId !== stepId) {
            throw new RunServiceError('invalid-state', '输入通道已关闭，请刷新运行状态');
        }
        const now = this.now();
        const gate = control.input;
        const updated = await this.store.update(runId, current => {
            if (current.status !== 'running')
                return current;
            const target = current.steps.find(item => item.stepId === stepId);
            if (target === undefined || target.status !== 'awaiting-input')
                return current;
            return capRunLogs(withStep(current, stepId, item => ({
                ...item,
                input,
                logs: appendLog(item.logs, makeLog('已提交输入', now)),
            })));
        });
        const target = updated.steps.find(item => item.stepId === stepId);
        if (updated.status !== 'running' || target?.status !== 'awaiting-input') {
            throw new RunServiceError('invalid-state', '步骤已不处于等待输入状态');
        }
        control.input = undefined;
        gate.resolve(input);
        return updated;
    }
    async dispose() {
        this.disposed = true;
        const now = this.now();
        const tasks = [];
        for (const control of this.controls.values()) {
            control.abort.abort();
        }
        for (const run of this.store.activeRuns()) {
            if (run.status !== 'running' && run.status !== 'queued')
                continue;
            tasks.push(this.store.update(run.id, current => {
                if (current.status !== 'running' && current.status !== 'queued')
                    return current;
                return {
                    ...current,
                    status: 'interrupted',
                    pauseRequested: false,
                    error: {
                        code: 'host-stop',
                        message: 'Host 关闭，运行已中断；可继续运行。',
                    },
                    steps: current.steps.map(step => {
                        if (step.status !== 'running' && step.status !== 'awaiting-input')
                            return step;
                        return {
                            ...step,
                            status: 'pending',
                            prompt: undefined,
                            progress: undefined,
                            logs: appendLog(step.logs, makeLog('Host 关闭，步骤将重新执行', now, 'warn')),
                        };
                    }),
                };
            }).catch(error => this.log?.(error)));
        }
        await Promise.allSettled(tasks);
        this.controls.clear();
    }
    launch(runId, pauseRequested) {
        const control = {
            runId,
            abort: new AbortController(),
            pauseRequested,
        };
        this.controls.set(runId, control);
        control.settled = this.execute(runId, control)
            .catch(error => this.log?.(error))
            .finally(() => {
            if (this.controls.get(runId) === control)
                this.controls.delete(runId);
        });
    }
    async execute(runId, control) {
        try {
            for (;;) {
                const run = this.store.get(runId);
                if (run === undefined || run.status !== 'running')
                    return;
                if (control.abort.signal.aborted)
                    return;
                const next = run.steps.find(step => step.status === 'pending');
                if (next === undefined)
                    break;
                if (control.pauseRequested) {
                    await this.pauseAtBoundary(runId);
                    return;
                }
                const predecessors = buildPredecessors(run).get(next.stepId) ?? [];
                const blocked = predecessors.some(predecessor => run.steps
                    .find(step => step.stepId === predecessor)?.status !== 'succeeded');
                if (blocked) {
                    const now = this.now();
                    await this.store.update(runId, current => current.status === 'running'
                        ? capRunLogs(withStep(current, next.stepId, step => skippedStep(step, now, '前置步骤未成功，跳过')))
                        : current);
                    continue;
                }
                const outcome = await this.runStep(runId, next.stepId, run, control);
                if (outcome !== 'done')
                    return;
            }
            const run = this.store.get(runId);
            if (run === undefined || run.status !== 'running')
                return;
            const now = this.now();
            await this.store.update(runId, current => {
                if (current.status !== 'running')
                    return current;
                const allSucceeded = current.steps.every(step => step.status === 'succeeded');
                if (!allSucceeded && control.pauseRequested)
                    return current;
                return {
                    ...current,
                    status: allSucceeded ? 'completed' : 'failed',
                    pauseRequested: false,
                    endedAt: now,
                    ...(allSucceeded
                        ? {}
                        : { error: { code: 'incomplete', message: '运行未完成' } }),
                };
            });
            if (control.pauseRequested) {
                const current = this.store.get(runId);
                if (current?.status === 'running')
                    await this.pauseAtBoundary(runId);
            }
        }
        catch (error) {
            if (control.abort.signal.aborted || isAbortError(error))
                return;
            this.log?.(error);
            const message = error instanceof Error ? error.message : '运行执行失败';
            await this.failRun(runId, null, 'runner-error', message).catch(cause => this.log?.(cause));
        }
    }
    async runStep(runId, stepId, run, control) {
        const now = this.now();
        const started = await this.store.update(runId, current => {
            if (current.status !== 'running')
                return current;
            return withStep(current, stepId, step => ({
                ...step,
                status: 'running',
                attempt: step.attempt + 1,
                startedAt: now,
                endedAt: undefined,
                prompt: undefined,
                progress: { percent: 0 },
                error: undefined,
                logs: appendLog(step.logs, makeLog(`开始执行「${step.title}」`, now)),
            }));
        });
        if (started.status !== 'running')
            return 'stopped';
        const step = started.steps.find(item => item.stepId === stepId);
        const node = run.definition.nodes.find(item => item.id === stepId);
        if (step === undefined || node === undefined) {
            await this.failRun(runId, stepId, 'missing-step', '步骤定义缺失');
            return 'stopped';
        }
        const gate = createInputGate(stepId);
        control.input = gate;
        const context = {
            stepTitle: step.title,
            node,
            definition: run.definition,
            stepDelayMs: this.stepDelayMs,
            delay: (ms, signal) => this.sleep(Math.min(ms, 5_000), signal),
            waitForInput: signal => this.waitForInput(gate, signal),
        };
        let done = false;
        try {
            for await (const event of executorFor(node.kind).run(context, control.abort.signal)) {
                if (control.abort.signal.aborted)
                    return 'stopped';
                const outcome = await this.applyEvent(runId, stepId, event);
                if (outcome === 'fail')
                    return 'stopped';
                if (event.type === 'done') {
                    done = true;
                    break;
                }
            }
        }
        catch (error) {
            if (control.abort.signal.aborted || isAbortError(error))
                return 'stopped';
            const message = error instanceof Error ? error.message : '执行器异常';
            await this.failRun(runId, stepId, 'executor-error', message);
            return 'stopped';
        }
        finally {
            if (control.input === gate)
                control.input = undefined;
        }
        if (!done) {
            await this.failRun(runId, stepId, 'missing-done', '执行器没有返回完成事件');
            return 'stopped';
        }
        if (node.kind === 'agent' || node.kind === 'auto') {
            await this.seedPresetRecords(runId, stepId).catch(error => this.log?.(error));
        }
        return 'done';
    }
    async seedPresetRecords(runId, stepId) {
        const run = this.store.get(runId);
        if (run === undefined || run.status !== 'running')
            return;
        const plan = run.presetPlan.steps[stepId];
        if (plan === undefined)
            return;
        const existing = new Set(run.records.map(record => record.schemaId));
        const presets = PRESET_IDS.filter(id => plan[id] && !existing.has(presetRecordSchema(id)));
        if (presets.length === 0)
            return;
        const now = this.clock();
        const nowIso = now.toISOString();
        const step = run.steps.find(item => item.stepId === stepId);
        if (step === undefined)
            return;
        const records = presets.map(presetId => makeRecord({
            id: this.idFactory(),
            runId,
            stepId,
            schemaId: presetRecordSchema(presetId),
            payload: samplePresetPayload(presetId, { run, step, now }),
            createdAt: nowIso,
        }));
        await this.store.update(runId, current => {
            if (current.status !== 'running')
                return current;
            const present = new Set(current.records.map(record => record.schemaId));
            const additions = records.filter(record => !present.has(record.schemaId));
            if (additions.length === 0)
                return current;
            return capRunLogs({
                ...current,
                records: [...current.records, ...additions].slice(-MAX_RECORDS_PER_RUN),
                steps: current.steps.map(item => item.stepId === stepId
                    ? {
                        ...item,
                        logs: additions.reduce((logs, record) => {
                            const presetId = presetIdFromSchema(record.schemaId);
                            if (presetId === undefined)
                                return logs;
                            return appendLog(logs, makeLog(`已记录：${presetMeta(presetId).name}`, nowIso));
                        }, item.logs),
                    }
                    : item),
            });
        });
    }
    async applyEvent(runId, stepId, event) {
        if (event.type === 'fail') {
            await this.failRun(runId, stepId, event.code, event.message);
            return 'fail';
        }
        if (event.type === 'output') {
            const checked = validateStepOutput(event.payload);
            if (!checked.ok) {
                await this.failRun(runId, stepId, 'invalid-output', checked.errors.join('；'));
                return 'fail';
            }
        }
        if (event.type === 'record') {
            const checked = validateStepOutput(event.payload);
            if (!checked.ok) {
                await this.failRun(runId, stepId, 'invalid-record', checked.errors.join('；'));
                return 'fail';
            }
        }
        const now = this.now();
        await this.store.update(runId, current => {
            if (current.status !== 'running')
                return current;
            const step = current.steps.find(item => item.stepId === stepId);
            if (step === undefined)
                return current;
            if (step.status !== 'running' && step.status !== 'awaiting-input')
                return current;
            switch (event.type) {
                case 'log':
                    return capRunLogs(withStep(current, stepId, item => ({
                        ...item,
                        logs: appendLog(item.logs, makeLog(event.text, now, event.level)),
                    })));
                case 'progress':
                    return withStep(current, stepId, item => ({
                        ...item,
                        progress: {
                            percent: Math.min(100, Math.max(0, Math.round(event.percent))),
                            ...(event.label === undefined ? {} : { label: event.label }),
                        },
                    }));
                case 'output':
                    return withStep(current, stepId, item => ({
                        ...item,
                        output: event.payload,
                    }));
                case 'record': {
                    const record = makeRecord({
                        id: this.idFactory(),
                        runId,
                        stepId,
                        schemaId: event.schemaId,
                        payload: event.payload,
                        createdAt: now,
                    });
                    return capRunLogs(withStep({
                        ...current,
                        records: [...current.records, record].slice(-MAX_RECORDS_PER_RUN),
                    }, stepId, item => ({
                        ...item,
                        logs: appendLog(item.logs, makeLog(`已记录：${event.schemaId}`, now)),
                    })));
                }
                case 'await-input':
                    return withStep(current, stepId, item => ({
                        ...item,
                        status: 'awaiting-input',
                        prompt: { schemaId: event.schemaId, text: event.prompt },
                        logs: appendLog(item.logs, makeLog(event.prompt, now)),
                    }));
                case 'done':
                    return withStep(current, stepId, item => ({
                        ...item,
                        status: 'succeeded',
                        endedAt: now,
                        progress: { percent: 100 },
                        prompt: undefined,
                        logs: appendLog(item.logs, makeLog('步骤完成', now)),
                    }));
            }
        });
        return 'continue';
    }
    waitForInput(gate, signal) {
        if (signal.aborted)
            return Promise.reject(abortError());
        return new Promise((resolve, reject) => {
            const onAbort = () => {
                reject(abortError());
            };
            signal.addEventListener('abort', onAbort, { once: true });
            gate.promise.then(value => {
                signal.removeEventListener('abort', onAbort);
                resolve(value);
            }, error => {
                signal.removeEventListener('abort', onAbort);
                reject(error);
            });
        });
    }
    async pauseAtBoundary(runId) {
        const now = this.now();
        await this.store.update(runId, current => {
            if (current.status !== 'running')
                return current;
            const pending = current.steps.find(step => step.status === 'pending');
            return {
                ...current,
                status: 'paused',
                pauseRequested: false,
                steps: pending === undefined ? current.steps : current.steps.map(step => step.stepId === pending.stepId
                    ? {
                        ...step,
                        logs: appendLog(step.logs, makeLog('已暂停在步骤边界', now)),
                    }
                    : step),
            };
        });
    }
    async failRun(runId, stepId, code, message) {
        const now = this.now();
        await this.store.update(runId, current => {
            if (isTerminalRunStatus(current.status))
                return current;
            const steps = current.steps.map(step => {
                if (step.stepId === stepId) {
                    return {
                        ...step,
                        status: 'failed',
                        error: { code, message },
                        endedAt: now,
                        prompt: undefined,
                        logs: appendLog(step.logs, makeLog(message, now, 'error')),
                    };
                }
                if (step.status === 'pending' || step.status === 'running'
                    || step.status === 'awaiting-input') {
                    return skippedStep(step, now, '运行失败，步骤跳过');
                }
                return step;
            });
            return capRunLogs({
                ...current,
                status: 'failed',
                pauseRequested: false,
                endedAt: now,
                error: { code, message },
                steps,
            });
        });
    }
    now() {
        return this.clock().toISOString();
    }
}
