import { randomUUID } from 'node:crypto';
import { nodeTypeOf } from '../../shared/studio-registry.js';
import { renderToolTemplate, toolHandlerLabel } from '../../shared/studio-tools.js';
import { findTrigger, validateRunnableGraph } from '../../shared/studio-validate.js';
import { isDatasetMeta, } from '../../shared/studio-data.js';
import { isRecord, isTerminalRun, parseBranches, parseFormFields, } from '../../shared/studio.js';
import { parseTabularText } from './data.js';
export class StudioEngineError extends Error {
    code;
    details;
    constructor(code, message, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = 'StudioEngineError';
    }
}
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_TASK_NOTE = 4_000;
const MAX_HTTP_CHARS = 4_000;
function sleep(ms) {
    return new Promise(resolve => {
        const timer = setTimeout(resolve, Math.max(0, ms));
        if (typeof timer.unref === 'function')
            timer.unref();
    });
}
function asRecord(value) {
    return isRecord(value) ? value : {};
}
function safeMerge(inputs) {
    const merged = {};
    for (const input of inputs) {
        if (!isRecord(input))
            continue;
        for (const [key, value] of Object.entries(input)) {
            if (DANGEROUS_KEYS.has(key))
                continue;
            merged[key] = value;
        }
    }
    return merged;
}
function readPath(payload, path) {
    if (path.trim() === '')
        return payload;
    let current = payload;
    for (const segment of path.split('.')) {
        if (!isRecord(current) && !Array.isArray(current))
            return undefined;
        if (Array.isArray(current)) {
            const index = Number(segment);
            if (!Number.isInteger(index) || index < 0 || index >= current.length)
                return undefined;
            current = current[index];
        }
        else {
            current = current[segment];
        }
    }
    return current;
}
function matchesBranch(payload, branch) {
    const actual = readPath(payload, branch.field);
    switch (branch.operator) {
        case 'exists':
            return actual !== undefined && actual !== null && actual !== '';
        case 'equals':
            return actual !== undefined && actual !== null && String(actual) === branch.value;
        case 'not_equals':
            return actual === undefined || actual === null || String(actual) !== branch.value;
        case 'contains':
            if (Array.isArray(actual))
                return actual.some(entry => String(entry) === branch.value);
            if (typeof actual === 'string')
                return actual.includes(branch.value);
            return false;
        case 'gt':
        case 'gte':
        case 'lt':
        case 'lte': {
            const left = Number(actual);
            const right = Number(branch.value);
            if (!Number.isFinite(left) || !Number.isFinite(right))
                return false;
            if (branch.operator === 'gt')
                return left > right;
            if (branch.operator === 'gte')
                return left >= right;
            if (branch.operator === 'lt')
                return left < right;
            return left <= right;
        }
        default:
            return false;
    }
}
function clip(value, max) {
    const text = typeof value === 'string' ? value.trim() : '';
    return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}
