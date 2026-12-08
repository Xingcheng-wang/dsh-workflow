import { nodeTypeOf } from './studio-registry.js';
import { parseBranches } from './studio.js';
function label(node, id) {
    return node?.title || id;
}
export function findDefaultTrigger(nodes) {
    const triggers = nodes.filter(node => nodeTypeOf(node)?.category === 'source');
    return triggers.find(node => nodeTypeOf(node)?.mode === 'manual') ?? triggers[0];
}
export function findTrigger(nodes, requestedId) {
    if (requestedId === undefined)
        return findDefaultTrigger(nodes);
    return nodes.find(node => node.id === requestedId && nodeTypeOf(node)?.category === 'source');
}
export function validateRunnableGraph(nodes, edges, requestedTriggerId) {
    const errors = [];
    const byId = new Map(nodes.map(node => [node.id, node]));
    const trigger = findTrigger(nodes, requestedTriggerId);
    if (trigger === undefined) {
        errors.push(requestedTriggerId === undefined ? '流程缺少信源节点' : '指定的信源节点不存在');
    }
    if (!nodes.some(node => nodeTypeOf(node)?.primitive === 'end')) {
        errors.push('流程缺少结束节点');
    }
    const incoming = new Map();
    const outgoing = new Map();
    for (const node of nodes) {
        incoming.set(node.id, []);
        outgoing.set(node.id, []);
    }
    for (const edge of edges) {
        if (!byId.has(edge.from) || !byId.has(edge.to)) {
            errors.push(`连线 ${edge.id} 指向不存在的节点`);
            continue;
        }
        incoming.get(edge.to)?.push(edge);
        outgoing.get(edge.from)?.push(edge);
    }
    for (const node of nodes) {
        const type = nodeTypeOf(node);
        if (type === undefined) {
            errors.push(`节点「${node.title}」的类型不存在`);
            continue;
        }
        const inCount = incoming.get(node.id)?.length ?? 0;
        const outCount = outgoing.get(node.id)?.length ?? 0;
        if (type.category === 'source') {
            if (inCount > 0)
                errors.push(`信源节点「${label(node, node.id)}」不能有入线`);
            if (outCount !== 1)
                errors.push(`信源节点「${label(node, node.id)}」需要且只能有一条出线`);
        }
        else if (type.primitive === 'end') {
            if (outCount > 0)
                errors.push(`结束节点「${label(node, node.id)}」不能有出线`);
            if (inCount !== 1)
                errors.push(`结束节点「${label(node, node.id)}」需要且只能有一条入线`);
        }
        else {
            if (outCount === 0)
                errors.push(`节点「${label(node, node.id)}」没有出线，流程会中断`);
            if (type.id === 'control.parallel') {
                if (inCount === 0)
                    errors.push(`并行网关「${label(node, node.id)}」没有入线`);
            }
            else if (inCount !== 1) {
                errors.push(`节点「${label(node, node.id)}」需要且只能有一条入线，请用并行网关汇聚`);
            }
        }
        if (type.id === 'control.subflow' || type.id === 'control.foreach') {
            if (typeof node.fields.workflowId !== 'string' || node.fields.workflowId.trim() === '') {
                errors.push(`节点「${label(node, node.id)}」需要选择一个已发布的子流程`);
            }
            if (type.id === 'control.foreach') {
                const collection = typeof node.fields.collection === 'string'
                    ? node.fields.collection.trim()
                    : '';
                if (collection === '')
                    errors.push(`循环「${label(node, node.id)}」需要集合表达式`);
            }
        }
        if (type.id === 'agent.task') {
            const provider = typeof node.fields.provider === 'string' ? node.fields.provider.trim() : '';
            const model = typeof node.fields.model === 'string' ? node.fields.model.trim() : '';
            if ((provider === '') !== (model === '')) {
                errors.push(`Agent「${label(node, node.id)}」的模型提供方和模型需要同时填写，或同时留空`);
            }
            const timeout = Number(node.fields.timeoutSeconds);
            if (node.fields.timeoutSeconds !== undefined && node.fields.timeoutSeconds !== ''
                && (!Number.isFinite(timeout) || timeout < 5 || timeout > 1_800)) {
                errors.push(`Agent「${label(node, node.id)}」的超时需要在 5–1800 秒之间`);
            }
            const maxTokens = Number(node.fields.maxTokens);
            if (node.fields.maxTokens !== undefined && node.fields.maxTokens !== ''
                && maxTokens !== 0
                && (!Number.isFinite(maxTokens) || maxTokens < 256 || maxTokens > 131_072)) {
                errors.push(`Agent「${label(node, node.id)}」的最大输出 tokens 需要在 256–131072 之间`);
            }
            if (node.fields.outputFormat === 'json'
                && (typeof node.fields.outputFields !== 'string' || node.fields.outputFields.trim() === '')) {
                errors.push(`Agent「${label(node, node.id)}」选择 JSON 交付格式时需要填写交接字段`);
            }
        }
    }
    for (const node of nodes) {
        const type = nodeTypeOf(node);
        if (type?.id !== 'control.exclusive')
            continue;
        const branches = parseBranches(node.fields.branches);
        if (branches.length === 0) {
            errors.push(`排他网关「${label(node, node.id)}」至少需要一条分支`);
            continue;
        }
        const seen = new Set();
        let defaultCount = 0;
        branches.forEach((branch, index) => {
            if (seen.has(branch.id))
                errors.push(`排他网关「${label(node, node.id)}」分支 ID 重复`);
            seen.add(branch.id);
            if (branch.isDefault === true) {
                defaultCount += 1;
                if (index !== branches.length - 1) {
                    errors.push(`排他网关「${label(node, node.id)}」的默认分支必须放在最后`);
                }
            }
            else if (branch.field.trim() === '') {
                errors.push(`分支「${branch.label}」缺少判断字段`);
            }
        });
        if (defaultCount > 1)
            errors.push(`排他网关「${label(node, node.id)}」只能有一个默认分支`);
        const nodeEdges = outgoing.get(node.id) ?? [];
        for (const edge of nodeEdges) {
            const port = edge.fromPort.startsWith('branch:') ? edge.fromPort.slice(7) : '';
            if (!seen.has(port)) {
                errors.push(`排他网关「${label(node, node.id)}」有一条连线指向不存在的分支`);
            }
        }
        for (const branch of branches) {
            const count = nodeEdges.filter(edge => edge.fromPort === `branch:${branch.id}`).length;
            if (count !== 1) {
                errors.push(`分支「${branch.label}」需要且只能有一条出线`);
            }
        }
    }
    for (const node of nodes) {
        const type = nodeTypeOf(node);
        if (type === undefined || type.id === 'control.exclusive' || type.category === 'source')
            continue;
        for (const edge of outgoing.get(node.id) ?? []) {
            if (edge.fromPort !== 'out') {
                errors.push(`节点「${label(node, node.id)}」的连线端口无效`);
            }
        }
        if (type.id !== 'control.parallel' && (outgoing.get(node.id)?.length ?? 0) > 1) {
            errors.push(`节点「${label(node, node.id)}」不能直接分叉，请加入并行网关`);
        }
    }
    if (trigger !== undefined) {
        const visited = new Set();
        const queue = [trigger.id];
        while (queue.length > 0) {
            const id = queue.shift();
            if (visited.has(id))
                continue;
            visited.add(id);
            for (const edge of outgoing.get(id) ?? [])
                queue.push(edge.to);
        }
        for (const node of nodes) {
            if (!visited.has(node.id)) {
                errors.push(`节点「${label(node, node.id)}」从信源节点不可达`);
            }
        }
        const color = new Map();
        for (const node of nodes)
            color.set(node.id, 'white');
        const stack = [];
        let cycleAt;
        const visit = (id) => {
            if (cycleAt !== undefined)
                return;
            color.set(id, 'gray');
            stack.push(id);
            for (const edge of outgoing.get(id) ?? []) {
                const state = color.get(edge.to);
                if (state === 'gray') {
                    cycleAt = edge.to;
                    return;
                }
                if (state === 'white')
                    visit(edge.to);
                if (cycleAt !== undefined)
                    return;
            }
            stack.pop();
            color.set(id, 'black');
        };
        visit(trigger.id);
        if (cycleAt !== undefined) {
            errors.push(`流程中存在回环（经过「${label(byId.get(cycleAt), cycleAt)}」）；v1 请使用 ForEach 或节点重试`);
        }
    }
    return {
        ok: errors.length === 0,
        errors,
        ...(trigger === undefined ? {} : { triggerNodeId: trigger.id }),
    };
}
