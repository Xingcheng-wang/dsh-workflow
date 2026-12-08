import { emptyPresetMap, normalizePresetMap, PRESET_IDS, } from './presets.js';
import { normalizeBindings } from './discovery.js';
export const EXPORT_FORMAT = 'tradeflow';
export const EXPORT_VERSION = 1;
export const EXPORT_APP = 'dsh-trade-flow';
export const MAX_NODES = 100;
export const MAX_EDGES = 300;
export const MAX_NODE_TITLE = 200;
export const MAX_NODE_DESCRIPTION = 2000;
export const MAX_NODE_REQUIREMENT = 4000;
export const MAX_LANE_FIELD = 120;
export const MAX_NODE_CONFIG_BYTES = 8 * 1024;
export const MAX_NODE_CONFIG_DEPTH = 8;
export const MAX_GRAPH_BYTES = 256 * 1024;
export const MAX_IMPORT_BYTES = 1024 * 1024;
export const MAX_POSITION = 1_000_000;
export const MAX_LIBRARY_BYTES = 8 * 1024 * 1024;
export const STEP_KINDS = ['human', 'agent', 'wait', 'auto'];
export const PRESET_KEYS = PRESET_IDS;
const NODE_ID = /^[A-Za-z0-9_-]{1,64}$/;
const EDGE_ID = /^[A-Za-z0-9_-]{1,128}$/;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const NODE_KEYS = [
    'id', 'kind', 'title', 'description', 'requirement',
    'bindingId', 'config', 'presets', 'position',
];
const EDGE_KEYS = ['id', 'from', 'to'];
const LANE_KEYS = ['origin', 'destination', 'commodity'];
const EXPORT_KEYS = ['format', 'version', 'app', 'exportedAt', 'process'];
const EXPORT_PROCESS_KEYS = [
    'name', 'description', 'lane', 'nodes', 'edges', 'presets', 'bindings',
];
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isFiniteNumber(value) {
    return typeof value === 'number' && Number.isFinite(value);
}
function utf8Bytes(text) {
    return new TextEncoder().encode(text).byteLength;
}
function jsonBytes(value) {
    try {
        return utf8Bytes(JSON.stringify(value));
    }
    catch {
        return Number.POSITIVE_INFINITY;
    }
}
function checkKeys(value, allowed, label, errors) {
    const allowedSet = new Set(allowed);
    for (const key of Object.keys(value)) {
        if (!allowedSet.has(key))
            errors.push(`${label}包含未知字段：${key}`);
    }
}
function readString(value, label, max, errors, options = {}) {
    if (typeof value !== 'string') {
        errors.push(`${label}必须是字符串`);
        return '';
    }
    const text = options.trim === false ? value : value.trim();
    if (!options.allowEmpty && text.length === 0)
        errors.push(`${label}不能为空`);
    if (text.length > max)
        errors.push(`${label}最多 ${max} 个字符`);
    return text;
}
export function defaultLane() {
    return { origin: '', destination: '', commodity: '' };
}
export function isStepKind(value) {
    return typeof value === 'string'
        && STEP_KINDS.includes(value);
}
export function validateLane(value) {
    if (!isRecord(value))
        return { ok: false, errors: ['航线必须是对象'] };
    const errors = [];
    checkKeys(value, LANE_KEYS, '航线', errors);
    const lane = {
        origin: readString(value.origin, '起运地', MAX_LANE_FIELD, errors, { allowEmpty: true }),
        destination: readString(value.destination, '目的地', MAX_LANE_FIELD, errors, { allowEmpty: true }),
        commodity: readString(value.commodity, '货物', MAX_LANE_FIELD, errors, { allowEmpty: true }),
    };
    return errors.length === 0 ? { ok: true, value: lane } : { ok: false, errors };
}
function validateConfigValue(value, depth, label, errors) {
    if (depth > MAX_NODE_CONFIG_DEPTH) {
        errors.push(`${label}的配置嵌套超过 ${MAX_NODE_CONFIG_DEPTH} 层`);
        return;
    }
    if (typeof value === 'number' && !Number.isFinite(value)) {
        errors.push(`${label}包含无效数字`);
        return;
    }
    if (typeof value === 'bigint'
        || typeof value === 'function'
        || typeof value === 'symbol'
        || typeof value === 'undefined') {
        errors.push(`${label}包含不支持的值`);
        return;
    }
    if (Array.isArray(value)) {
        for (const item of value)
            validateConfigValue(item, depth + 1, label, errors);
        return;
    }
    if (value === null || typeof value !== 'object')
        return;
    if (!isRecord(value)) {
        errors.push(`${label}的配置包含不支持的值`);
        return;
    }
    for (const [key, child] of Object.entries(value)) {
        if (DANGEROUS_KEYS.has(key)) {
            errors.push(`${label}的配置包含危险键：${key}`);
            continue;
        }
        validateConfigValue(child, depth + 1, label, errors);
    }
}
/** Validate a plain JSON object independent of the process config limits. */
export function validateJsonObject(value, options) {
    if (!isRecord(value))
        return { ok: false, errors: [`${options.label}必须是 JSON 对象`] };
    const errors = [];
    validateJsonValue(value, 0, options.label, options.maxDepth, errors);
    if (errors.length === 0 && jsonBytes(value) > options.maxBytes) {
        errors.push(`${options.label}超过 ${options.maxBytes} 字节`);
    }
    return errors.length === 0
        ? { ok: true, value: structuredClone(value) }
        : { ok: false, errors };
}
function validateJsonValue(value, depth, label, maxDepth, errors) {
    if (depth > maxDepth) {
        errors.push(`${label}的嵌套超过 ${maxDepth} 层`);
        return;
    }
    if (typeof value === 'number' && !Number.isFinite(value)) {
        errors.push(`${label}包含无效数字`);
        return;
    }
    if (typeof value === 'bigint'
        || typeof value === 'function'
        || typeof value === 'symbol'
        || typeof value === 'undefined') {
        errors.push(`${label}包含不支持的值`);
        return;
    }
    if (Array.isArray(value)) {
        for (const item of value)
            validateJsonValue(item, depth + 1, label, maxDepth, errors);
        return;
    }
    if (value === null || typeof value !== 'object')
        return;
    if (!isRecord(value)) {
        errors.push(`${label}包含不支持的值`);
        return;
    }
    for (const [key, child] of Object.entries(value)) {
        if (DANGEROUS_KEYS.has(key)) {
            errors.push(`${label}包含危险键：${key}`);
            continue;
        }
        validateJsonValue(child, depth + 1, label, maxDepth, errors);
    }
}
function validatePosition(value, index, errors) {
    if (!isRecord(value)) {
        errors.push(`第 ${index + 1} 个节点的 position 必须是对象`);
        return { x: 0, y: 0 };
    }
    checkKeys(value, ['x', 'y'], `第 ${index + 1} 个节点的 position`, errors);
    if (!isFiniteNumber(value.x) || Math.abs(value.x) > MAX_POSITION) {
        errors.push(`第 ${index + 1} 个节点的 x 坐标无效`);
    }
    if (!isFiniteNumber(value.y) || Math.abs(value.y) > MAX_POSITION) {
        errors.push(`第 ${index + 1} 个节点的 y 坐标无效`);
    }
    return {
        x: isFiniteNumber(value.x) ? value.x : 0,
        y: isFiniteNumber(value.y) ? value.y : 0,
    };
}
function validateNode(value, index, errors) {
    const label = `第 ${index + 1} 个节点`;
    if (!isRecord(value)) {
        errors.push(`${label}必须是对象`);
        return {
            id: '', kind: 'human', title: '', description: '', requirement: '',
            bindingId: null, config: {}, presets: {}, position: { x: 0, y: 0 },
        };
    }
    checkKeys(value, NODE_KEYS, label, errors);
    const id = typeof value.id === 'string' && NODE_ID.test(value.id) ? value.id : '';
    if (id === '')
        errors.push(`${label}的 id 无效`);
    const kind = isStepKind(value.kind) ? value.kind : 'human';
    if (!isStepKind(value.kind))
        errors.push(`${label}的类型无效`);
    const title = readString(value.title, `${label}的标题`, MAX_NODE_TITLE, errors);
    const description = readString(value.description, `${label}的描述`, MAX_NODE_DESCRIPTION, errors, { trim: false, allowEmpty: true });
    const requirement = readString(value.requirement, `${label}的需求`, MAX_NODE_REQUIREMENT, errors, { trim: false, allowEmpty: true });
    let bindingId = null;
    if (value.bindingId !== null) {
        if (typeof value.bindingId !== 'string' || value.bindingId.trim().length === 0
            || value.bindingId.length > 200) {
            errors.push(`${label}的绑定 id 无效`);
        }
        else {
            bindingId = value.bindingId;
        }
    }
    let config = {};
    if (!isRecord(value.config)) {
        errors.push(`${label}的配置必须是对象`);
    }
    else {
        validateConfigValue(value.config, 0, label, errors);
        if (jsonBytes(value.config) > MAX_NODE_CONFIG_BYTES) {
            errors.push(`${label}的配置超过 ${MAX_NODE_CONFIG_BYTES} 字节`);
        }
        else {
            config = { ...value.config };
        }
    }
    let presets = {};
    if (!isRecord(value.presets)) {
        errors.push(`${label}的预设必须是对象`);
    }
    else {
        const allowed = new Set(PRESET_KEYS);
        for (const [key, enabled] of Object.entries(value.presets)) {
            if (!allowed.has(key)) {
                errors.push(`${label}包含未知预设：${key}`);
            }
            else if (typeof enabled !== 'boolean') {
                errors.push(`${label}的预设 ${key} 必须是布尔值`);
            }
        }
        presets = { ...value.presets };
    }
    const position = validatePosition(value.position, index, errors);
    return { id, kind, title, description, requirement, bindingId, config, presets, position };
}
export function validateNodes(value) {
    if (!Array.isArray(value))
        return { ok: false, errors: ['节点必须是数组'] };
    if (value.length > MAX_NODES) {
        return { ok: false, errors: [`节点数量不能超过 ${MAX_NODES}`] };
    }
    const errors = [];
    const nodes = [];
    const seen = new Set();
    value.forEach((item, index) => {
        const node = validateNode(item, index, errors);
        if (node.id !== '') {
            if (seen.has(node.id))
                errors.push(`节点 id 重复：${node.id}`);
            seen.add(node.id);
        }
        nodes.push(node);
    });
    return errors.length === 0 ? { ok: true, value: nodes } : { ok: false, errors };
}
export function validateEdges(value, nodeIds) {
    if (!Array.isArray(value))
        return { ok: false, errors: ['连线必须是数组'] };
    if (value.length > MAX_EDGES) {
        return { ok: false, errors: [`连线数量不能超过 ${MAX_EDGES}`] };
    }
    const errors = [];
    const edges = [];
    const seenIds = new Set();
    const seenPairs = new Set();
    value.forEach((item, index) => {
        const label = `第 ${index + 1} 条连线`;
        if (!isRecord(item)) {
            errors.push(`${label}必须是对象`);
            return;
        }
        checkKeys(item, EDGE_KEYS, label, errors);
        const id = typeof item.id === 'string' && EDGE_ID.test(item.id) ? item.id : '';
        if (id === '')
            errors.push(`${label}的 id 无效`);
        else if (seenIds.has(id))
            errors.push(`连线 id 重复：${id}`);
        else
            seenIds.add(id);
        const from = typeof item.from === 'string' ? item.from : '';
        const to = typeof item.to === 'string' ? item.to : '';
        if (!nodeIds.has(from))
            errors.push(`${label}的起点不存在`);
        if (!nodeIds.has(to))
            errors.push(`${label}的终点不存在`);
        if (from !== '' && from === to)
            errors.push(`${label}不能连接自身`);
        const pair = `${from}\u0000${to}`;
        if (from !== '' && to !== '') {
            if (seenPairs.has(pair))
                errors.push(`${label}与已有连线重复`);
            else
                seenPairs.add(pair);
        }
        edges.push({ id, from, to });
    });
    return errors.length === 0 ? { ok: true, value: edges } : { ok: false, errors };
}
export function graphBytes(nodes, edges) {
    return jsonBytes({ nodes, edges });
}
export function validateGraph(nodesValue, edgesValue, options = {}) {
    const nodes = validateNodes(nodesValue);
    if (!nodes.ok)
        return nodes;
    if (options.requireNodes === true && nodes.value.length === 0) {
        return { ok: false, errors: ['发布前至少需要一个步骤'] };
    }
    const edges = validateEdges(edgesValue, new Set(nodes.value.map(node => node.id)));
    if (!edges.ok)
        return edges;
    if (graphBytes(nodes.value, edges.value) > MAX_GRAPH_BYTES) {
        return { ok: false, errors: [`流程内容不能超过 ${MAX_GRAPH_BYTES} 字节`] };
    }
    return { ok: true, value: { nodes: nodes.value, edges: edges.value } };
}
export function validateProcessPresets(value) {
    return normalizePresetMap(value);
}
export function validateExportDocument(value) {
    if (!isRecord(value))
        return { ok: false, errors: ['导入文件必须是 JSON 对象'] };
    const errors = [];
    checkKeys(value, EXPORT_KEYS, '导入文件', errors);
    if (value.format !== EXPORT_FORMAT)
        errors.push('不是本站导出的流程文件');
    if (value.version !== EXPORT_VERSION)
        errors.push('不支持的导入文件版本');
    if (value.app !== EXPORT_APP)
        errors.push('导入文件来源不正确');
    const exportedAt = typeof value.exportedAt === 'string' ? value.exportedAt : '';
    if (exportedAt === '' || Number.isNaN(Date.parse(exportedAt))) {
        errors.push('导入文件的导出时间无效');
    }
    if (!isRecord(value.process)) {
        errors.push('导入文件缺少流程内容');
        return { ok: false, errors };
    }
    checkKeys(value.process, EXPORT_PROCESS_KEYS, '导入流程', errors);
    const name = readString(value.process.name, '流程名称', MAX_NODE_TITLE, errors);
    const description = readString(value.process.description, '流程描述', MAX_NODE_DESCRIPTION, errors, { trim: false, allowEmpty: true });
    const lane = validateLane(value.process.lane);
    if (!lane.ok)
        errors.push(...lane.errors);
    const graph = validateGraph(value.process.nodes, value.process.edges);
    if (!graph.ok)
        errors.push(...graph.errors);
    const presets = value.process.presets === undefined
        ? { ok: true, value: emptyPresetMap() }
        : normalizePresetMap(value.process.presets);
    if (!presets.ok)
        errors.push(...presets.errors);
    const bindings = normalizeBindings(value.process.bindings);
    if (!bindings.ok) {
        errors.push(...bindings.errors);
    }
    else if (graph.ok) {
        const stepIds = new Set(graph.value.nodes.map(node => node.id));
        for (const stepId of Object.keys(bindings.value)) {
            if (!stepIds.has(stepId))
                errors.push(`绑定引用了不存在的步骤：${stepId}`);
        }
    }
    if (!lane.ok || !graph.ok || !presets.ok || !bindings.ok || errors.length > 0) {
        return { ok: false, errors };
    }
    return {
        ok: true,
        value: {
            format: EXPORT_FORMAT,
            version: EXPORT_VERSION,
            app: EXPORT_APP,
            exportedAt,
            process: {
                name,
                description,
                lane: lane.value,
                nodes: graph.value.nodes,
                edges: graph.value.edges,
                presets: presets.value,
                bindings: bindings.value,
            },
        },
    };
}
export function createExportDocument(content, exportedAt) {
    return structuredClone({
        format: EXPORT_FORMAT,
        version: EXPORT_VERSION,
        app: EXPORT_APP,
        exportedAt,
        process: {
            name: content.name,
            description: content.description,
            lane: content.lane,
            nodes: content.nodes,
            edges: content.edges,
            presets: content.presets,
            bindings: content.bindings,
        },
    });
}