async function readLargeText(response, maxChars) {
    if (response.body === null)
        return (await response.text()).slice(0, maxChars);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = '';
    try {
        while (text.length < maxChars) {
            const chunk = await reader.read();
            if (chunk.done === true)
                break;
            text += decoder.decode(chunk.value, { stream: true });
        }
    }
    finally {
        try {
            await reader.cancel();
        }
        catch {
            // Already closed.
        }
    }
    if (text.length >= maxChars)
        throw new Error(`数据源超过 ${Math.round(maxChars / 1_000_000)}MB 上限`);
    return text;
}
function csvCell(value) {
    const text = value === null || value === undefined
        ? ''
        : typeof value === 'object' ? JSON.stringify(value) : String(value);
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
function rowsToCsv(rows, columns) {
    const keys = columns.length > 0 ? columns.map(column => column.key) : Object.keys(rows[0] ?? {});
    const header = keys.map(csvCell).join(',');
    const lines = rows.map(row => keys.map(key => csvCell(row[key])).join(','));
    return `${[header, ...lines].join('\n')}\n`;
}
function ensureExtension(name, format) {
    const suffix = `.${format}`;
    return name.toLowerCase().endsWith(suffix) ? name : `${name}${suffix}`;
}
function quoteWeights(node) {
    const cost = Math.max(0, Number(node.fields.costWeight) || 0.5);
    const transit = Math.max(0, Number(node.fields.transitWeight) || 0.3);
    const reliability = Math.max(0, Number(node.fields.reliabilityWeight) || 0.2);
    const total = cost + transit + reliability;
    if (total <= 0)
        return { cost: 0.5, transit: 0.3, reliability: 0.2 };
    return { cost: cost / total, transit: transit / total, reliability: reliability / total };
}
function scoreQuotes(rows, weights) {
    const prepared = rows.map(row => {
        const freight = Number(row.freight);
        const surcharge = Number(row.surcharge);
        const total = (Number.isFinite(freight) ? freight : 0) + (Number.isFinite(surcharge) ? surcharge : 0);
        const transitDays = Number(row.transitDays);
        const rawReliability = Number(row.reliability);
        const reliability = Number.isFinite(rawReliability)
            ? Math.max(0, Math.min(1, rawReliability > 1 ? rawReliability / 100 : rawReliability))
            : 0;
        return { row, total, transitDays: Number.isFinite(transitDays) ? transitDays : 0, reliability };
    });
    const totals = prepared.map(entry => entry.total);
    const transits = prepared.map(entry => entry.transitDays);
    const minTotal = Math.min(...totals);
    const maxTotal = Math.max(...totals);
    const minTransit = Math.min(...transits);
    const maxTransit = Math.max(...transits);
    const normalized = (value, min, max) => max === min ? 0 : (value - min) / (max - min);
    return prepared
        .map(entry => {
        const costScore = normalized(entry.total, minTotal, maxTotal);
        const transitScore = normalized(entry.transitDays, minTransit, maxTransit);
        const score = costScore * weights.cost
            + transitScore * weights.transit
            + (1 - entry.reliability) * weights.reliability;
        return {
            ...entry.row,
            total: entry.total,
            transitDays: entry.transitDays,
            reliability: entry.reliability,
            score: Math.round(score * 1000) / 1000,
        };
    })
        .sort((left, right) => Number(left.score) - Number(right.score));
}
function sampleQuoteRows() {
    return [
        { forwarder: 'HANJIN', service: '釜山直航', freight: 1925, surcharge: 120, transitDays: 5, reliability: 0.94, validUntil: '2026-12-20' },
        { forwarder: 'SINOKOR', service: '釜山中转', freight: 1810, surcharge: 145, transitDays: 8, reliability: 0.88, validUntil: '2026-12-19' },
        { forwarder: 'KMTC', service: '仁川直航', freight: 2010, surcharge: 110, transitDays: 4, reliability: 0.96, validUntil: '2026-12-21' },
        { forwarder: 'COSCO', service: '上海→釜山', freight: 1765, surcharge: 180, transitDays: 9, reliability: 0.91, validUntil: '2026-12-18' },
        { forwarder: 'ONE', service: '宁波→釜山', freight: 1880, surcharge: 135, transitDays: 6, reliability: 0.93, validUntil: '2026-12-22' },
        { forwarder: 'MSC', service: '青岛→釜山', freight: 1950, surcharge: 125, transitDays: 7, reliability: 0.9, validUntil: '2026-12-20' },
    ];
}
async function readBoundedText(response) {
    if (response.body !== null) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let text = '';
        try {
            while (text.length < MAX_HTTP_CHARS) {
                const chunk = await reader.read();
                if (chunk.done === true)
                    break;
                text += decoder.decode(chunk.value, { stream: true });
            }
        }
        catch {
            // Keep whatever arrived before the stream failed.
        }
        finally {
            try {
                await reader.cancel();
            }
            catch {
                // Already closed.
            }
        }
        return text.slice(0, MAX_HTTP_CHARS);
    }
    return (await response.text()).slice(0, MAX_HTTP_CHARS);
}
export class StudioEngine {
    store;
    data;
    clock;
    idFactory;
    agentDelayMs;
    schedulerMs;
    log;
    chains = new Map();
    scheduleDue = new Map();
    scheduler;
    started = false;
    constructor(options) {
        this.store = options.store;
        this.data = options.data;
        this.clock = options.now ?? (() => new Date());
        this.idFactory = options.idFactory ?? (() => randomUUID());
        this.agentDelayMs = Math.max(0, Math.min(options.agentDelayMs ?? 420, 5_000));
        this.schedulerMs = Math.max(5_000, options.schedulerMs ?? 15_000);
        this.log = options.log;
    }
    async start() {
        await this.store.ready();
        await this.resumeInterruptedRuns();
        if (this.started)
            return;
        this.started = true;
        this.scheduler = setInterval(() => {
            void this.schedulerTick().catch(error => this.log?.(error));
        }, this.schedulerMs);
        if (typeof this.scheduler.unref === 'function')
            this.scheduler.unref();
    }
    stop() {
        this.started = false;
        if (this.scheduler !== undefined)
            clearInterval(this.scheduler);
        this.scheduler = undefined;
    }
    async startRun(workflowId, options = {}) {
        await this.store.ready();
        const workflow = this.store.getWorkflow(workflowId);
        if (workflow === undefined)
            throw new StudioEngineError('not-found', '流程不存在');
        const validation = validateRunnableGraph(workflow.nodes, workflow.edges, options.triggerNodeId);
        if (!validation.ok) {
            throw new StudioEngineError('invalid-input', '流程还不能运行', validation.errors);
        }
        const trigger = findTrigger(workflow.nodes, validation.triggerNodeId);
        if (trigger === undefined)
            throw new StudioEngineError('invalid-state', '找不到信源节点');
        const active = await this.store.activeRunForWorkflow(workflowId);
        if (active !== undefined && options.requireNoActiveRun !== false) {
            throw new StudioEngineError('conflict', '这个流程已有未结束的运行');
        }
        const now = this.clock().toISOString();
        const runId = `run-${this.idFactory()}`;
        const nodes = {};
        for (const node of workflow.nodes) {
            nodes[node.id] = {
                id: node.id,
                status: 'pending',
                attempts: 0,
                startedAt: null,
                endedAt: null,
                input: null,
                output: null,
                error: null,
                logs: [],
            };
        }
        const edgeStates = {};
        for (const edge of workflow.edges)
            edgeStates[edge.id] = 'pending';
        const nodeInputs = {};
        for (const node of workflow.nodes)
            nodeInputs[node.id] = [];
        const triggerType = nodeTypeOf(trigger);
        const triggerMode = triggerType?.mode === 'schedule'
            ? 'schedule'
            : triggerType?.mode === 'event' ? 'event' : 'manual';
        const config = Object.fromEntries(workflow.config.map(entry => [entry.key, entry.value]));
        const startPayload = {
            trigger: triggerMode,
            triggeredAt: now,
            config,
            ...(options.startPayload ?? {}),
        };
        const run = {
            id: runId,
            workflowId: workflow.id,
            workflowName: workflow.name,
            workflowVersion: workflow.version,
            status: 'running',
            triggerNodeId: trigger.id,
            graph: { nodes: workflow.nodes, edges: workflow.edges },
            config,
            edgeStates,
            nodeInputs: { ...nodeInputs, [trigger.id]: [startPayload] },
            nodes,
            tasks: [],
            waits: [],
            logs: [{
                    at: now,
                    level: 'info',
                    text: `运行已创建 · v${workflow.version} · 信源：${trigger.title}`,
                }],
            createdAt: now,
            startedAt: now,
            endedAt: null,
        };
        await this.store.createRun(run);
        void this.enqueue(runId, () => this.drain(runId));
        return run;
    }
    async startByEvent(eventKey, payload) {
        await this.store.ready();
        const workflows = await this.store.findEventWorkflows(eventKey);
        const started = [];
        for (const workflow of workflows) {
            const trigger = workflow.nodes.find(node => nodeTypeOf(node)?.mode === 'event'
                && node.fields.eventKey === eventKey);
            if (trigger === undefined)
                continue;
            try {
                const run = await this.startRun(workflow.id, {
                    triggerNodeId: trigger.id,
                    startPayload: { eventKey, payload },
                });
                started.push(run);
            }
            catch (error) {
                if (!(error instanceof StudioEngineError && error.code === 'conflict'))
                    throw error;
            }
        }
        return started;
    }
    async decideTask(runId, taskId, decision, valuesInput, noteInput) {
        return this.enqueue(runId, async () => {
            const run = await this.requireRun(runId);
            if (isTerminalRun(run.status)) {
                throw new StudioEngineError('invalid-state', '运行已经结束');
            }
            const task = run.tasks.find(entry => entry.id === taskId);
            if (task === undefined)
                throw new StudioEngineError('not-found', '人工任务不存在');
            if (task.status !== 'pending')
                throw new StudioEngineError('invalid-state', '人工任务已处理');
            if (task.mode === 'input' && decision !== 'submitted') {
                throw new StudioEngineError('invalid-input', '人工任务需要提交');
            }
            if (task.mode === 'approval' && decision !== 'approved' && decision !== 'rejected') {
                throw new StudioEngineError('invalid-input', '审批需要选择通过或退回');
            }
            const values = this.normalizeTaskValues(task, valuesInput);
            const note = typeof noteInput === 'string' ? clip(noteInput, MAX_TASK_NOTE) : '';
            const now = this.clock().toISOString();
            const decidedTask = {
                ...task,
                status: decision,
                values,
                note,
                decidedAt: now,
            };
            const nextTasks = run.tasks.map(entry => entry.id === task.id ? decidedTask : entry);
            const node = run.nodes[task.nodeId];
            const nodeInput = run.nodeInputs[task.nodeId] ?? [];
            const output = {
                ...safeMerge(nodeInput),
                ...values,
                decision,
                note,
            };
            const nextNode = node === undefined
                ? {
                    id: task.nodeId,
                    status: 'succeeded',
                    attempts: 1,
                    startedAt: now,
                    endedAt: now,
                    input: task.payload,
                    output,
                    error: null,
                    logs: ['人工任务已完成'],
                }
                : {
                    ...node,
                    status: 'succeeded',
                    endedAt: now,
                    output,
                    logs: [...node.logs, `人工${task.mode === 'approval' ? '审批' : '任务'}：${decision}`],
                };
            const nextRun = {
                ...run,
                status: 'running',
                tasks: nextTasks,
                nodes: { ...run.nodes, [task.nodeId]: nextNode },
                logs: this.appendLog(run, 'info', `「${task.nodeTitle}」${decision === 'approved' ? '已通过' : decision === 'rejected' ? '已退回' : '已提交'}`, task.nodeId),
            };
            this.deliverFromNode(nextRun, task.nodeId, output);
            await this.store.saveRun(nextRun);
            void this.enqueue(runId, () => this.drain(runId));
            return decidedTask;
        });
    }
    async receiveWait(runId, nodeId, payloadInput) {
        return this.enqueue(runId, async () => {
            const run = await this.requireRun(runId);
            if (isTerminalRun(run.status))
                throw new StudioEngineError('invalid-state', '运行已经结束');
            const wait = run.waits.find(entry => entry.nodeId === nodeId && entry.status === 'pending');
            if (wait === undefined)
                throw new StudioEngineError('not-found', '没有等待中的事件');
            const node = run.nodes[nodeId];
            if (node === undefined)
                throw new StudioEngineError('not-found', '节点不存在');
            const now = this.clock().toISOString();
            const payload = isRecord(payloadInput) ? payloadInput : {};
            const output = {
                ...safeMerge(run.nodeInputs[nodeId] ?? []),
                ...payload,
                eventKey: wait.eventKey,
                receivedAt: now,
            };
            const nextWait = { ...wait, status: 'received', receivedAt: now };
            const nextRun = {
                ...run,
                status: 'running',
                waits: run.waits.map(entry => entry.nodeId === nodeId ? nextWait : entry),
                nodes: {
                    ...run.nodes,
                    [nodeId]: {
                        ...node,
                        status: 'succeeded',
                        endedAt: now,
                        output,
                        logs: [...node.logs, `事件已到达：${wait.eventKey}`],
                    },
                },
                logs: this.appendLog(run, 'info', `事件「${wait.eventKey}」已到达`, nodeId),
            };
            this.deliverFromNode(nextRun, nodeId, output);
            await this.store.saveRun(nextRun);
            void this.enqueue(runId, () => this.drain(runId));
            return nextWait;
        });
    }
    async cancelRun(runId) {
        return this.enqueue(runId, async () => {
            const run = await this.requireRun(runId);
            if (isTerminalRun(run.status))
                return run;
            const now = this.clock().toISOString();
            const cancelled = {
                ...run,
                status: 'cancelled',
                endedAt: now,
                nodes: Object.fromEntries(Object.entries(run.nodes).map(([id, node]) => [
                    id,
                    node.status === 'succeeded' || node.status === 'failed' || node.status === 'skipped'
                        ? node
                        : { ...node, status: 'cancelled', endedAt: now },
                ])),
                tasks: run.tasks.map(task => task.status === 'pending'
                    ? { ...task, status: 'cancelled', decidedAt: now }
                    : task),
                waits: run.waits.map(wait => wait.status === 'pending'
                    ? { ...wait, status: 'cancelled' }
                    : wait),
                logs: this.appendLog(run, 'warn', '运行已取消'),
            };
            await this.store.saveRun(cancelled);
            return cancelled;
        });
    }
    async schedulerTick() {
        await this.store.ready();
        const now = Date.now();
        for (const workflow of this.store.listWorkflows()) {
            if (workflow.status !== 'published')
                continue;
            for (const node of workflow.nodes) {
                if (nodeTypeOf(node)?.mode !== 'schedule' || node.fields.enabled !== true)
                    continue;
                const minutes = Number(node.fields.everyMinutes);
                if (!Number.isFinite(minutes) || minutes < 1)
                    continue;
                const key = `${workflow.id}:${node.id}`;
                const interval = minutes * 60_000;
                const due = this.scheduleDue.get(key) ?? now + interval;
                if (now < due) {
                    this.scheduleDue.set(key, due);
                    continue;
                }
                this.scheduleDue.set(key, now + interval);
                const active = await this.store.activeRunForWorkflow(workflow.id);
                if (active !== undefined)
                    continue;
                try {
                    await this.startRun(workflow.id, {
                        triggerNodeId: node.id,
                        startPayload: { scheduledAt: new Date(now).toISOString() },
                    });
                }
                catch (error) {
                    this.log?.(error);
                }
            }
        }
    }
    async resumeInterruptedRuns() {
        const runs = await this.store.listRunRecords(500);
        for (const run of runs) {
            if (run.status !== 'running')
                continue;
            const nodes = Object.fromEntries(Object.entries(run.nodes).map(([id, node]) => [
                id,
                node.status === 'running'
                    ? {
                        ...node,
                        status: 'pending',
                        logs: [...node.logs, '服务重启，重新执行中断的节点'],
                    }
                    : node,
            ]));
            const next = {
                ...run,
                nodes,
                logs: this.appendLog(run, 'warn', '服务重启，已恢复中断的运行'),
            };
            await this.store.saveRun(next);
            void this.enqueue(run.id, () => this.drain(run.id));
        }
    }
    enqueue(runId, operation) {
        const previous = this.chains.get(runId) ?? Promise.resolve();
        const next = previous.then(operation, operation);
        const settled = next.then(() => undefined, () => undefined);
        this.chains.set(runId, settled);
        void settled.finally(() => {
            if (this.chains.get(runId) === settled)
                this.chains.delete(runId);
        });
        return next;
    }
    async drain(runId) {
        let run = await this.store.getRun(runId);
        if (run === undefined || isTerminalRun(run.status))
            return;
        let changed = false;
        for (;;) {
            if (isTerminalRun(run.status))
                break;
            const ready = run.graph.nodes.filter(node => this.isReady(run, node));
            if (ready.length === 0)
                break;
            for (const node of ready) {
                if (isTerminalRun(run.status))
                    break;
                const state = run.nodes[node.id];
                if (state === undefined || state.status !== 'pending')
                    continue;
                try {
                    await this.executeNode(run, node);
                }
                catch (error) {
                    const message = error instanceof Error ? error.message : String(error);
                    const failedRun = this.failNode(run, node.id, message);
                    run = failedRun;
                    changed = true;
                    break;
                }
                await this.store.saveRun(run);
                changed = true;
            }
        }
        if (!isTerminalRun(run.status)) {
            run = this.settle(run);
            changed = true;
        }
        if (changed)
            await this.store.saveRun(run);
    }
    isReady(run, node) {
        const state = run.nodes[node.id];
        if (state === undefined || state.status !== 'pending')
            return false;
        const type = nodeTypeOf(node);
        if (type === undefined)
            return false;
        if (type.category === 'source') {
            return (run.nodeInputs[node.id]?.length ?? 0) > 0;
        }
        const incoming = run.graph.edges.filter(edge => edge.to === node.id);
        if (incoming.length === 0)
            return false;
        const inputCount = run.nodeInputs[node.id]?.length ?? 0;
        if (type.id === 'control.parallel') {
            return incoming.every(edge => run.edgeStates[edge.id] !== 'pending') && inputCount > 0;
        }
        return inputCount > 0;
    }
    async executeNode(run, node) {
        const type = nodeTypeOf(node);
        if (type === undefined)
            throw new Error(`未知节点类型：${node.typeId}`);
        const now = this.clock().toISOString();
        const state = run.nodes[node.id];
        const inputs = run.nodeInputs[node.id] ?? [];
        run.nodes[node.id] = {
            ...state,
            status: 'running',
            attempts: state.attempts + 1,
            startedAt: state.startedAt ?? now,
            input: inputs.length === 1 ? inputs[0] : inputs,
            logs: [...state.logs, '开始执行'],
        };
        this.appendLogInPlace(run, 'info', `开始执行「${node.title}」`, node.id);
        if (type.category === 'source') {
            if (type.mode === 'file' || type.mode === 'http' || type.mode === 'dataset' || type.mode === 'sample') {
                const payload = await this.readSourceData(node, type.mode, safeMerge(inputs));
                this.completeNode(run, node.id, payload);
                return;
            }
            const payload = safeMerge(inputs);
            this.completeNode(run, node.id, payload);
            return;
        }
        if (type.primitive === 'event') {
            const eventKey = typeof node.fields.eventKey === 'string' ? node.fields.eventKey.trim() : '';
            if (eventKey === '')
                throw new Error('等待节点没有设置事件键');
            const wait = {
                nodeId: node.id,
                eventKey,
                status: 'pending',
                createdAt: now,
                receivedAt: null,
            };
            run.waits = [...run.waits, wait];
            run.nodes[node.id] = {
                ...run.nodes[node.id],
                status: 'awaiting-event',
                input: safeMerge(inputs),
            };
            run.status = 'awaiting-event';
            this.appendLogInPlace(run, 'info', `等待事件「${eventKey}」`, node.id);
            return;
        }
        if (type.primitive === 'router') {
            const merged = safeMerge(inputs);
            if (type.mode === 'all') {
                this.completeNode(run, node.id, merged);
                return;
            }
            const branches = parseBranches(node.fields.branches);
            let selected = branches.find(branch => branch.isDefault !== true && matchesBranch(merged, branch));
            if (selected === undefined)
                selected = branches.find(branch => branch.isDefault === true);
            if (selected === undefined)
                throw new Error('没有分支条件命中，也没有默认分支');
            const output = {
                ...merged,
                branch: selected.id,
                branchLabel: selected.label,
            };
            const nodeState = run.nodes[node.id];
            run.nodes[node.id] = {
                ...nodeState,
                status: 'succeeded',
                endedAt: this.clock().toISOString(),
                output,
                logs: [...nodeState.logs, `选择分支：${selected.label}`],
            };
            this.appendLogInPlace(run, 'info', `排他网关选择「${selected.label}」`, node.id);
            const outgoing = run.graph.edges.filter(edge => edge.from === node.id);
            for (const edge of outgoing) {
                if (edge.fromPort === `branch:${selected.id}`) {
                    this.deliverEdge(run, edge, output);
                }
                else {
                    this.killEdge(run, edge);
                }
            }
            return;
        }
        if (type.primitive === 'end') {
            const merged = safeMerge(inputs);
            this.completeNode(run, node.id, merged, false);
            if (node.fields.outcome === 'failure') {
                this.failRun(run, `结束节点「${node.title}」标记为失败`);
            }
            return;
        }
        if (type.primitive === 'human') {
            const task = this.createTask(run, node, type.mode === 'approval' ? 'approval' : 'input', inputs, now);
            run.tasks = [...run.tasks, task];
            run.nodes[node.id] = {
                ...run.nodes[node.id],
                status: 'awaiting-human',
                input: task.payload,
            };
            run.status = 'awaiting-human';
            this.appendLogInPlace(run, 'info', `已进入人工收件箱：${node.title}`, node.id);
            return;
        }
        if (type.primitive === 'agent') {
            const merged = safeMerge(inputs);
            const output = node.tool?.handler === 'agent'
                ? await this.executeCustomTool(node, merged)
                : await this.simulateAgent(node, merged);
            this.completeNode(run, node.id, output);
            return;
        }
        if (type.primitive === 'action') {
            const merged = safeMerge(inputs);
            const output = type.mode === 'export'
                ? await this.executeExport(run, node, merged)
                : type.mode === 'optimize'
                    ? await this.executeOptimize(node, merged)
                    : type.mode === 'recheck'
                        ? await this.executeRecheck(node, merged)
                        : type.mode === 'set'
                            ? this.executeSet(node, merged)
                            : node.tool === undefined
                                ? await this.executeAction(node, merged)
                                : await this.executeCustomTool(node, merged);
            if (node.tool?.handler === 'log' && typeof output.message === 'string') {
                this.appendLogInPlace(run, 'info', output.message, node.id);
            }
            this.completeNode(run, node.id, output);
            return;
        }
        throw new Error(`「${type.label}」尚未开放执行`);
    }
    async readSourceData(node, mode, input) {
        const data = this.data;
        if (data === undefined)
            throw new Error('数据存储未启用');
        if (mode === 'sample') {
            const rows = sampleQuoteRows();
            const requestedName = typeof node.fields.datasetName === 'string'
                ? node.fields.datasetName.trim()
                : '';
            const meta = await data.createDataset({
                name: requestedName || '货代报价示例',
                rows,
                format: 'json',
                source: 'sample:quotes',
                truncated: false,
            });
            return this.datasetPayload(meta);
        }
        if (mode === 'dataset') {
            const id = typeof node.fields.datasetId === 'string' ? node.fields.datasetId.trim() : '';
            if (id === '')
                throw new Error('数据源没有选择数据集');
            const meta = await data.getDataset(id);
            if (meta === undefined)
                throw new Error('数据集不存在或被删除');
            return this.datasetPayload(meta);
        }
        const format = node.fields.format === 'csv' || node.fields.format === 'json'
            ? node.fields.format
            : 'auto';
        const delimiter = typeof node.fields.delimiter === 'string' ? node.fields.delimiter : ',';
        const hasHeader = node.fields.hasHeader !== false;
        const configuredMax = Number(node.fields.maxRows);
        const maxRows = Math.min(data.rowLimit, Number.isFinite(configuredMax) && configuredMax > 0 ? configuredMax : 50_000);
        let text;
        let source;
        let defaultName;
        if (mode === 'file') {
            const file = node.fields.sourceFile;
            const fileId = isRecord(file) && typeof file.fileId === 'string' ? file.fileId : '';
            if (fileId === '')
                throw new Error('请先在检查器里上传数据文件');
            const stored = await data.getFile(fileId);
            if (stored === undefined)
                throw new Error('上传的数据文件不存在');
            text = stored.content.toString('utf8');
            source = `file:${stored.meta.name}`;
            defaultName = stored.meta.name;
        }
        else {
            const templateValues = { ...input, ...node.fields };
            const rawUrl = renderToolTemplate(typeof node.fields.url === 'string' ? node.fields.url : '', templateValues).trim();
            if (rawUrl === '')
                throw new Error('接口数据源没有 URL');
            let url;
            try {
                url = new URL(rawUrl);
            }
            catch {
                throw new Error('接口数据源的 URL 无效');
            }
            if (url.protocol !== 'http:' && url.protocol !== 'https:') {
                throw new Error('接口数据源只支持 http/https');
            }
            const timeoutMs = Math.max(1, Number(node.fields.timeoutSeconds) || 20) * 1_000;
            const response = await fetch(url, {
                method: 'GET',
                signal: AbortSignal.timeout(timeoutMs),
                redirect: 'follow',
            });
            if (!response.ok)
                throw new Error(`接口返回 HTTP ${response.status}`);
            text = await readLargeText(response, 20_000_000);
            source = `http:${url.toString()}`;
            defaultName = decodeURIComponent(url.pathname.split('/').pop() ?? '') || 'http-data';
        }
        let parsed;
        try {
            parsed = parseTabularText(text, {
                format,
                delimiter,
                hasHeader,
                maxRows,
                fileName: defaultName,
            });
        }
        catch (error) {
            throw new Error(`数据解析失败：${error instanceof Error ? error.message : String(error)}`);
        }
        if (parsed.rows.length === 0)
            throw new Error('数据源没有解析出任何数据行');
        const requestedName = renderToolTemplate(typeof node.fields.datasetName === 'string' ? node.fields.datasetName : '', { ...input, ...node.fields });
        const meta = await data.createDataset({
            name: requestedName.trim() || defaultName,
            rows: parsed.rows,
            format: parsed.format,
            source,
            truncated: parsed.truncated,
        });
        return this.datasetPayload(meta);
    }
    datasetPayload(meta) {
        return {
            dataset: meta,
            datasetId: meta.id,
            datasetName: meta.name,
            rowCount: meta.rowCount,
            columns: meta.columns,
        };
    }
    executeSet(node, input) {
        const name = typeof node.fields.name === 'string' ? node.fields.name.trim() : '';
        if (!/^[A-Za-z0-9_.-]{1,80}$/.test(name))
            throw new Error('变量名无效');
        const value = renderToolTemplate(typeof node.fields.value === 'string' ? node.fields.value : '', { ...input, ...node.fields });
        const variables = isRecord(input.vars) ? input.vars : {};
        return {
            ...input,
            vars: { ...variables, [name]: value },
        };
    }
    async executeOptimize(node, input) {
        const dataset = input.dataset;
        if (!isDatasetMeta(dataset) || this.data === undefined) {
            throw new Error('择优需要上游数据集');
        }
        const rows = await this.data.readDatasetRows(dataset.id);
        const ranking = scoreQuotes(rows, quoteWeights(node));
        const best = ranking[0];
        if (best === undefined)
            throw new Error('报价数据集为空');
        return {
            ...input,
            dataset,
            best,
            ranking: ranking.slice(0, 20),
            quoteCount: rows.length,
            policy: 'cost_transit_reliability',
        };
    }
    async executeRecheck(node, input) {
        const dataset = input.dataset;
        if (!isDatasetMeta(dataset) || this.data === undefined) {
            throw new Error('复核需要上游数据集');
        }
        const rows = await this.data.readDatasetRows(dataset.id);
        const previous = isRecord(input.best) ? input.best : undefined;
        const previousId = typeof previous?.forwarder === 'string' ? previous.forwarder : '';
        const simulateChange = node.fields.simulateChange === true;
        const changePercent = Math.max(0, Math.min(80, Number(node.fields.changePercent) || 0));
        const adjusted = simulateChange
            ? rows.map(row => {
                const forwarder = String(row.forwarder ?? '');
                if (forwarder === previousId)
                    return row;
                const freight = Number(row.freight);
                const surcharge = Number(row.surcharge);
                if (!Number.isFinite(freight) || !Number.isFinite(surcharge))
                    return row;
                const factor = 1 - changePercent / 100;
                return {
                    ...row,
                    freight: Math.round(freight * factor),
                    surcharge: Math.round(surcharge * factor),
                };
            })
            : rows;
        const ranking = scoreQuotes(adjusted, quoteWeights(node));
        const best = ranking[0];
        if (best === undefined)
            throw new Error('报价数据集为空');
        const changed = previousId !== '' && best.forwarder !== previousId;
        return {
            ...input,
            dataset,
            best,
            ranking: ranking.slice(0, 20),
            previousBest: previous,
            stillBest: !changed,
            changed,
            changePercent: simulateChange ? changePercent : 0,
            reason: changed
                ? `信息变动后 ${best.forwarder} 的综合评分更低，需要更新方案。`
                : '按当前权重复核，原方案仍为最优。',
        };
    }
    async executeExport(run, node, input) {
        const data = this.data;
        if (data === undefined)
            throw new Error('数据存储未启用');
        const dataset = input.dataset;
        if (!isDatasetMeta(dataset))
            throw new Error('上游没有可导出的数据集');
        const rows = await data.readDatasetRows(dataset.id);
        const format = node.fields.format === 'json' ? 'json' : 'csv';
        const requested = renderToolTemplate(typeof node.fields.fileName === 'string' ? node.fields.fileName : '', { ...input, ...node.fields }).trim();
        const fileName = ensureExtension(requested || `dataset.${format}`, format);
        const includeContext = node.fields.includeContext === true;
        const content = format === 'json'
            ? `${JSON.stringify(includeContext
                ? {
                    dataset,
                    rows,
                    context: Object.fromEntries(Object.entries(input).filter(([key]) => key !== 'dataset')),
                }
                : rows, null, 2)}\n`
            : rowsToCsv(rows, dataset.columns);
        const artifact = await data.writeArtifact(run.id, fileName, content, format === 'json' ? 'application/json; charset=utf-8' : 'text/csv; charset=utf-8');
        return {
            dataset,
            artifact,
            exportedRows: rows.length,
        };
    }
    completeNode(run, nodeId, result, propagate = true) {
        const state = run.nodes[nodeId];
        const input = state.input;
        const output = {
            ...safeMerge([input]),
            ...result,
        };
        run.nodes[nodeId] = {
            ...state,
            status: 'succeeded',
            endedAt: this.clock().toISOString(),
            output,
            logs: [...state.logs, '执行完成'],
        };
        this.appendLogInPlace(run, 'info', '执行完成', nodeId);
        if (propagate)
            this.deliverFromNode(run, nodeId, output);
        run.status = 'running';
    }
    deliverFromNode(run, nodeId, output) {
        for (const edge of run.graph.edges) {
            if (edge.from !== nodeId)
                continue;
            this.deliverEdge(run, edge, output);
        }
    }
    deliverEdge(run, edge, payload) {
        if (run.edgeStates[edge.id] !== 'pending')
            return;
        run.edgeStates[edge.id] = 'delivered';
        const inputs = run.nodeInputs[edge.to] ?? [];
        run.nodeInputs[edge.to] = [...inputs, payload];
        const target = run.graph.nodes.find(node => node.id === edge.to);
        if (target === undefined)
            return;
        const incoming = run.graph.edges.filter(candidate => candidate.to === target.id);
        if (incoming.length > 0 && incoming.every(candidate => run.edgeStates[candidate.id] === 'dead')) {
            this.skipNode(run, target.id);
        }
    }
    killEdge(run, edge) {
        if (run.edgeStates[edge.id] !== 'pending')
            return;
        run.edgeStates[edge.id] = 'dead';
        const target = run.graph.nodes.find(node => node.id === edge.to);
        if (target === undefined)
            return;
        const incoming = run.graph.edges.filter(candidate => candidate.to === target.id);
        if (incoming.length > 0 && incoming.every(candidate => run.edgeStates[candidate.id] === 'dead')) {
            this.skipNode(run, target.id);
        }
    }
    skipNode(run, nodeId) {
        const state = run.nodes[nodeId];
        if (state === undefined || state.status !== 'pending')
            return;
        run.nodes[nodeId] = {
            ...state,
            status: 'skipped',
            endedAt: this.clock().toISOString(),
            logs: [...state.logs, '分支未选中，已跳过'],
        };
        this.appendLogInPlace(run, 'info', '分支未选中，已跳过', nodeId);
        for (const edge of run.graph.edges) {
            if (edge.from === nodeId)
                this.killEdge(run, edge);
        }
    }
    createTask(run, node, mode, inputs, now) {
        const instructions = typeof node.fields.instructions === 'string'
            ? node.fields.instructions
            : '';
        const form = parseFormFields(node.fields.formFields);
        const payload = safeMerge(inputs);
        return {
            id: `task-${this.idFactory()}`,
            runId: run.id,
            workflowId: run.workflowId,
            workflowName: run.workflowName,
            nodeId: node.id,
            nodeTitle: node.title,
            mode,
            instructions,
            form,
            payload,
            status: 'pending',
            values: null,
            note: '',
            createdAt: now,
            decidedAt: null,
        };
    }
    normalizeTaskValues(task, value) {
        const input = isRecord(value) ? value : {};
        const values = {};
        const allowed = task.form.length > 0
            ? new Set(task.form.map(field => field.key))
            : undefined;
        for (const [key, entry] of Object.entries(input)) {
            if (DANGEROUS_KEYS.has(key))
                continue;
            if (allowed !== undefined && !allowed.has(key))
                continue;
            values[key] = typeof entry === 'string' ? entry.slice(0, 20_000) : entry;
        }
        const missing = task.form
            .filter(field => field.required === true)
            .filter(field => {
            const entry = values[field.key];
            return entry === undefined
                || entry === null
                || (typeof entry === 'string' && entry.trim() === '');
        })
            .map(field => field.label);
        if (missing.length > 0) {
            throw new StudioEngineError('invalid-input', '表单还有必填项未填写', missing);
        }
        return values;
    }
    async simulateAgent(node, input) {
        if (this.agentDelayMs > 0)
            await sleep(this.agentDelayMs);
        if (node.typeId === 'trade.quote') {
            const quantity = Number(input.quantity);
            const count = Math.max(2, Math.min(5, Number(node.fields.candidateCount) || 3));
            const carriers = ['HANJIN', 'SINOKOR', 'KMTC', 'COSCO', 'ONE'];
            const quotes = Array.from({ length: count }, (_, index) => {
                const base = 1820 + (Number.isFinite(quantity) ? quantity % 9 : index) * 35;
                const freight = Math.round(base + index * 46);
                const surcharge = 120 + index * 18;
                return {
                    id: `quote-${index + 1}`,
                    carrier: carriers[index] ?? `CARRIER-${index + 1}`,
                    freight,
                    surcharge,
                    total: freight + surcharge,
                    transitDays: 5 + index,
                    currency: 'USD',
                };
            });
            const recommended = [...quotes].sort((a, b) => a.total - b.total)[0];
            return {
                simulated: true,
                agent: 'local-simulator',
                quotes,
                recommended,
                summary: `已比较 ${quotes.length} 家货代，模拟推荐 ${recommended?.carrier ?? '—'}（合计 USD ${recommended?.total ?? '—'}）。真实报价需接入货代系统。`,
            };
        }
        const prompt = typeof node.fields.prompt === 'string' ? node.fields.prompt : '';
        return {
            simulated: true,
            agent: 'local-simulator',
            text: `模拟 Agent 已完成：${clip(prompt, 160) || node.title}`,
        };
    }
    async executeCustomTool(node, input) {
        const tool = node.tool;
        if (tool === undefined)
            throw new Error('节点缺少自定义工具定义');
        const values = { ...input, ...node.fields };
        const base = {
            tool: tool.name,
            toolId: tool.id,
            handler: tool.handler,
            params: node.fields,
        };
        if (tool.handler === 'agent') {
            if (this.agentDelayMs > 0)
                await sleep(this.agentDelayMs);
            const prompt = renderToolTemplate(tool.promptTemplate, values) || tool.name;
            return {
                ...base,
                prompt,
                simulated: true,
                text: `模拟自定义工具「${tool.name}」已完成：${clip(prompt, 180)}`,
            };
        }
        if (tool.handler === 'http') {
            const method = tool.method;
            const rawUrl = renderToolTemplate(tool.urlTemplate, values).trim();
            if (rawUrl === '')
                throw new Error(`工具「${tool.name}」没有生成 URL`);
            let url;
            try {
                url = new URL(rawUrl);
            }
            catch {
                throw new Error(`工具「${tool.name}」生成的 URL 无效`);
            }
            if (url.protocol !== 'http:' && url.protocol !== 'https:') {
                throw new Error('自定义 HTTP 工具只支持 http/https');
            }
            if (tool.dryRun !== false) {
                return {
                    ...base,
                    dryRun: true,
                    method,
                    url: url.toString(),
                    note: `${toolHandlerLabel(tool.handler)}：试运行，没有发送真实请求`,
                };
            }
            const renderedBody = renderToolTemplate(tool.bodyTemplate, values);
            const body = renderedBody.trim() === '' ? undefined : renderedBody;
            const response = await fetch(url, {
                method,
                ...(body === undefined ? {} : { body }),
                headers: body === undefined ? {} : { 'content-type': 'application/json; charset=utf-8' },
                signal: AbortSignal.timeout(15_000),
                redirect: 'follow',
            });
            const text = await readBoundedText(response);
            if (!response.ok) {
                throw new Error(`工具「${tool.name}」HTTP ${response.status}：${text.slice(0, 500)}`);
            }
            return {
                ...base,
                dryRun: false,
                status: response.status,
                ok: response.ok,
                body: text,
                url: url.toString(),
            };
        }
        const message = renderToolTemplate(tool.messageTemplate, values)
            || `${tool.name} 已执行`;
        return {
            ...base,
            recorded: true,
            message,
            recordedAt: this.clock().toISOString(),
        };
    }
    async executeAction(node, input) {
        if (node.fields.dryRun === undefined && node.typeId === 'action.http') {
            node = { ...node, fields: { ...node.fields, dryRun: true } };
        }
        if (node.typeId === 'action.http') {
            const method = typeof node.fields.method === 'string' ? node.fields.method : 'POST';
            const templateValues = { ...input, ...node.fields };
            const rawUrl = renderToolTemplate(typeof node.fields.url === 'string' ? node.fields.url : '', templateValues).trim();
            if (rawUrl === '')
                throw new Error('HTTP 动作缺少 URL');
            let url;
            try {
                url = new URL(rawUrl);
            }
            catch {
                throw new Error('HTTP 动作的 URL 无效');
            }
            if (url.protocol !== 'http:' && url.protocol !== 'https:') {
                throw new Error('HTTP 动作只支持 http/https');
            }
            if (node.fields.dryRun !== false) {
                return {
                    dryRun: true,
                    method,
                    url: url.toString(),
                    note: '试运行：没有发送真实请求',
                };
            }
            const bodyTemplate = typeof node.fields.body === 'string' ? node.fields.body : '';
            const renderedBody = renderToolTemplate(bodyTemplate, { ...input, ...node.fields });
            const body = renderedBody.trim() !== '' ? renderedBody : undefined;
            const timeoutMs = Math.max(1, Number(node.fields.timeoutSeconds) || 15) * 1_000;
            const response = await fetch(url, {
                method,
                ...(body === undefined ? {} : { body }),
                headers: body === undefined ? {} : { 'content-type': 'application/json; charset=utf-8' },
                signal: AbortSignal.timeout(timeoutMs),
                redirect: 'follow',
            });
            const text = await readBoundedText(response);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} ${response.statusText}：${text.slice(0, 500)}`);
            }
            return {
                dryRun: false,
                status: response.status,
                ok: response.ok,
                body: text,
                url: url.toString(),
            };
        }
        const message = typeof node.fields.message === 'string'
            ? node.fields.message
            : `${node.title} 已记录`;
        const level = node.fields.level === 'warn' ? 'warn' : 'info';
        return {
            recorded: true,
            message,
            level,
            inputKeys: Object.keys(input),
            recordedAt: this.clock().toISOString(),
        };
    }
    failNode(run, nodeId, message) {
        const node = run.nodes[nodeId];
        if (node !== undefined) {
            run.nodes[nodeId] = {
                ...node,
                status: 'failed',
                endedAt: this.clock().toISOString(),
                error: message,
                logs: [...node.logs, `失败：${message}`],
            };
        }
        this.appendLogInPlace(run, 'error', `节点执行失败：${message}`, nodeId);
        this.failRun(run, message);
        return run;
    }
    failRun(run, message) {
        if (isTerminalRun(run.status))
            return;
        const now = this.clock().toISOString();
        run.status = 'failed';
        run.endedAt = now;
        for (const [id, node] of Object.entries(run.nodes)) {
            if (node.status === 'running' || node.status === 'awaiting-human'
                || node.status === 'awaiting-event' || node.status === 'pending') {
                run.nodes[id] = { ...node, status: 'cancelled', endedAt: now };
            }
        }
        run.tasks = run.tasks.map(task => task.status === 'pending'
            ? { ...task, status: 'cancelled', decidedAt: now }
            : task);
        run.waits = run.waits.map(wait => wait.status === 'pending'
            ? { ...wait, status: 'cancelled' }
            : wait);
        this.appendLogInPlace(run, 'error', `运行失败：${message}`);
    }
    settle(run) {
        if (isTerminalRun(run.status))
            return run;
        const pendingTasks = run.tasks.filter(task => task.status === 'pending').length;
        const pendingWaits = run.waits.filter(wait => wait.status === 'pending').length;
        const active = Object.values(run.nodes).filter(node => node.status === 'running' || node.status === 'awaiting-human' || node.status === 'awaiting-event');
        const pending = Object.values(run.nodes).filter(node => node.status === 'pending');
        if (pendingTasks > 0) {
            run.status = 'awaiting-human';
            return run;
        }
        if (pendingWaits > 0) {
            run.status = 'awaiting-event';
            return run;
        }
        if (active.length > 0) {
            run.status = 'running';
            return run;
        }
        if (pending.length > 0) {
            const titles = pending.slice(0, 4).map(node => {
                const graphNode = run.graph.nodes.find(entry => entry.id === node.id);
                return graphNode?.title ?? node.id;
            });
            this.failRun(run, `流程无法继续，停在：${titles.join('、')}`);
            return run;
        }
        const ended = Object.entries(run.nodes).filter(([, node]) => node.status === 'succeeded'
            && run.graph.nodes.find(graphNode => graphNode.id === node.id && nodeTypeOf(graphNode)?.primitive === 'end'));
        if (ended.length > 0) {
            run.status = 'completed';
            run.endedAt = this.clock().toISOString();
            this.appendLogInPlace(run, 'info', '运行完成');
            return run;
        }
        this.failRun(run, '流程没有到达结束节点');
        return run;
    }
    appendLog(run, level, text, nodeId) {
        const entry = {
            at: this.clock().toISOString(),
            level,
            text,
            ...(nodeId === undefined ? {} : { nodeId }),
        };
        return [...run.logs, entry].slice(-400);
    }
    appendLogInPlace(run, level, text, nodeId) {
        run.logs = this.appendLog(run, level, text, nodeId);
    }
    async requireRun(runId) {
        const run = await this.store.getRun(runId);
        if (run === undefined)
            throw new StudioEngineError('not-found', '运行不存在');
        return run;
    }
}
