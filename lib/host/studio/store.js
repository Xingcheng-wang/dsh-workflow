import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { withFileLock, writeFileAtomic } from '@deepseek-ai/dsh-atomic-write';
import { createDemoWorkflowInput, createLogisticsWorkflowInput, createStarterGraph, createTutorialWorkflowInput, defaultFieldsFor, findNodeType, } from '../../shared/studio-registry.js';
import { STUDIO_ACCOUNT_DEMO_ID, STUDIO_ACCOUNT_GUEST_ID, } from '../../shared/studio-account.js';
import { normalizeCustomTool, normalizeCustomTools, toolFieldDefaults, toolTypeId, } from '../../shared/studio-tools.js';
import { validateRunnableGraph } from '../../shared/studio-validate.js';
import { STUDIO_FORMAT_VERSION, STUDIO_MAX_DESCRIPTION, STUDIO_MAX_EDGES, STUDIO_MAX_NAME, STUDIO_MAX_NODES, STUDIO_MAX_RUNS, STUDIO_MAX_TITLE, isRecord, isTerminalRun, parseBranches, parseFormFields, } from '../../shared/studio.js';
export class StudioStoreError extends Error {
    code;
    current;
    details;
    constructor(code, message, current, details) {
        super(message);
        this.code = code;
        this.current = current;
        this.details = details;
        this.name = 'StudioStoreError';
    }
}
const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const ACCOUNT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const TUTORIAL_VERSION = 4;
const NODE_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const LOCK_WAIT_MS = 5_000;
const MAX_FIELD_BYTES = 64 * 1024;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const RUN_STATUSES = new Set([
    'running', 'awaiting-human', 'awaiting-event', 'completed', 'failed', 'cancelled',
]);
const WORKFLOW_STATUSES = new Set(['draft', 'published']);
function isDateString(value) {
    return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}
