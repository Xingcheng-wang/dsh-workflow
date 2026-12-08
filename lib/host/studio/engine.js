import { randomUUID } from 'node:crypto';
import { extractJsonObject } from '../discovery/llm-parser.js';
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
const MAX_CALL_DEPTH = 8;
const MAX_FOREACH_ITEMS = 200;
function getChildRunId(output) {
    if (!isRecord(output))
        return undefined;
    if (typeof output.childRunId === 'string' && output.childRunId !== '')
        return output.childRunId;
    if (isRecord(output.loop) && typeof output.loop.childRunId === 'string'
        && output.loop.childRunId !== '')
        return output.loop.childRunId;
    return undefined;
}
function getLoopState(output) {
    if (!isRecord(output) || !isRecord(output.loop))
        return undefined;
    const loop = output.loop;
    if (!Array.isArray(loop.items) || !isRecord(loop.input)
        || typeof loop.itemKey !== 'string' || typeof loop.targetWorkflowId !== 'string'
        || !Number.isInteger(loop.index) || !Array.isArray(loop.results))
        return undefined;
    return {
        items: loop.items,
        input: loop.input,
        itemKey: loop.itemKey,
        index: Number(loop.index),
        results: loop.results,
        targetWorkflowId: loop.targetWorkflowId,
        ...(typeof loop.childRunId === 'string' ? { childRunId: loop.childRunId } : {}),
    };
}
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_TASK_NOTE = 4_000;
function isAgentQuestionTask(task) {
    return isRecord(task.payload) && task.payload.kind === 'agent-question';
}
function handoffFields(value) {
    const raw = typeof value === 'string' ? value : '';
    return [...new Set(raw.split(/[,，\s]+/u)
            .map(field => field.trim())
            .filter(field => /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(field)))]
        .slice(0, 24);
}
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
    agentRunner;
    agentTimeoutMs;
    schedulerMs;
    log;
    chains = new Map();
    runAborts = new Map();
    cancelRequested = new Set();
    pendingQuestions = new Map();
    scheduleDue = new Map();
    scheduler;
    started = false;
    constructor(options) {
        this.store = options.store;
        this.data = options.data;
        this.clock = options.now ?? (() => new Date());
        this.idFactory = options.idFactory ?? (() => randomUUID());
        this.agentDelayMs = Math.max(0, Math.min(options.agentDelayMs ?? 420, 5_000));
        this.agentRunner = options.agentRunner;
        this.agentTimeoutMs = Math.max(5_000, Math.min(options.agentTimeoutMs ?? 300_000, 30 * 60_000));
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
        const workflow = this.store.getWorkflow(workflowId, options.accountId);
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
            accountId: workflow.accountId,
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
            ...(options.parentRunId === undefined ? {} : { parentRunId: options.parentRunId }),
            ...(options.parentNodeId === undefined ? {} : { parentNodeId: options.parentNodeId }),
            ...(options.parentIteration === undefined ? {} : { parentIteration: options.parentIteration }),
            depth: options.depth ?? 0,
            callStack: [...(options.callStack ?? [workflow.id])],
            createdAt: now,
            startedAt: now,
            endedAt: null,
        };
        this.runAborts.set(run.id, new AbortController());
        await this.store.createRun(run);
        if (options.deferDrain !== true) {
            void this.enqueue(runId, () => this.drain(runId));
        }
        return run;
    }
    async startByEvent(eventKey, payload, accountId) {
        await this.store.ready();
        const workflows = await this.store.findEventWorkflows(eventKey, accountId);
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
                    ...(accountId === undefined ? {} : { accountId }),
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
        const pendingQuestion = this.pendingQuestions.get(taskId);
        if (pendingQuestion !== undefined) {
            if (pendingQuestion.run.id !== runId) {
                throw new StudioEngineError('invalid-input', 'Agent 提问不属于该运行');
            }
            return this.answerAgentQuestion(pendingQuestion, decision, valuesInput, noteInput);
        }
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
    async receiveWait(runId, nodeId, payloadInput, simulated = false) {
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
                ...(simulated ? { simulated: true } : {}),
            };
            const nextWait = {
                ...wait,
                status: 'received',
                receivedAt: now,
                ...(simulated ? { simulated: true } : {}),
            };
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
                        logs: [...node.logs, simulated ? `模拟事件已送达：${wait.eventKey}` : `事件已到达：${wait.eventKey}`],
                    },
                },
                logs: this.appendLog(run, simulated ? 'warn' : 'info', simulated ? `模拟事件「${wait.eventKey}」已送达` : `事件「${wait.eventKey}」已到达`, nodeId),
            };
            this.deliverFromNode(nextRun, nodeId, output);
            await this.store.saveRun(nextRun);
            void this.enqueue(runId, () => this.drain(runId));
            return nextWait;
        });
    }
    async cancelRun(runId) {
        this.cancelRequested.add(runId);
        this.rejectAgentQuestions(runId, '运行已取消');
        this.runAborts.get(runId)?.abort(new Error('运行已取消'));
        return this.enqueue(runId, async () => {
            const run = await this.requireRun(runId);
            if (isTerminalRun(run.status)) {
                this.cleanupRunState(runId);
                return run;
            }
            const cancelled = this.cancelledRun(run);
            await this.store.saveRun(cancelled);
            await this.cancelChildRuns(cancelled);
            await this.resumeParent(cancelled);
            this.cleanupRunState(runId);
            return cancelled;
        });
    }
    cancelledRun(run) {
        const now = this.clock().toISOString();
        return {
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
    }
    cleanupRunState(runId) {
        this.runAborts.delete(runId);
        this.cancelRequested.delete(runId);
    }
    async resumeParent(child) {
        if (child.parentRunId === undefined || child.parentNodeId === undefined)
            return;
        const parent = await this.store.getRun(child.parentRunId);
        if (parent === undefined || isTerminalRun(parent.status))
            return;
        const graphNode = parent.graph.nodes.find(node => node.id === child.parentNodeId);
        if (graphNode === undefined)
            return;
        const type = nodeTypeOf(graphNode);
        if (type === undefined)
            return;
        const state = parent.nodes[graphNode.id];
        if (state === undefined || state.status !== 'running')
            return;
        if (getChildRunId(state.output) !== child.id)
            return;
        let waitForChild = false;
        try {
            if (type.id === 'control.subflow') {
                this.resumeSubflow(parent, graphNode, state, child);
            }
            else if (type.id === 'control.foreach') {
                waitForChild = await this.resumeForeach(parent, graphNode, state, child);
            }
            else {
                return;
            }
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.failNode(parent, graphNode.id, message);
        }
        await this.store.saveRun(parent);
        if (!waitForChild && !isTerminalRun(parent.status)) {
            void this.enqueue(parent.id, () => this.drain(parent.id));
        }
    }
    resumeSubflow(parent, node, state, child) {
        if (child.status !== 'completed') {
            this.failNode(parent, node.id, this.childFailure(child));
            return;
        }
        this.completeNode(parent, node.id, this.childResult(child));
        const current = parent.nodes[node.id];
        parent.nodes[node.id] = {
            ...current,
            logs: [...current.logs, `子流程完成：${child.workflowName}`],
        };
    }
    async resumeForeach(parent, node, state, child) {
        const loop = getLoopState(state.output);
        if (loop === undefined || loop.childRunId !== child.id)
            return true;
        if (child.status !== 'completed') {
            this.failNode(parent, node.id, this.childFailure(child));
            return false;
        }
        const results = [
            ...loop.results,
            {
                index: loop.index,
                item: loop.items[loop.index],
                result: this.childResult(child),
            },
        ];
        const nextIndex = loop.index + 1;
        if (nextIndex >= loop.items.length) {
            this.completeNode(parent, node.id, {
                ...loop.input,
                iterations: results.length,
                results,
                targetWorkflowId: loop.targetWorkflowId,
            });
            const current = parent.nodes[node.id];
            parent.nodes[node.id] = {
                ...current,
                logs: [...current.logs, `循环完成：${results.length} 项`],
            };
            return false;
        }
        const target = this.store.getWorkflow(loop.targetWorkflowId, parent.accountId);
        if (target === undefined || target.status !== 'published') {
            throw new Error('循环目标的子流程不存在或不再发布');
        }
        const nextLoop = {
            ...loop,
            index: nextIndex,
            results,
        };
        const nextChild = await this.startChildRun(parent, node, target, this.foreachPayload(nextLoop, nextIndex), nextIndex);
        parent.nodes[node.id] = {
            ...state,
            status: 'running',
            output: {
                loop: { ...nextLoop, childRunId: nextChild.id },
                childRunId: nextChild.id,
                childWorkflowId: target.id,
                childWorkflowName: target.name,
                childStatus: nextChild.status,
            },
        };
        this.triggerChildRun(nextChild.id);
        return true;
    }
    childResult(child) {
        const outputs = child.graph.nodes
            .filter(node => nodeTypeOf(node)?.primitive === 'end')
            .map(node => child.nodes[node.id])
            .filter((node) => node !== undefined && node.status === 'succeeded')
            .map(node => node.output)
            .filter(isRecord);
        return {
            ...safeMerge(outputs),
            childRunId: child.id,
            childWorkflowId: child.workflowId,
            childWorkflowName: child.workflowName,
            childStatus: child.status,
        };
    }
    childFailure(child) {
        const failed = Object.values(child.nodes)
            .find(node => node.status === 'failed' && node.error !== null);
        return failed?.error
            ?? `子流程「${child.workflowName}」${child.status === 'cancelled' ? '已取消' : '执行失败'}`;
    }
    async cancelChildRuns(run) {
        const ids = new Set();
        for (const node of Object.values(run.nodes)) {
            const childRunId = getChildRunId(node.output);
            if (childRunId !== undefined && childRunId !== run.id)
                ids.add(childRunId);
        }
        for (const childRunId of ids) {
            try {
                await this.cancelRun(childRunId);
            }
            catch (error) {
                this.log?.(error);
            }
        }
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
            if (run.status === 'awaiting-human' && run.tasks.some(task => task.status === 'pending' && isAgentQuestionTask(task))) {
                const now = this.clock().toISOString();
                const next = {
                    ...run,
                    status: 'failed',
                    endedAt: now,
                    tasks: run.tasks.map(task => task.status === 'pending' && isAgentQuestionTask(task)
                        ? { ...task, status: 'cancelled', decidedAt: now }
                        : task),
                    nodes: Object.fromEntries(Object.entries(run.nodes).map(([id, node]) => [
                        id,
                        node.status === 'running'
                            ? {
                                ...node,
                                status: 'failed',
                                endedAt: now,
                                error: '服务重启后 Agent 提问会话已丢失',
                            }
                            : node,
                    ])),
                    logs: this.appendLog(run, 'error', '服务重启，Agent 提问无法恢复，运行已失败'),
                };
                await this.store.saveRun(next);
                continue;
            }
            if (run.status !== 'running')
                continue;
            const nodes = Object.fromEntries(Object.entries(run.nodes).map(([id, node]) => {
                if (node.status !== 'running')
                    return [id, node];
                const graphNode = run.graph.nodes.find(entry => entry.id === id);
                const type = graphNode === undefined ? undefined : nodeTypeOf(graphNode);
                if ((type?.id === 'control.subflow' || type?.id === 'control.foreach')
                    && getChildRunId(node.output) !== undefined) {
                    return [id, node];
                }
                return [id, {
                        ...node,
                        status: 'pending',
                        logs: [...node.logs, '服务重启，重新执行中断的节点'],
                    }];
            }));
            const next = {
                ...run,
                nodes,
                logs: this.appendLog(run, 'warn', '服务重启，已恢复中断的运行'),
            };
            await this.store.saveRun(next);
            if (!this.runAborts.has(run.id))
                this.runAborts.set(run.id, new AbortController());
            void this.enqueue(run.id, () => this.drain(run.id));
        }
        for (const run of runs) {
            if (isTerminalRun(run.status) && run.parentRunId !== undefined) {
                await this.resumeParent(run);
            }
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
        let waitingForChild = false;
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
                    const skipSave = await this.executeNode(run, node);
                    if (skipSave === true) {
                        waitingForChild = true;
                        break;
                    }
                }
                catch (error) {
                    if (this.cancelRequested.has(run.id)) {
                        const cancelled = this.cancelledRun(run);
                        await this.store.saveRun(cancelled);
                        await this.cancelChildRuns(cancelled);
                        await this.resumeParent(cancelled);
                        this.cleanupRunState(run.id);
                        return;
                    }
                    const message = error instanceof Error ? error.message : String(error);
                    const failedRun = this.failNode(run, node.id, message);
                    run = failedRun;
                    changed = true;
                    break;
                }
                await this.store.saveRun(run);
                changed = true;
            }
            if (waitingForChild)
                break;
        }
        if (waitingForChild)
            return;
        if (!isTerminalRun(run.status)) {
            run = this.settle(run);
            changed = true;
        }
        if (changed)
            await this.store.saveRun(run);
        if (isTerminalRun(run.status)) {
            await this.resumeParent(run);
            this.cleanupRunState(run.id);
        }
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
        // Persist the running state before awaiting slow work so the canvas and
        // progress band show the current node instead of the previous snapshot.
        await this.store.saveRun(run);
        if (type.category === 'source') {
            if (type.mode === 'file' || type.mode === 'http' || type.mode === 'dataset' || type.mode === 'sample') {
                const payload = await this.readSourceData(node, type.mode, safeMerge(inputs), run.accountId);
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
        if (type.id === 'control.subflow') {
            return this.executeSubflow(run, node, inputs);
        }
        if (type.id === 'control.foreach') {
            return this.executeForeach(run, node, inputs);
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
            if (node.tool?.handler === 'agent') {
                this.completeNode(run, node.id, await this.executeCustomTool(run, node, merged));
                return;
            }
            const output = node.typeId === 'trade.quote'
                ? await this.simulateQuoteAgent(node, merged)
                : await this.executeAgentNode(run, node, merged);
            if (output.simulated === true) {
                this.appendLogInPlace(run, 'warn', '模拟报价：未调用真实模型或货代系统', node.id);
            }
            this.completeNode(run, node.id, output);
            return;
        }
        if (type.primitive === 'action') {
            const merged = safeMerge(inputs);
            const output = type.mode === 'export'
                ? await this.executeExport(run, node, merged)
                : type.mode === 'optimize'
                    ? await this.executeOptimize(node, merged, run.accountId)
                    : type.mode === 'recheck'
                        ? await this.executeRecheck(node, merged, run.accountId)
                        : type.mode === 'set'
                            ? this.executeSet(node, merged)
                            : node.tool === undefined
                                ? await this.executeAction(node, merged)
                                : await this.executeCustomTool(run, node, merged);
            if (node.tool?.handler === 'log' && typeof output.message === 'string') {
                this.appendLogInPlace(run, 'info', output.message, node.id);
            }
            if (output.dryRun === true) {
                this.appendLogInPlace(run, 'warn', '试运行：没有发送真实请求', node.id);
            }
            this.completeNode(run, node.id, output);
            return;
        }
        throw new Error(`「${type.label}」尚未开放执行`);
    }
    async executeSubflow(run, node, inputs) {
        const target = this.resolveChildTarget(run, node);
        const input = safeMerge(inputs);
        const child = await this.startChildRun(run, node, target, input, 0);
        const state = run.nodes[node.id];
        run.nodes[node.id] = {
            ...state,
            status: 'running',
            output: {
                childRunId: child.id,
                childWorkflowId: target.id,
                childWorkflowName: target.name,
                childStatus: child.status,
            },
        };
        await this.store.saveRun(run);
        this.triggerChildRun(child.id);
        return true;
    }
    async executeForeach(run, node, inputs) {
        const target = this.resolveChildTarget(run, node);
        const input = safeMerge(inputs);
        const allItems = await this.readCollection(node, input, run.accountId);
        const maxItems = Math.max(1, Math.min(MAX_FOREACH_ITEMS, Number(node.fields.maxItems) || 50));
        const items = allItems.slice(0, maxItems);
        const itemKey = typeof node.fields.itemKey === 'string' && node.fields.itemKey.trim() !== ''
            ? node.fields.itemKey.trim()
            : 'item';
        if (!/^[A-Za-z_][A-Za-z0-9_.-]{0,59}$/.test(itemKey)) {
            throw new Error('单项变量名无效');
        }
        if (items.length === 0) {
            this.completeNode(run, node.id, {
                ...input,
                iterations: 0,
                results: [],
                targetWorkflowId: target.id,
                truncated: allItems.length > items.length,
            });
            return false;
        }
        const loop = {
            items,
            input,
            itemKey,
            index: 0,
            results: [],
            targetWorkflowId: target.id,
        };
        const child = await this.startChildRun(run, node, target, this.foreachPayload(loop, 0), 0);
        const state = run.nodes[node.id];
        run.nodes[node.id] = {
            ...state,
            status: 'running',
            output: {
                loop: { ...loop, childRunId: child.id },
                childRunId: child.id,
                childWorkflowId: target.id,
                childWorkflowName: target.name,
                childStatus: child.status,
            },
        };
        await this.store.saveRun(run);
        this.triggerChildRun(child.id);
        return true;
    }
    resolveChildTarget(run, node) {
        const workflowId = typeof node.fields.workflowId === 'string'
            ? node.fields.workflowId.trim()
            : '';
        if (workflowId === '')
            throw new Error('请选择已发布的子流程');
        const target = this.store.getWorkflow(workflowId, run.accountId);
        if (target === undefined)
            throw new Error('子流程不存在或不属于当前账户');
        if (target.status !== 'published')
            throw new Error('子流程目标必须先发布');
        const callStack = run.callStack ?? [run.workflowId];
        if (callStack.includes(target.id)) {
            throw new Error(`子流程调用出现循环：${target.name}`);
        }
        if ((run.depth ?? 0) + 1 > MAX_CALL_DEPTH) {
            throw new Error(`子流程嵌套超过 ${MAX_CALL_DEPTH} 层`);
        }
        return target;
    }
    async startChildRun(parent, node, target, payload, iteration) {
        return this.startRun(target.id, {
            accountId: parent.accountId,
            startPayload: payload,
            requireNoActiveRun: false,
            parentRunId: parent.id,
            parentNodeId: node.id,
            parentIteration: iteration,
            depth: (parent.depth ?? 0) + 1,
            callStack: [...(parent.callStack ?? [parent.workflowId]), target.id],
            deferDrain: true,
        });
    }
    triggerChildRun(childRunId) {
        void this.enqueue(childRunId, () => this.drain(childRunId));
    }
    async readCollection(node, input, accountId) {
        const expression = typeof node.fields.collection === 'string'
            && node.fields.collection.trim() !== ''
            ? node.fields.collection.trim()
            : 'items';
        let value = readPath(input, expression);
        if (value === undefined && expression === 'dataset.rows' && isDatasetMeta(input.dataset)) {
            value = input.dataset;
        }
        if (isDatasetMeta(value)) {
            if (this.data === undefined)
                throw new Error('数据存储未启用，无法遍历数据集');
            value = await this.data.readDatasetRows(value.id, accountId);
        }
        if (typeof value === 'string') {
            try {
                value = JSON.parse(value);
            }
            catch {
                throw new Error(`集合「${expression}」不是数组`);
            }
        }
        if (isRecord(value) && Array.isArray(value.rows))
            value = value.rows;
        if (!Array.isArray(value)) {
            throw new Error(`集合「${expression}」不是数组；可用 dataset.rows 或上游数组字段`);
        }
        return value;
    }
    foreachPayload(loop, index) {
        const item = loop.items[index];
        return {
            ...loop.input,
            [loop.itemKey]: item,
            item,
            index,
            total: loop.items.length,
        };
    }
    async readSourceData(node, mode, input, accountId) {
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
            }, accountId);
            return this.datasetPayload(meta, true);
        }
        if (mode === 'dataset') {
            const id = typeof node.fields.datasetId === 'string' ? node.fields.datasetId.trim() : '';
            if (id === '')
                throw new Error('数据源没有选择数据集');
            const meta = await data.getDataset(id, accountId);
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
            const stored = await data.getFile(fileId, accountId);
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
        }, accountId);
        return this.datasetPayload(meta);
    }
    datasetPayload(meta, simulated = false) {
        return {
            dataset: meta,
            datasetId: meta.id,
            datasetName: meta.name,
            rowCount: meta.rowCount,
            columns: meta.columns,
            ...(simulated ? { simulated: true } : {}),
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
    async executeOptimize(node, input, accountId) {
        const dataset = input.dataset;
        if (!isDatasetMeta(dataset) || this.data === undefined) {
            throw new Error('择优需要上游数据集');
        }
        const rows = await this.data.readDatasetRows(dataset.id, accountId);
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
            ...(input.simulated === true || dataset.source.startsWith('sample:')
                ? { simulated: true }
                : {}),
        };
    }
    async executeRecheck(node, input, accountId) {
        const dataset = input.dataset;
        if (!isDatasetMeta(dataset) || this.data === undefined) {
            throw new Error('复核需要上游数据集');
        }
        const rows = await this.data.readDatasetRows(dataset.id, accountId);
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
                ? `${simulateChange ? '模拟信息变动后' : '信息变动后'} ${best.forwarder} 的综合评分更低，需要更新方案。`
                : '按当前权重复核，原方案仍为最优。',
            ...(simulateChange
                || input.simulated === true
                || dataset.source.startsWith('sample:')
                ? { simulated: true }
                : {}),
        };
    }
    async executeExport(run, node, input) {
        const data = this.data;
        if (data === undefined)
            throw new Error('数据存储未启用');
        const dataset = input.dataset;
        if (!isDatasetMeta(dataset))
            throw new Error('上游没有可导出的数据集');
        const rows = await data.readDatasetRows(dataset.id, run.accountId);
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
            ...(input.simulated === true || dataset.source.startsWith('sample:')
                ? { simulated: true }
                : {}),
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
    async askAgentQuestion(run, node, questions) {
        const now = this.clock().toISOString();
        const form = parseFormFields(questions.map((question, index) => ({
            key: `q${index}`,
            label: question.header ?? question.question,
            type: question.options === undefined || question.options.length === 0
                ? 'textarea'
                : question.multiSelect === true ? 'textarea' : 'select',
            required: true,
            ...(question.multiSelect === true ? { placeholder: '每行一个选项' } : {}),
            ...(question.options === undefined || question.options.length === 0
                ? {}
                : { options: question.options.map(option => ({ value: option.label, label: option.label })) }),
        })));
        const task = {
            id: `task-${this.idFactory()}`,
            runId: run.id,
            workflowId: run.workflowId,
            workflowName: run.workflowName,
            nodeId: node.id,
            nodeTitle: `${node.title} · 提问`,
            mode: 'input',
            instructions: questions.map(question => [
                question.question,
                ...(question.detail === undefined ? [] : [question.detail]),
            ].join('\n')).join('\n\n'),
            form,
            payload: {
                kind: 'agent-question',
                questions,
            },
            status: 'pending',
            values: null,
            note: '',
            createdAt: now,
            decidedAt: null,
        };
        const state = run.nodes[node.id];
        run.tasks = [...run.tasks, task];
        run.status = 'awaiting-human';
        run.nodes[node.id] = {
            ...state,
            logs: [...state.logs, 'Agent 正在等待提问回答'],
        };
        run.logs = this.appendLog(run, 'info', `Agent 提问：${questions.map(question => question.question).join(' / ')}`, node.id);
        const answer = new Promise((resolve, reject) => {
            this.pendingQuestions.set(task.id, { run, task, questions, resolve, reject });
        });
        try {
            await this.store.saveRun(run);
        }
        catch (error) {
            this.pendingQuestions.delete(task.id);
            throw error;
        }
        return answer;
    }
    async answerAgentQuestion(pending, decision, valuesInput, noteInput) {
        if (decision !== 'submitted') {
            throw new StudioEngineError('invalid-input', 'Agent 提问需要提交回答');
        }
        const values = this.normalizeTaskValues(pending.task, valuesInput);
        const note = typeof noteInput === 'string' ? clip(noteInput, MAX_TASK_NOTE) : '';
        const now = this.clock().toISOString();
        const answers = pending.questions.map((question, index) => {
            const raw = values[`q${index}`];
            const text = raw === undefined || raw === null ? '' : String(raw).trim();
            const offered = question.options?.map(option => option.label) ?? [];
            if (offered.length === 0) {
                return {
                    id: question.id,
                    selected: [],
                    ...(text === '' ? {} : { custom: text }),
                };
            }
            const selected = question.multiSelect === true
                ? text.split(/[\n,，]/).map(entry => entry.trim()).filter(entry => offered.includes(entry))
                : offered.includes(text) ? [text] : [];
            return {
                id: question.id,
                selected,
                ...(selected.length === 0 && text !== '' ? { custom: text } : {}),
            };
        });
        const decidedTask = {
            ...pending.task,
            status: 'submitted',
            values,
            note,
            decidedAt: now,
        };
        pending.run.tasks = pending.run.tasks.map(task => task.id === decidedTask.id ? decidedTask : task);
        pending.run.status = 'running';
        pending.run.logs = this.appendLog(pending.run, 'info', 'Agent 提问已回答，继续执行', pending.task.nodeId);
        await this.store.saveRun(pending.run);
        this.pendingQuestions.delete(pending.task.id);
        pending.resolve({ answers });
        return decidedTask;
    }
    rejectAgentQuestions(runId, message) {
        for (const [taskId, pending] of this.pendingQuestions) {
            if (pending.run.id !== runId)
                continue;
            this.pendingQuestions.delete(taskId);
            pending.reject(new Error(message));
        }
    }
    async executeAgentNode(run, node, input) {
        const template = typeof node.fields.prompt === 'string' ? node.fields.prompt : '';
        const prompt = renderToolTemplate(template, {
            ...input,
            ...node.fields,
            config: run.config,
        }).trim();
        if (prompt === '')
            throw new Error('Agent 节点没有设置任务提示词');
        return this.runAgent(run, node, prompt, input);
    }
    async runAgent(run, node, prompt, input) {
        const runner = this.agentRunner;
        if (runner === undefined || !runner.available()) {
            throw new Error('DSH Agent 服务不可用，Agent 节点没有执行；请确认模型与 Agent 服务已加载');
        }
        const configured = Number(node.fields.timeoutSeconds);
        const timeoutMs = Number.isFinite(configured) && configured > 0
            ? Math.max(5, Math.min(configured, 1_800)) * 1_000
            : this.agentTimeoutMs;
        const context = (() => {
            try {
                return clip(JSON.stringify(input, null, 2), 20_000);
            }
            catch {
                return '{}';
            }
        })();
        const allowQuestions = node.fields.allowQuestions !== false;
        const expectedOutput = typeof node.fields.expectedOutput === 'string'
            ? node.fields.expectedOutput.trim()
            : '';
        const outputFormat = node.fields.outputFormat === 'json' ? 'json' : 'markdown';
        const handoff = handoffFields(node.fields.outputFields);
        const preset = typeof node.fields.agentPreset === 'string' ? node.fields.agentPreset.trim() : '';
        const workspace = typeof node.fields.workspace === 'string' ? node.fields.workspace.trim() : '';
        const delivery = outputFormat === 'json'
            ? [
                '交付格式：JSON。最终回复必须是一个 JSON 对象，不要 Markdown 代码围栏，不要夹带解释。',
                ...(handoff.length === 0 ? [] : [`JSON 必须包含字段：${handoff.join(', ')}。`]),
                '如果修改或生成了文件，把绝对路径放进 artifacts 数组。',
            ]
            : ['交付格式：Markdown 文本。可以直接写结论、清单和文件路径。'];
        const message = [
            `你正在执行工作流「${run.workflowName}」中的节点「${node.title}」。`,
            allowQuestions
                ? '需要用户确认或缺少关键信息时，调用 ask_user_question；工作流会暂停并把问题送到收件箱。'
                : '不要向用户提问；缺少信息时基于上游输入做合理假设并说明。',
            '需要时调用可用工具。自动运行中需要人工审批的工具调用会被拒绝，不要请求交互式批准。',
            ...(workspace === '' ? [] : [`工作目录：${workspace}`]),
            ...(expectedOutput === '' ? [] : ['', '产物要求：', expectedOutput]),
            '',
            ...delivery,
            '',
            prompt,
            '',
            '上游输入：',
            context,
        ].join('\n');
        const provider = typeof node.fields.provider === 'string' ? node.fields.provider.trim() : '';
        const model = typeof node.fields.model === 'string' ? node.fields.model.trim() : '';
        const reasoningEffort = typeof node.fields.reasoningEffort === 'string'
            ? node.fields.reasoningEffort.trim()
            : '';
        const maxTokens = Number(node.fields.maxTokens);
        let result;
        try {
            result = await runner.run({
                prompt: message,
                title: node.title,
                timeoutMs,
                ...(preset === '' ? {} : { preset }),
                ...(workspace === '' ? {} : { cwd: workspace }),
                model: {
                    ...(provider === '' ? {} : { provider }),
                    ...(model === '' ? {} : { model }),
                    ...(reasoningEffort === '' ? {} : { reasoningEffort }),
                    ...(Number.isFinite(maxTokens) && maxTokens > 0 ? { maxTokens } : {}),
                },
                ...(this.runAborts.get(run.id) === undefined
                    ? {}
                    : { signal: this.runAborts.get(run.id).signal }),
                ...(allowQuestions
                    ? { onQuestion: (questions) => this.askAgentQuestion(run, node, questions) }
                    : {}),
                onLog: text => this.appendLogInPlace(run, 'info', text, node.id),
            });
        }
        catch (error) {
            this.rejectAgentQuestions(run.id, error instanceof Error ? error.message : 'Agent 执行失败');
            throw error;
        }
        const modelLabel = `${result.model.provider}/${result.model.model}`
            + (result.model.reasoningEffort === undefined ? '' : ` · ${result.model.reasoningEffort}`);
        this.appendLogInPlace(run, 'info', `Agent 完成 · ${modelLabel} · ${result.toolCalls.length} 次工具调用`, node.id);
        this.appendLogInPlace(run, 'info', `Agent 输出：${clip(result.text, 800)}`, node.id);
        let structured;
        if (outputFormat === 'json') {
            const raw = extractJsonObject(result.text);
            if (raw === undefined) {
                throw new Error('Agent 没有按约定返回 JSON 对象；请检查“交付格式”和提示词。');
            }
            let parsed;
            try {
                parsed = JSON.parse(raw);
            }
            catch {
                throw new Error('Agent 返回的 JSON 无法解析；请检查模型输出。');
            }
            if (!isRecord(parsed))
                throw new Error('Agent 返回的 JSON 必须是对象。');
            const missing = handoff.filter(field => !(field in parsed));
            if (missing.length > 0) {
                throw new Error(`Agent 返回缺少交接字段：${missing.join('、')}`);
            }
            structured = parsed;
            this.appendLogInPlace(run, 'info', `Agent 交接字段：${handoff.length === 0 ? '自由 JSON' : handoff.join('、')}`, node.id);
        }
        const reserved = new Set([
            'agent', 'simulated', 'text', 'agentSessionId', 'model', 'toolCalls', 'reason', 'data',
        ]);
        const fields = {};
        if (structured !== undefined) {
            for (const [key, value] of Object.entries(structured)) {
                if (DANGEROUS_KEYS.has(key) || reserved.has(key))
                    continue;
                fields[key] = value;
            }
        }
        return {
            agent: 'dsh',
            simulated: false,
            text: result.text,
            agentSessionId: result.sessionId,
            model: result.model,
            toolCalls: result.toolCalls,
            reason: result.reason,
            ...(structured === undefined ? {} : { data: structured }),
            ...fields,
        };
    }
    async simulateQuoteAgent(node, input) {
        if (this.agentDelayMs > 0)
            await sleep(this.agentDelayMs);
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
    async executeCustomTool(run, node, input) {
        const tool = node.tool;
        if (tool === undefined)
            throw new Error('节点缺少自定义工具定义');
        const values = { ...input };
        for (const [key, value] of Object.entries(node.fields)) {
            if (value === undefined || value === null || value === '')
                continue;
            values[key] = value;
        }
        const base = {
            tool: tool.name,
            toolId: tool.id,
            handler: tool.handler,
            params: node.fields,
        };
        if (tool.handler === 'agent') {
            const prompt = renderToolTemplate(tool.promptTemplate, values).trim() || tool.name;
            return {
                ...base,
                prompt,
                ...await this.runAgent(run, node, prompt, values),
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
