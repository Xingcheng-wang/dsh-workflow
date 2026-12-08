import { z } from 'zod';
import { clip, errorMessage, withDeadline, } from './services.js';
const ConstraintValue = z.union([z.string(), z.number(), z.boolean()])
    .transform(value => {
    const text = String(value);
    return text.length <= 200 ? text : text.slice(0, 200);
});
const RequirementSchema = z.object({
    intent: z.string().trim().min(1).max(500),
    keywords: z.array(z.string().trim().min(1).max(40)).min(1).max(16),
    constraints: z.record(z.string().trim().min(1).max(60), ConstraintValue).nullish().transform(value => value ?? {}),
}).superRefine((value, context) => {
    if (Object.keys(value.constraints).length > 20) {
        context.addIssue({
            code: 'custom',
            message: 'constraints must have at most 20 entries',
        });
    }
});
const SYSTEM_PROMPT = [
    '你是中韩外贸流程的能力规划器。',
    '只输出一个 JSON 对象，不要 Markdown 代码块，不要解释，不要输出思考过程。',
    'JSON 形状：',
    '{"intent":"一句话概括用户想完成的事","keywords":["中文业务词","english term"],"constraints":{"key":"value"}}',
    'keywords 必须为 3-10 个，优先包含能匹配工具、技能、插件名称的中文业务词和英文技术词。',
    '不要编造已安装工具名，不要输出步骤计划，不要输出与 JSON 无关的文字。',
].join('\n');
function buildPrompt(text) {
    return `需求：\n${clip(text, 8000)}`;
}
/** Pull one JSON object out of a plain or fenced model response. */
export function extractJsonObject(raw) {
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const text = fenced?.[1] ?? raw;
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    return start >= 0 && end > start ? text.slice(start, end + 1) : undefined;
}
export function parseRequirementPayload(raw) {
    const json = extractJsonObject(raw);
    if (json === undefined)
        return { ok: false, errors: ['no JSON object in model response'] };
    let value;
    try {
        value = JSON.parse(json);
    }
    catch {
        return { ok: false, errors: ['model response is not valid JSON'] };
    }
    const parsed = RequirementSchema.safeParse(value);
    if (!parsed.success) {
        return {
            ok: false,
            errors: parsed.error.issues.map(issue => `${issue.path.join('.') || 'result'}: ${issue.message}`),
        };
    }
    return { ok: true, value: parsed.data };
}
function sanitize(message) {
    return clip(message
        .replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***')
        .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1***'), 200);
}
async function resolveSelection(input, llm, defaultModel, signal) {
    let providers;
    try {
        providers = llm.listProviders();
    }
    catch (error) {
        return { message: `读取模型提供方失败：${sanitize(errorMessage(error))}` };
    }
    if (providers.length === 0)
        return { message: '没有已注册的模型提供方' };
    let defaults;
    try {
        defaults = defaultModel?.currentSelection();
    }
    catch {
        defaults = undefined;
    }
    let provider = input.provider ?? defaults?.provider;
    if (provider !== undefined && !providers.some(item => item.id === provider)) {
        if (input.provider !== undefined) {
            return { message: `模型提供方「${provider}」未注册` };
        }
        provider = undefined;
    }
    if (provider === undefined)
        provider = providers[0].id;
    let model = input.model;
    if (model === undefined && provider === defaults?.provider)
        model = defaults?.model;
    if (model === undefined) {
        try {
            const models = await withDeadline(Promise.resolve(llm.listModels(provider)), signal, 5_000);
            model = models[0]?.id;
        }
        catch (error) {
            return { message: `读取模型列表失败：${sanitize(errorMessage(error))}` };
        }
    }
    if (model === undefined || model.trim() === '') {
        return { message: `模型提供方「${provider}」没有可用模型` };
    }
    return { selection: { provider, model } };
}
export function createLlmParser(services, options) {
    return {
        async parse(input, signal) {
            const { llm, defaultModel } = services();
            if (llm === undefined) {
                return { status: { status: 'unavailable', message: '模型服务不可用' } };
            }
            const resolved = await resolveSelection({
                text: input.text,
                ...(options.provider === undefined ? {} : { provider: options.provider }),
                ...(options.model === undefined ? {} : { model: options.model }),
            }, llm, defaultModel, signal);
            if (resolved.selection === undefined) {
                return { status: { status: 'unavailable', message: resolved.message } };
            }
            const { provider, model } = resolved.selection;
            let text = '';
            try {
                for await (const chunk of llm.stream({
                    provider,
                    model,
                    system: SYSTEM_PROMPT,
                    messages: [{
                            role: 'user',
                            content: [{ type: 'text', text: buildPrompt(input.text) }],
                        }],
                    temperature: 0,
                    maxTokens: 1_500,
                    signal,
                })) {
                    if (chunk.type === 'text-delta' && typeof chunk.text === 'string') {
                        text += chunk.text;
                    }
                    else if (chunk.type === 'finish' && chunk.reason?.kind === 'error') {
                        throw new Error(chunk.reason.failure?.message ?? '模型返回错误');
                    }
                    else if (chunk.type === 'finish' && chunk.reason?.kind === 'aborted') {
                        throw new Error('模型调用被取消');
                    }
                }
            }
            catch (error) {
                return {
                    status: {
                        status: 'fallback',
                        provider,
                        model,
                        message: sanitize(errorMessage(error)),
                    },
                };
            }
            const parsed = parseRequirementPayload(text);
            if (!parsed.ok) {
                return {
                    status: {
                        status: 'fallback',
                        provider,
                        model,
                        message: `模型返回格式无效，已回退关键词匹配（${sanitize(parsed.errors[0] ?? '')}）`,
                    },
                };
            }
            return {
                parse: parsed.value,
                status: { status: 'ok', provider, model },
            };
        },
    };
}