function sanitizeJsonValue(value, depth = 0) {
    if (depth > 8)
        return null;
    if (value === null || typeof value === 'boolean')
        return value;
    if (typeof value === 'number')
        return Number.isFinite(value) ? value : null;
    if (typeof value === 'string')
        return value.slice(0, 20_000);
    if (Array.isArray(value)) {
        return value.slice(0, 100).map(entry => sanitizeJsonValue(entry, depth + 1));
    }
    if (isRecord(value)) {
        const next = {};
        for (const [key, entry] of Object.entries(value).slice(0, 100)) {
            if (DANGEROUS_KEYS.has(key))
                continue;
            next[key.slice(0, 160)] = sanitizeJsonValue(entry, depth + 1);
        }
        return next;
    }
    return null;
}
function parseGraph(rawNodes, rawEdges) {
    const errors = [];
    if (!Array.isArray(rawNodes))
        errors.push('nodes 必须是数组');
    if (!Array.isArray(rawEdges))
        errors.push('edges 必须是数组');
    if (errors.length > 0)
        return { ok: false, errors };
    const nodesInput = rawNodes;
    const edgesInput = rawEdges;
    if (nodesInput.length > STUDIO_MAX_NODES)
        errors.push(`节点不能超过 ${STUDIO_MAX_NODES} 个`);
    if (edgesInput.length > STUDIO_MAX_EDGES)
        errors.push(`连线不能超过 ${STUDIO_MAX_EDGES} 条`);
    const nodes = [];
    const nodeIds = new Set();
    for (const entry of nodesInput.slice(0, STUDIO_MAX_NODES)) {
        if (!isRecord(entry)) {
            errors.push('节点必须是对象');
            continue;
        }
        const id = typeof entry.id === 'string' ? entry.id : '';
        if (!NODE_ID_PATTERN.test(id)) {
            errors.push(`节点 ID 无效：${id || '(空)'}`);
            continue;
        }
        if (nodeIds.has(id)) {
            errors.push(`节点 ID 重复：${id}`);
            continue;
        }
        const typeId = typeof entry.typeId === 'string' ? entry.typeId : '';
        let tool;
        if (entry.tool !== undefined && entry.tool !== null) {
            const parsedTool = normalizeCustomTool(entry.tool);
            if (!parsedTool.ok) {
                errors.push(...parsedTool.errors.map(error => `节点 ${id}：${error}`));
                continue;
            }
            if (typeId !== toolTypeId(parsedTool.value.id)) {
                errors.push(`节点 ${id} 的工具类型 ID 不匹配`);
                continue;
            }
            tool = parsedTool.value;
        }
        const type = tool === undefined ? findNodeType(typeId) : undefined;
        if (tool === undefined && type === undefined) {
            errors.push(`节点 ${id} 的类型不存在：${typeId || '(空)'}`);
            continue;
        }
        if (tool === undefined && typeId.startsWith('tool.')) {
            errors.push(`节点 ${id} 缺少工具定义`);
            continue;
        }
        const position = isRecord(entry.position) ? entry.position : {};
        const x = Number(position.x);
        const y = Number(position.y);
        if (!Number.isFinite(x) || !Number.isFinite(y)
            || Math.abs(x) > 1_000_000 || Math.abs(y) > 1_000_000) {
            errors.push(`节点 ${id} 的位置无效`);
            continue;
        }
        const rawFields = isRecord(entry.fields) ? entry.fields : {};
        const fields = {
            ...(tool === undefined ? defaultFieldsFor(type) : toolFieldDefaults(tool)),
            ...sanitizeJsonValue(rawFields),
        };
        if (type !== undefined && type.fields.some(field => field.type === 'branches')) {
            fields.branches = parseBranches(rawFields.branches);
        }
        if (type !== undefined && type.fields.some(field => field.type === 'form')) {
            fields.formFields = parseFormFields(rawFields.formFields);
        }
        if (Buffer.byteLength(JSON.stringify(fields)) > MAX_FIELD_BYTES) {
            errors.push(`节点 ${id} 的字段超过 ${MAX_FIELD_BYTES} 字节`);
            continue;
        }
        const title = typeof entry.title === 'string' && entry.title.trim() !== ''
            ? entry.title.trim().slice(0, STUDIO_MAX_TITLE)
            : (tool?.name ?? type?.defaultTitle ?? typeId);
        const description = typeof entry.description === 'string'
            ? entry.description.slice(0, STUDIO_MAX_DESCRIPTION)
            : '';
        nodeIds.add(id);
        nodes.push({
            id,
            typeId,
            title,
            description,
            position: { x: Math.round(x), y: Math.round(y) },
            fields,
            ...(tool === undefined ? {} : { tool }),
        });
    }
    const edges = [];
    const edgeIds = new Set();
    const edgeKeys = new Set();
    for (const entry of edgesInput.slice(0, STUDIO_MAX_EDGES)) {
        if (!isRecord(entry)) {
            errors.push('连线必须是对象');
            continue;
        }
        const id = typeof entry.id === 'string' ? entry.id : '';
        const from = typeof entry.from === 'string' ? entry.from : '';
        const to = typeof entry.to === 'string' ? entry.to : '';
        const fromPort = typeof entry.fromPort === 'string' && entry.fromPort !== ''
            ? entry.fromPort.slice(0, 120)
            : 'out';
        if (!ID_PATTERN.test(id)) {
            errors.push(`连线 ID 无效：${id || '(空)'}`);
            continue;
        }
        if (edgeIds.has(id)) {
            errors.push(`连线 ID 重复：${id}`);
            continue;
        }
        if (!nodeIds.has(from) || !nodeIds.has(to)) {
            errors.push(`连线 ${id} 指向不存在的节点`);
            continue;
        }
        if (from === to) {
            errors.push(`连线 ${id} 不能连接自身`);
            continue;
        }
        const key = `${from}\u0000${to}\u0000${fromPort}`;
        if (edgeKeys.has(key)) {
            errors.push(`连线 ${id} 与已有连线重复`);
            continue;
        }
        edgeIds.add(id);
        edgeKeys.add(key);
        edges.push({ id, from, to, fromPort });
    }
    return errors.length > 0 ? { ok: false, errors } : { ok: true, value: { nodes, edges } };
}
function parseConfigEntries(value) {
    if (value === undefined)
        return { ok: true, value: [] };
    if (!Array.isArray(value))
        return { ok: false, errors: ['config 必须是数组'] };
    if (value.length > 50)
        return { ok: false, errors: ['配置项不能超过 50 个'] };
    const entries = [];
    const keys = new Set();
    const errors = [];
    for (const entry of value) {
        if (!isRecord(entry)) {
            errors.push('配置项必须是对象');
            continue;
        }
        const key = typeof entry.key === 'string' ? entry.key.trim() : '';
        if (!/^[A-Za-z0-9_.-]{1,80}$/.test(key)) {
            errors.push(`配置键无效：${key || '(空)'}`);
            continue;
        }
        if (keys.has(key))
            errors.push(`配置键重复：${key}`);
        keys.add(key);
        entries.push({
            key,
            value: typeof entry.value === 'string' ? entry.value.slice(0, 20_000) : '',
        });
    }
    return errors.length > 0 ? { ok: false, errors } : { ok: true, value: entries };
}
function parseWorkflow(value) {
    if (!isRecord(value))
        return { ok: false, errors: ['流程必须是对象'] };
    const errors = [];
    const id = typeof value.id === 'string' ? value.id : '';
    if (!ID_PATTERN.test(id))
        errors.push('流程 ID 无效');
    const accountId = value.accountId === undefined
        ? STUDIO_ACCOUNT_DEMO_ID
        : typeof value.accountId === 'string' && ACCOUNT_ID_PATTERN.test(value.accountId)
            ? value.accountId
            : '';
    if (accountId === '')
        errors.push('流程账户 ID 无效');
    const name = typeof value.name === 'string' ? value.name.trim() : '';
    if (name.length < 1 || name.length > STUDIO_MAX_NAME)
        errors.push('流程名称无效');
    const description = typeof value.description === 'string'
        ? value.description.slice(0, STUDIO_MAX_DESCRIPTION)
        : '';
    const status = WORKFLOW_STATUSES.has(value.status)
        ? value.status
        : undefined;
    if (status === undefined)
        errors.push('流程状态无效');
    const revision = Number(value.revision);
    const version = Number(value.version);
    if (!Number.isInteger(revision) || revision < 1)
        errors.push('流程 revision 无效');
    if (!Number.isInteger(version) || version < 1)
        errors.push('流程 version 无效');
    const publishedVersion = value.publishedVersion === null
        ? null
        : Number(value.publishedVersion);
    if (publishedVersion !== null && (!Number.isInteger(publishedVersion) || publishedVersion < 1)) {
        errors.push('publishedVersion 无效');
    }
    let publishedAt = null;
    if (value.publishedAt !== null) {
        if (!isDateString(value.publishedAt))
            errors.push('publishedAt 无效');
        else
            publishedAt = value.publishedAt;
    }
    if (!isDateString(value.createdAt) || !isDateString(value.updatedAt)) {
        errors.push('流程时间戳无效');
    }
    const graph = parseGraph(value.nodes, value.edges);
    if (!graph.ok)
        errors.push(...graph.errors);
    const tools = normalizeCustomTools(value.tools);
    if (!tools.ok)
        errors.push(...tools.errors);
    const config = parseConfigEntries(value.config);
    if (!config.ok)
        errors.push(...config.errors);
    if (errors.length > 0 || !graph.ok || !tools.ok || !config.ok)
        return { ok: false, errors };
    return {
        ok: true,
        value: {
            id,
            accountId: accountId,
            name,
            description,
            status: status,
            revision,
            version,
            publishedVersion,
            publishedAt,
            nodes: graph.value.nodes,
            edges: graph.value.edges,
            tools: tools.value,
            config: config.value,
            createdAt: value.createdAt,
            updatedAt: value.updatedAt,
        },
    };
}
function normalizeName(value) {
    if (typeof value !== 'string') {
        throw new StudioStoreError('invalid-input', 'name must be a string');
    }
    const name = value.trim();
    if (name.length < 1 || name.length > STUDIO_MAX_NAME) {
        throw new StudioStoreError('invalid-input', `name must be 1-${STUDIO_MAX_NAME} characters`);
    }
    return name;
}
function normalizeRevision(value) {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
        throw new StudioStoreError('invalid-input', 'invalid revision');
    }
    return value;
}
function normalizeAccountId(value) {
    if (value === undefined)
        return STUDIO_ACCOUNT_DEMO_ID;
    if (typeof value !== 'string' || !ACCOUNT_ID_PATTERN.test(value)) {
        throw new StudioStoreError('invalid-input', 'invalid account id');
    }
    return value;
}
function assertAccountGraph(accountId, nodes, tools) {
    if (accountId === STUDIO_ACCOUNT_DEMO_ID)
        return;
    if (nodes.some(node => node.typeId.startsWith('trade.')
        || node.tool?.trade === true
        || findNodeType(node.typeId)?.trade === true)
        || tools.some(tool => tool.trade === true)) {
        throw new StudioStoreError('invalid-input', '外贸节点和外贸工具只能在 K 账户使用');
    }
}
function assertRun(value) {
    if (!isRecord(value))
        throw new StudioStoreError('invalid-file', 'run must be an object');
    if (typeof value.id !== 'string' || !ID_PATTERN.test(value.id)) {
        throw new StudioStoreError('invalid-file', 'invalid run id');
    }
    if (!RUN_STATUSES.has(value.status)) {
        throw new StudioStoreError('invalid-file', 'invalid run status');
    }
    if (!Array.isArray(value.tasks) || !Array.isArray(value.waits) || !Array.isArray(value.logs)) {
        throw new StudioStoreError('invalid-file', 'invalid run collections');
    }
    if (!isRecord(value.nodes) || !isRecord(value.edgeStates) || !isRecord(value.nodeInputs)) {
        throw new StudioStoreError('invalid-file', 'invalid run state');
    }
    if (!isRecord(value.graph) || !Array.isArray(value.graph.nodes) || !Array.isArray(value.graph.edges)) {
        throw new StudioStoreError('invalid-file', 'invalid run graph');
    }
    const accountId = value.accountId === undefined
        ? STUDIO_ACCOUNT_DEMO_ID
        : typeof value.accountId === 'string' && ACCOUNT_ID_PATTERN.test(value.accountId)
            ? value.accountId
            : '';
    if (accountId === '')
        throw new StudioStoreError('invalid-file', 'invalid run account');
    return { ...value, accountId };
}
function summarizeRun(run) {
    return {
        id: run.id,
        workflowId: run.workflowId,
        workflowName: run.workflowName,
        status: run.status,
        createdAt: run.createdAt,
        startedAt: run.startedAt,
        endedAt: run.endedAt,
        pendingTasks: run.tasks.filter(task => task.status === 'pending').length,
    };
}
export class StudioStore {
    dir;
    workflowsFile;
    runsDir;
    clock;
    idFactory;
    maxFileBytes;
    log;
    workflows = [];
    guestTutorialSeeded = false;
    tutorialVersion = 0;
    loaded = false;
    readyPromise;
    queue = Promise.resolve();
    constructor(options) {
        this.dir = options.dir;
        this.workflowsFile = join(options.dir, 'workflows.json');
        this.runsDir = join(options.dir, 'runs');
        this.clock = options.now ?? (() => new Date());
        this.idFactory = options.idFactory ?? (() => randomUUID());
        this.maxFileBytes = options.maxFileBytes ?? 8 * 1024 * 1024;
        this.log = options.log;
    }
    ready() {
        if (this.loaded)
            return Promise.resolve();
        if (this.readyPromise !== undefined)
            return this.readyPromise;
        this.readyPromise = (async () => {
            await mkdir(this.dir, { recursive: true, mode: 0o700 });
            await mkdir(this.runsDir, { recursive: true, mode: 0o700 });
            const loaded = await this.readWorkflowsFromDisk();
            this.workflows = loaded.workflows;
            this.guestTutorialSeeded = loaded.guestTutorialSeeded;
            this.tutorialVersion = loaded.tutorialVersion;
            let next = [...loaded.workflows];
            let changed = false;
            if (!loaded.existed) {
                const now = this.clock().toISOString();
                next = [
                    this.seededWorkflow(createDemoWorkflowInput(), STUDIO_ACCOUNT_DEMO_ID, now),
                    this.seededWorkflow(createLogisticsWorkflowInput(), STUDIO_ACCOUNT_DEMO_ID, now),
                    this.seededWorkflow(createTutorialWorkflowInput(), STUDIO_ACCOUNT_GUEST_ID, now),
                ];
                this.guestTutorialSeeded = true;
                this.tutorialVersion = TUTORIAL_VERSION;
                changed = true;
            }
            else {
                if (!loaded.demoSeeded
                    && !next.some(workflow => workflow.accountId === STUDIO_ACCOUNT_DEMO_ID
                        && workflow.name === '外贸物流择优与复盘')) {
                    next.push(this.seededWorkflow(createLogisticsWorkflowInput(), STUDIO_ACCOUNT_DEMO_ID, this.clock().toISOString()));
                    changed = true;
                }
                if (!this.guestTutorialSeeded) {
                    if (!next.some(workflow => workflow.accountId === STUDIO_ACCOUNT_GUEST_ID)) {
                        next.push(this.seededWorkflow(createTutorialWorkflowInput(), STUDIO_ACCOUNT_GUEST_ID, this.clock().toISOString()));
                    }
                    this.guestTutorialSeeded = true;
                    this.tutorialVersion = TUTORIAL_VERSION;
                    changed = true;
                }
                if (this.tutorialVersion < TUTORIAL_VERSION) {
                    const tutorial = createTutorialWorkflowInput();
                    const index = next.findIndex(workflow => workflow.accountId === STUDIO_ACCOUNT_GUEST_ID
                        && workflow.name.includes('新手教学'));
                    if (index >= 0) {
                        const current = next[index];
                        const now = this.clock().toISOString();
                        next = next.map((workflow, position) => position === index
                            ? {
                                ...workflow,
                                name: tutorial.name,
                                description: tutorial.description,
                                nodes: tutorial.nodes,
                                edges: tutorial.edges,
                                status: 'draft',
                                publishedVersion: null,
                                publishedAt: null,
                                revision: current.revision + 1,
                                version: current.version + 1,
                                updatedAt: now,
                            }
                            : workflow);
                    }
                    this.tutorialVersion = TUTORIAL_VERSION;
                    changed = true;
                }
            }
            if (changed) {
                await this.mutateWorkflows(() => ({ next, result: undefined }));
            }
            this.loaded = true;
        })().catch(error => {
            this.readyPromise = undefined;
            throw error;
        });
        return this.readyPromise;
    }
    listWorkflows(accountId) {
        return this.workflows
            .filter(workflow => accountId === undefined || workflow.accountId === accountId)
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }
    getWorkflow(id, accountId) {
        return this.workflows.find(workflow => workflow.id === id
            && (accountId === undefined || workflow.accountId === accountId));
    }
    async createWorkflow(input) {
        const name = normalizeName(input.name);
        const accountId = normalizeAccountId(input.accountId);
        const description = typeof input.description === 'string'
            ? input.description.slice(0, STUDIO_MAX_DESCRIPTION)
            : '';
        const starter = createStarterGraph();
        assertAccountGraph(accountId, starter.nodes, []);
        return this.mutateWorkflows(workflows => {
            if (workflows.length >= 100) {
                throw new StudioStoreError('invalid-input', '流程数量已达到上限');
            }
            const now = this.clock().toISOString();
            const workflow = {
                id: `wf-${this.idFactory()}`,
                accountId,
                name,
                description,
                status: 'draft',
                revision: 1,
                version: 1,
                publishedVersion: null,
                publishedAt: null,
                nodes: starter.nodes,
                edges: starter.edges,
                tools: [],
                config: [],
                createdAt: now,
                updatedAt: now,
            };
            return { next: [workflow, ...workflows], result: workflow };
        });
    }
    async updateWorkflow(id, input, accountId) {
        const revision = normalizeRevision(input.revision);
        for (const key of Object.keys(input)) {
            if (!['revision', 'name', 'description', 'nodes', 'edges', 'tools', 'config'].includes(key)) {
                throw new StudioStoreError('invalid-input', `unknown update field: ${key}`);
            }
        }
        return this.mutateWorkflows(workflows => {
            const index = workflows.findIndex(workflow => workflow.id === id);
            if (index < 0)
                throw new StudioStoreError('not-found', '流程不存在');
            const current = workflows[index];
            if (accountId !== undefined && current.accountId !== accountId) {
                throw new StudioStoreError('not-found', '流程不存在');
            }
            if (current.revision !== revision) {
                throw new StudioStoreError('revision-conflict', '流程已被其他页面修改', current);
            }
            let nodes = current.nodes;
            let edges = current.edges;
            let tools = current.tools;
            let config = current.config;
            let graphChanged = false;
            if (input.nodes !== undefined || input.edges !== undefined) {
                if (input.nodes === undefined || input.edges === undefined) {
                    throw new StudioStoreError('invalid-input', 'nodes and edges must be updated together');
                }
                const graph = parseGraph(input.nodes, input.edges);
                if (!graph.ok) {
                    throw new StudioStoreError('invalid-input', '流程节点或连线无效', undefined, graph.errors);
                }
                nodes = graph.value.nodes;
                edges = graph.value.edges;
                graphChanged = JSON.stringify(nodes) !== JSON.stringify(current.nodes)
                    || JSON.stringify(edges) !== JSON.stringify(current.edges);
            }
            if (input.config !== undefined) {
                const parsedConfig = parseConfigEntries(input.config);
                if (!parsedConfig.ok) {
                    throw new StudioStoreError('invalid-input', '流程配置无效', undefined, parsedConfig.errors);
                }
                config = parsedConfig.value;
                graphChanged = graphChanged || JSON.stringify(config) !== JSON.stringify(current.config);
            }
            if (input.tools !== undefined) {
                const parsedTools = normalizeCustomTools(input.tools);
                if (!parsedTools.ok) {
                    throw new StudioStoreError('invalid-input', '工具定义无效', undefined, parsedTools.errors);
                }
                tools = parsedTools.value;
                graphChanged = graphChanged
                    || JSON.stringify(tools) !== JSON.stringify(current.tools);
            }
            assertAccountGraph(current.accountId, nodes, tools);
            const name = input.name === undefined ? current.name : normalizeName(input.name);
            const description = input.description === undefined
                ? current.description
                : String(input.description).slice(0, STUDIO_MAX_DESCRIPTION);
            const now = this.clock().toISOString();
            const next = {
                ...current,
                name,
                description,
                nodes,
                edges,
                tools,
                config,
                status: graphChanged ? 'draft' : current.status,
                revision: current.revision + 1,
                version: current.version + 1,
                updatedAt: now,
            };
            const copy = [...workflows];
            copy[index] = next;
            return { next: copy, result: next };
        });
    }
    async publishWorkflow(id, revisionValue, accountId) {
        const revision = normalizeRevision(revisionValue);
        return this.mutateWorkflows(workflows => {
            const index = workflows.findIndex(workflow => workflow.id === id);
            if (index < 0)
                throw new StudioStoreError('not-found', '流程不存在');
            const current = workflows[index];
            if (accountId !== undefined && current.accountId !== accountId) {
                throw new StudioStoreError('not-found', '流程不存在');
            }
            if (current.revision !== revision) {
                throw new StudioStoreError('revision-conflict', '流程已被其他页面修改', current);
            }
            assertAccountGraph(current.accountId, current.nodes, current.tools);
            const validation = validateRunnableGraph(current.nodes, current.edges);
            if (!validation.ok) {
                throw new StudioStoreError('invalid-input', '流程还不能发布', current, validation.errors);
            }
            const now = this.clock().toISOString();
            const next = {
                ...current,
                status: 'published',
                publishedVersion: current.version,
                publishedAt: now,
                revision: current.revision + 1,
                updatedAt: now,
            };
            const copy = [...workflows];
            copy[index] = next;
            return { next: copy, result: next };
        });
    }
    async deleteWorkflow(id, accountId) {
        await this.ready();
        const workflow = this.getWorkflow(id, accountId);
        if (workflow === undefined)
            throw new StudioStoreError('not-found', '流程不存在');
        const runs = await this.listRunRecords(500);
        const active = runs.find(run => run.workflowId === id && !isTerminalRun(run.status));
        if (active !== undefined) {
            throw new StudioStoreError('conflict', '流程还有未结束的运行，不能删除');
        }
        await this.mutateWorkflows(workflows => {
            const next = workflows.filter(entry => entry.id !== id);
            if (next.length === workflows.length) {
                throw new StudioStoreError('not-found', '流程不存在');
            }
            return { next, result: undefined };
        });
    }
    async purgeAccount(accountId) {
        await this.ready();
        const workflows = this.listWorkflows(accountId);
        const runs = (await this.listRunRecords(STUDIO_MAX_RUNS))
            .filter(run => run.accountId === accountId);
        if (runs.some(run => !isTerminalRun(run.status))) {
            throw new StudioStoreError('conflict', '该账户还有未结束的运行，不能注销');
        }
        if (workflows.length > 0) {
            await this.mutateWorkflows(all => ({
                next: all.filter(workflow => workflow.accountId !== accountId),
                result: undefined,
            }));
        }
        for (const run of runs) {
            await rm(this.runFile(run.id), { force: true });
        }
        return { workflows: workflows.length, runs: runs.length };
    }
    async createRun(run) {
        await this.ready();
        await mkdir(this.runsDir, { recursive: true, mode: 0o700 });
        const file = this.runFile(run.id);
        await withFileLock(file, async () => {
            await writeFileAtomic(file, `${JSON.stringify({ formatVersion: STUDIO_FORMAT_VERSION, run }, null, 2)}\n`, {
                mode: 0o600,
                dirMode: 0o700,
            });
        }, { waitMs: LOCK_WAIT_MS });
        return run;
    }
    async saveRun(run) {
        await mkdir(this.runsDir, { recursive: true, mode: 0o700 });
        const file = this.runFile(run.id);
        await withFileLock(file, async () => {
            await writeFileAtomic(file, `${JSON.stringify({ formatVersion: STUDIO_FORMAT_VERSION, run }, null, 2)}\n`, {
                mode: 0o600,
                dirMode: 0o700,
            });
        }, { waitMs: LOCK_WAIT_MS });
    }
    async getRun(id) {
        if (!ID_PATTERN.test(id))
            return undefined;
        try {
            const raw = await readFile(this.runFile(id), 'utf8');
            const parsed = JSON.parse(raw);
            if (!isRecord(parsed) || parsed.formatVersion !== STUDIO_FORMAT_VERSION) {
                throw new StudioStoreError('invalid-file', 'run file format is invalid');
            }
            return assertRun(parsed.run);
        }
        catch (error) {
            if (error.code === 'ENOENT')
                return undefined;
            throw error;
        }
    }
    async listRuns(accountId, limit = 50) {
        await this.ready();
        const entries = await readdir(this.runsDir, { withFileTypes: true });
        const summaries = [];
        for (const entry of entries) {
            if (!entry.isFile() || !entry.name.endsWith('.json'))
                continue;
            try {
                const raw = await readFile(join(this.runsDir, entry.name), 'utf8');
                const parsed = JSON.parse(raw);
                if (!isRecord(parsed) || parsed.formatVersion !== STUDIO_FORMAT_VERSION)
                    continue;
                const run = assertRun(parsed.run);
                if (accountId !== undefined && run.accountId !== accountId)
                    continue;
                summaries.push(summarizeRun(run));
            }
            catch (error) {
                this.log?.(error);
            }
        }
        return summaries
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            .slice(0, Math.max(1, Math.min(limit, STUDIO_MAX_RUNS)));
    }
    async listRunRecords(limit = STUDIO_MAX_RUNS) {
        await this.ready();
        const entries = await readdir(this.runsDir, { withFileTypes: true });
        const runs = [];
        for (const entry of entries) {
            if (!entry.isFile() || !entry.name.endsWith('.json'))
                continue;
            try {
                const raw = await readFile(join(this.runsDir, entry.name), 'utf8');
                const parsed = JSON.parse(raw);
                if (!isRecord(parsed) || parsed.formatVersion !== STUDIO_FORMAT_VERSION)
                    continue;
                runs.push(assertRun(parsed.run));
            }
            catch (error) {
                this.log?.(error);
            }
        }
        return runs.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
    }
    async listTasks(accountId) {
        const runs = await this.listRunRecords();
        const items = [];
        for (const run of runs) {
            if (accountId !== undefined && run.accountId !== accountId)
                continue;
            if (isTerminalRun(run.status))
                continue;
            for (const task of run.tasks) {
                if (task.status !== 'pending')
                    continue;
                items.push({ ...task, runStatus: run.status });
            }
        }
        return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    async bootstrap(accountId) {
        await this.ready();
        const [runs, tasks] = await Promise.all([
            this.listRuns(accountId, 50),
            this.listTasks(accountId),
        ]);
        return { workflows: this.listWorkflows(accountId), runs, tasks };
    }
    async activeRunForWorkflow(workflowId) {
        const runs = await this.listRunRecords(500);
        return runs.find(run => run.workflowId === workflowId && !isTerminalRun(run.status));
    }
    async findEventWorkflows(eventKey, accountId) {
        return this.workflows.filter(workflow => workflow.status === 'published'
            && (accountId === undefined || workflow.accountId === accountId)
            && workflow.nodes.some(node => (node.typeId === 'source.event' || node.typeId === 'trigger.event')
                && node.fields.eventKey === eventKey));
    }
    seededWorkflow(input, accountId, now) {
        return {
            id: `wf-${this.idFactory()}`,
            accountId,
            name: input.name,
            description: input.description,
            status: 'draft',
            revision: 1,
            version: 1,
            publishedVersion: null,
            publishedAt: null,
            nodes: input.nodes,
            edges: input.edges,
            tools: [],
            config: [],
            createdAt: now,
            updatedAt: now,
        };
    }
    runFile(id) {
        return join(this.runsDir, `${id}.json`);
    }
    async readWorkflowsFromDisk() {
        let rawText;
        try {
            rawText = await readFile(this.workflowsFile, 'utf8');
        }
        catch (error) {
            if (error.code === 'ENOENT') {
                return {
                    workflows: [],
                    existed: false,
                    demoSeeded: false,
                    guestTutorialSeeded: false,
                    tutorialVersion: 0,
                    rawText: '',
                };
            }
            throw error;
        }
        let parsed;
        try {
            parsed = JSON.parse(rawText);
        }
        catch {
            throw new StudioStoreError('invalid-file', 'workflow file is not valid JSON');
        }
        if (!isRecord(parsed) || parsed.formatVersion !== STUDIO_FORMAT_VERSION) {
            throw new StudioStoreError('invalid-file', 'workflow file format is invalid');
        }
        if (!Array.isArray(parsed.workflows)) {
            throw new StudioStoreError('invalid-file', 'workflow list is invalid');
        }
        const workflows = [];
        const seen = new Set();
        for (const entry of parsed.workflows) {
            const result = parseWorkflow(entry);
            if (!result.ok) {
                throw new StudioStoreError('invalid-file', 'workflow file contains an invalid workflow', undefined, result.errors);
            }
            if (seen.has(result.value.id)) {
                throw new StudioStoreError('invalid-file', 'workflow file contains duplicate IDs');
            }
            seen.add(result.value.id);
            workflows.push(result.value);
        }
        return {
            workflows,
            existed: true,
            demoSeeded: parsed.demoSeeded === true,
            guestTutorialSeeded: parsed.guestTutorialSeeded === true,
            tutorialVersion: Number.isInteger(Number(parsed.tutorialVersion))
                && Number(parsed.tutorialVersion) > 0
                ? Number(parsed.tutorialVersion)
                : 0,
            rawText,
        };
    }
    mutateWorkflows(change) {
        const run = this.queue.then(async () => {
            await mkdir(this.dir, { recursive: true, mode: 0o700 });
            return withFileLock(this.workflowsFile, async () => {
                const loaded = await this.readWorkflowsFromDisk();
                const { next, result } = change(loaded.workflows);
                const updatedAt = this.clock().toISOString();
                const file = {
                    formatVersion: STUDIO_FORMAT_VERSION,
                    updatedAt,
                    demoSeeded: true,
                    guestTutorialSeeded: this.guestTutorialSeeded,
                    tutorialVersion: this.tutorialVersion,
                    workflows: next,
                };
                const text = `${JSON.stringify(file, undefined, 2)}\n`;
                if (Buffer.byteLength(text) > this.maxFileBytes
                    && Buffer.byteLength(text) >= Buffer.byteLength(loaded.rawText)) {
                    throw new StudioStoreError('store-full', '流程库已达到大小上限');
                }
                await writeFileAtomic(this.workflowsFile, text, {
                    mode: 0o600,
                    dirMode: 0o700,
                });
                this.workflows = next;
                this.loaded = true;
                this.readyPromise = Promise.resolve();
                return result;
            }, { waitMs: LOCK_WAIT_MS });
        });
        this.queue = run.then(() => undefined, () => undefined);
        return run;
    }
}
