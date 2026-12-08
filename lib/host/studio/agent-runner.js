import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
const MAX_TOOL_ARGUMENTS = 4_000;
const MAX_TOOL_RESULT = 4_000;
const DEFAULT_TIMEOUT_MS = 300_000;
const DEFAULT_MAX_TOOL_CALLS = 64;
const DEFAULT_MAX_TEXT_CHARS = 60_000;
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function clip(value, max) {
    return value.length <= max ? value : `${value.slice(0, Math.max(0, max - 1))}…`;
}
function messageText(value) {
    if (!isRecord(value))
        return '';
    const content = value.content;
    if (!Array.isArray(content))
        return '';
    const parts = [];
    for (const block of content) {
        if (isRecord(block) && block.type === 'text' && typeof block.text === 'string') {
            parts.push(block.text);
        }
    }
    return parts.join('');
}
function errorText(value) {
    if (!isRecord(value))
        return '';
    const error = value.error;
    if (isRecord(error)) {
        if (typeof error.message === 'string' && error.message !== '')
            return error.message;
        if (typeof error.reason === 'string' && error.reason !== '')
            return error.reason;
        if (typeof error.code === 'string' && error.code !== '')
            return error.code;
    }
    return '';
}
function reasonText(value) {
    if (!isRecord(value) || typeof value.kind !== 'string')
        return 'completed';
    if (value.kind === 'error') {
        const detail = errorText(value);
        return detail === '' ? 'error' : `error: ${detail}`;
    }
    if (value.kind === 'aborted')
        return 'aborted';
    return value.kind;
}
async function resolveModel(services, request, signal) {
    const requestedProvider = request?.provider?.trim() ?? '';
    const requestedModel = request?.model?.trim() ?? '';
    if ((requestedProvider === '') !== (requestedModel === '')) {
        throw new Error('模型提供方和模型必须同时填写，或同时留空使用默认模型');
    }
    let selection;
    if (requestedProvider !== '' && requestedModel !== '') {
        selection = { provider: requestedProvider, model: requestedModel };
    }
    else {
        try {
            const current = services.defaultModel?.currentSelection();
            if (current?.provider !== undefined && current.model !== undefined
                && current.provider !== '' && current.model !== '') {
                selection = current;
            }
        }
        catch {
            // Fall through to the provider listing.
        }
        if (selection === undefined && services.llm !== undefined) {
            try {
                const provider = services.llm.listProviders()[0];
                if (provider !== undefined) {
                    const model = (await services.llm.listModels(provider.id))[0];
                    if (model !== undefined)
                        selection = { provider: provider.id, model: model.id };
                }
            }
            catch {
                selection = undefined;
            }
        }
    }
    if (selection === undefined)
        return undefined;
    const effort = request?.reasoningEffort?.trim() ?? '';
    const maxTokens = request?.maxTokens;
    const result = {
        ...selection,
        ...(effort === '' ? {} : { reasoningEffort: effort }),
        ...(maxTokens === undefined || !Number.isFinite(maxTokens) || maxTokens <= 0
            ? {}
            : { maxTokens: Math.max(256, Math.min(Math.round(maxTokens), 131_072)) }),
    };
    if (effort !== '' && services.llm?.resolveModelInfo !== undefined) {
        try {
            const info = await services.llm.resolveModelInfo(result.provider, result.model, signal);
            const efforts = info.reasoning?.efforts ?? [];
            if (efforts.length === 0) {
                throw new Error(`模型 ${result.provider}/${result.model} 不支持推理强度设置`);
            }
            if (!efforts.some(entry => entry.id === effort)) {
                throw new Error(`模型 ${result.provider}/${result.model} 不支持推理强度「${effort}」；可选：${efforts.map(entry => entry.id).join(' / ')}`);
            }
        }
        catch (error) {
            if (error instanceof Error && error.message.includes('不支持推理强度'))
                throw error;
            // Model metadata lookup is advisory; the Agent runtime validates the request again.
        }
    }
    return result;
}
function questionTool(onQuestion) {
    return {
        name: 'ask_user_question',
        description: 'Ask the user a concise question when you need confirmation, a choice, or missing information. The workflow pauses and places the question in the inbox until it is answered.',
        environment: 'independent',
        parameters: {
            type: 'object',
            additionalProperties: false,
            required: ['questions'],
            properties: {
                questions: {
                    type: 'array',
                    items: {
                        type: 'object',
                        additionalProperties: false,
                        required: ['id', 'question'],
                        properties: {
                            id: { type: 'string' },
                            question: { type: 'string' },
                            header: { type: 'string' },
                            detail: { type: 'string' },
                            multi_select: { type: 'boolean' },
                            options: {
                                type: 'array',
                                items: {
                                    type: 'object',
                                    additionalProperties: false,
                                    required: ['label'],
                                    properties: {
                                        label: { type: 'string' },
                                        description: { type: 'string' },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        output: {
            schema: {
                type: 'object',
                additionalProperties: false,
                required: ['answers'],
                properties: {
                    answers: {
                        type: 'array',
                        items: {
                            type: 'object',
                            additionalProperties: false,
                            required: ['id', 'selected'],
                            properties: {
                                id: { type: 'string' },
                                selected: { type: 'array', items: { type: 'string' } },
                                custom: { type: 'string' },
                            },
                        },
                    },
                },
            },
            render: (_args, value) => [
                { type: 'text', text: JSON.stringify(value) },
            ],
        },
        async execute(args) {
            if (!isRecord(args) || !Array.isArray(args.questions)) {
                throw new Error('ask_user_question requires a questions array');
            }
            const questions = [];
            for (const item of args.questions) {
                if (!isRecord(item) || typeof item.id !== 'string' || typeof item.question !== 'string') {
                    throw new Error('ask_user_question questions need id and question');
                }
                const options = Array.isArray(item.options)
                    ? item.options.filter(isRecord).flatMap(option => typeof option.label === 'string'
                        ? [{
                                label: option.label,
                                ...(typeof option.description === 'string' ? { description: option.description } : {}),
                            }]
                        : [])
                    : undefined;
                questions.push({
                    id: item.id,
                    question: item.question,
                    ...(typeof item.detail === 'string' ? { detail: item.detail } : {}),
                    ...(typeof item.header === 'string' ? { header: item.header } : {}),
                    ...(options === undefined || options.length === 0 ? {} : { options }),
                    ...(item.multi_select === true ? { multiSelect: true } : {}),
                });
            }
            if (questions.length === 0)
                throw new Error('ask_user_question needs at least one question');
            const answer = await onQuestion(questions);
            return {
                answers: answer.answers.map(entry => ({
                    id: entry.id,
                    selected: [...entry.selected],
                    ...(entry.custom === undefined ? {} : { custom: entry.custom }),
                })),
            };
        },
    };
}
export function createStudioAgentRunner(options) {
    const defaultTimeoutMs = Math.max(1_000, options.defaultTimeoutMs ?? DEFAULT_TIMEOUT_MS);
    const maxToolCalls = Math.max(1, options.maxToolCalls ?? DEFAULT_MAX_TOOL_CALLS);
    const maxTextChars = Math.max(1_000, options.maxTextChars ?? DEFAULT_MAX_TEXT_CHARS);
    const log = options.log ?? (() => { });
    return {
        available() {
            return options.services().agents !== undefined;
        },
        async run(input) {
            const services = options.services();
            const agents = services.agents;
            if (agents === undefined) {
                throw new Error('DSH Agent 服务不可用，无法执行 Agent 节点');
            }
            try {
                await services.loader?.await();
            }
            catch {
                // A missing loader means the host is already composed in tests.
            }
            const model = await resolveModel(services, input.model, input.signal);
            if (model === undefined) {
                throw new Error('DSH Agent 没有可用的默认模型，请先在设置中选择模型');
            }
            const sessionId = `studio-${randomUUID()}`;
            let handle;
            try {
                handle = await agents.create({
                    sessionId,
                    meta: {
                        cwd: input.cwd === undefined || input.cwd.trim() === ''
                            ? options.cwd ?? process.cwd()
                            : resolve(input.cwd),
                    },
                    agentOptions: model,
                    ...(input.signal === undefined ? {} : { signal: input.signal }),
                    setup: async (agentCtx) => {
                        const context = agentCtx;
                        const presets = context.get?.('agentPresets');
                        if (presets !== undefined) {
                            try {
                                await presets.mount(agentCtx, input.preset === undefined || input.preset.trim() === ''
                                    ? undefined
                                    : input.preset.trim());
                            }
                            catch (error) {
                                if (input.preset !== undefined && input.preset.trim() !== '') {
                                    throw new Error(`无法加载 Agent 工作模式「${input.preset}」：${error instanceof Error ? error.message : String(error)}`);
                                }
                                log(error);
                            }
                        }
                        const tools = context.tools;
                        if (input.onQuestion === undefined)
                            return;
                        if (tools === undefined) {
                            log(new Error('Agent scope has no tool registry; ask_user_question is unavailable'));
                            return;
                        }
                        try {
                            tools.register(questionTool(input.onQuestion));
                        }
                        catch (error) {
                            log(error);
                        }
                    },
                });
            }
            catch (error) {
                const detail = error instanceof Error ? error.message : String(error);
                throw new Error(`无法创建 Agent：${clip(detail, 300)}`);
            }
            const agent = handle.agent;
            const agentId = agent.id;
            const toolCalls = [];
            const callsById = new Map();
            let lastText = '';
            let turnReason;
            let timedOut = false;
            let aborted = false;
            let stop;
            let stopQuestions;
            let timer;
            const onAbort = () => {
                aborted = true;
                try {
                    agent.cancel({ kind: 'parent' });
                }
                catch (error) {
                    log(error);
                }
            };
            const rememberCall = (call) => {
                if (toolCalls.length >= maxToolCalls)
                    return;
                callsById.set(call.id, toolCalls.length);
                toolCalls.push(call);
                input.onLog?.(`Agent 调用工具：${call.name}`);
            };
            try {
                try {
                    agent.session.append('approval/policy', { policy: 'never', source: 'delegation' });
                }
                catch (error) {
                    log(error);
                }
                stop = agent.ctx.on('session/event', (_session, raw) => {
                    if (!isRecord(raw) || typeof raw.type !== 'string')
                        return;
                    if (raw.type === 'tool/result'
                        && raw.surfaceOp !== undefined && raw.surfaceOp !== 'append')
                        return;
                    const data = raw.data;
                    if (raw.type === 'assistant/message') {
                        const text = messageText(isRecord(data) ? data.message : undefined);
                        if (text.trim() !== '')
                            lastText = text;
                        return;
                    }
                    if (raw.type === 'tool/call' && isRecord(data)) {
                        const id = typeof data.callId === 'string' ? data.callId : '';
                        const name = typeof data.name === 'string' ? data.name : 'tool';
                        if (id === '')
                            return;
                        rememberCall({
                            id,
                            name,
                            arguments: clip(typeof data.arguments === 'string' ? data.arguments : '', MAX_TOOL_ARGUMENTS),
                            status: 'running',
                        });
                        return;
                    }
                    if (raw.type === 'tool/result' && isRecord(data)) {
                        const message = data.message;
                        const id = isRecord(message) && typeof message.toolCallId === 'string'
                            ? message.toolCallId
                            : '';
                        if (id === '')
                            return;
                        const result = messageText(message);
                        const failure = errorText(data);
                        const failed = isRecord(message) && message.isError === true;
                        const index = callsById.get(id);
                        if (index !== undefined) {
                            const current = toolCalls[index];
                            toolCalls[index] = {
                                ...current,
                                status: failed ? 'failed' : 'completed',
                                result: clip(result, MAX_TOOL_RESULT),
                                ...(failure === '' ? {} : { error: clip(failure, MAX_TOOL_RESULT) }),
                            };
                        }
                        else {
                            rememberCall({
                                id,
                                name: 'tool',
                                arguments: '',
                                status: failed ? 'failed' : 'completed',
                                result: clip(result, MAX_TOOL_RESULT),
                                ...(failure === '' ? {} : { error: clip(failure, MAX_TOOL_RESULT) }),
                            });
                        }
                        input.onLog?.(`Agent 工具${failed ? '失败' : '完成'}：${errorText(data) || '已返回结果'}`);
                        return;
                    }
                    if (raw.type === 'turn/end' && isRecord(data)) {
                        turnReason = data.reason;
                    }
                });
                if (input.onQuestion !== undefined) {
                    const questionCtx = agent.ctx;
                    stopQuestions = questionCtx.on('user-questions/request', async (request, next) => {
                        if (!isRecord(request) || !Array.isArray(request.questions))
                            return next();
                        const questions = [];
                        for (const item of request.questions) {
                            if (!isRecord(item) || typeof item.id !== 'string' || typeof item.question !== 'string')
                                continue;
                            const options = Array.isArray(item.options)
                                ? item.options.filter(isRecord).flatMap(option => typeof option.label === 'string'
                                    ? [{
                                            label: option.label,
                                            ...(typeof option.description === 'string' ? { description: option.description } : {}),
                                        }]
                                    : [])
                                : undefined;
                            questions.push({
                                id: item.id,
                                question: item.question,
                                ...(typeof item.detail === 'string' ? { detail: item.detail } : {}),
                                ...(typeof item.header === 'string' ? { header: item.header } : {}),
                                ...(options === undefined || options.length === 0 ? {} : { options }),
                                ...(item.multiSelect === true ? { multiSelect: true } : {}),
                            });
                        }
                        if (questions.length === 0)
                            return next();
                        input.onLog?.(`Agent 提问：${questions.map(question => question.question).join(' / ')}`);
                        return input.onQuestion(questions);
                    });
                }
                if (input.signal?.aborted === true) {
                    onAbort();
                    throw new Error('Agent 执行已取消');
                }
                input.signal?.addEventListener('abort', onAbort, { once: true });
                timer = setTimeout(() => {
                    timedOut = true;
                    onAbort();
                }, Math.max(1_000, Math.min(defaultTimeoutMs, input.timeoutMs)));
                input.onLog?.('正在调用 DSH Agent…');
                agent.followup({
                    id: randomUUID(),
                    role: 'user',
                    content: [{ type: 'text', text: input.prompt }],
                    source: { kind: 'user' },
                });
                for (;;) {
                    await agent.whenIdle();
                    const idleSeq = agent.session.seq;
                    const pendingTreeWork = await services.subagents?.waitForTreeWork(agent) ?? false;
                    if (!pendingTreeWork && agent.status !== 'running' && agent.session.seq === idleSeq)
                        break;
                }
                if (services.sessions !== undefined) {
                    await services.sessions.flush(agent.session).catch(log);
                }
            }
            finally {
                if (timer !== undefined)
                    clearTimeout(timer);
                input.signal?.removeEventListener('abort', onAbort);
                stopQuestions?.();
                stop?.();
                try {
                    await handle.dispose();
                }
                catch (error) {
                    log(error);
                }
            }
            if (aborted)
                throw new Error('Agent 执行已取消');
            if (timedOut)
                throw new Error(`Agent 执行超时（${Math.round(Math.max(1_000, Math.min(defaultTimeoutMs, input.timeoutMs)) / 1000)} 秒）`);
            const reason = reasonText(turnReason);
            if (reason !== 'completed') {
                throw new Error(`Agent 执行失败：${reason}`);
            }
            const text = clip(lastText.trim(), maxTextChars)
                || (toolCalls.length > 0
                    ? `Agent 已完成 ${toolCalls.length} 次工具调用，但没有返回文本结果。`
                    : 'Agent 已完成，但没有返回文本结果。');
            return {
                text,
                sessionId: agentId,
                model,
                toolCalls,
                reason,
            };
        },
    };
}
