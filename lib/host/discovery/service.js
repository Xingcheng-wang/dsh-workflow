import { directModelCandidate, extractKeywords, humanCandidate, rankCandidates, } from '../../shared/discovery.js';
import { createLlmParser } from './llm-parser.js';
import { clip } from './services.js';
import { collectBaseSources, collectMarketSources } from './sources.js';
const MAX_REQUIREMENT_CHARS = 8_000;
const MAX_KEYWORDS = 16;
const MAX_RANKED = 18;
export function buildRequirementText(process, stepId, text) {
    const parts = [];
    const trimmed = text.trim();
    if (trimmed !== '')
        parts.push(trimmed);
    if (process !== undefined) {
        parts.push(`流程：${process.name}`);
        if (process.description.trim() !== '')
            parts.push(`描述：${process.description.trim()}`);
        const lane = [process.lane.origin, process.lane.destination, process.lane.commodity]
            .filter(value => value.trim() !== '')
            .join(' → ');
        if (lane !== '')
            parts.push(`航线：${lane}`);
        const steps = stepId === undefined
            ? process.nodes.slice(0, 20)
            : process.nodes.filter(node => node.id === stepId);
        for (const step of steps) {
            const detail = step.requirement.trim() !== '' ? step.requirement : step.description;
            parts.push(`步骤「${step.title.trim() || step.id}」（${step.kind}）：${detail.trim()}`);
        }
    }
    const combined = parts.join('\n').trim();
    return clip(combined === '' ? '未命名需求' : combined, MAX_REQUIREMENT_CHARS);
}
function mergeKeywords(primary, fallback) {
    const seen = new Set();
    const output = [];
    for (const keyword of [...(primary ?? []), ...fallback]) {
        const trimmed = keyword.trim();
        if (trimmed.length < 2 || trimmed.length > 40)
            continue;
        const folded = trimmed.toLowerCase();
        if (seen.has(folded))
            continue;
        seen.add(folded);
        output.push(trimmed);
        if (output.length >= MAX_KEYWORDS)
            break;
    }
    return output;
}
export class DiscoveryService {
    options;
    parser;
    constructor(options) {
        this.options = options;
        this.parser = createLlmParser(() => this.options.services(), {
            ...(options.llmProvider === undefined ? {} : { provider: options.llmProvider }),
            ...(options.llmModel === undefined ? {} : { model: options.llmModel }),
        });
    }
    async discover(input, signal) {
        const requirement = buildRequirementText(input.process, input.stepId, input.text);
        const localText = input.text.trim() === '' ? requirement : input.text;
        const local = extractKeywords(localText);
        const services = this.options.services();
        const timeout = AbortSignal.timeout(this.options.timeoutMs);
        const combined = AbortSignal.any([signal, timeout]);
        const [parsed, base, market] = await Promise.all([
            this.parser.parse({ text: requirement }, combined),
            collectBaseSources(services, {
                ...(this.options.skillCwd === undefined ? {} : { skillCwd: this.options.skillCwd }),
                timeoutMs: this.options.timeoutMs,
                signal: combined,
            }),
            collectMarketSources(services.pluginMarket, local.keywords, {
                enabled: this.options.marketEnabled,
                timeoutMs: this.options.marketTimeoutMs,
                signal: combined,
            }),
        ]);
        const keywords = mergeKeywords(parsed.parse?.keywords, local.keywords);
        const descriptors = [
            ...base.descriptors,
            ...market.descriptors,
        ];
        const candidates = rankCandidates(descriptors, keywords, MAX_RANKED);
        const now = this.options.now ?? (() => new Date());
        return {
            intent: parsed.parse?.intent ?? local.intent,
            keywords,
            constraints: parsed.parse?.constraints ?? {},
            candidates: [...candidates, directModelCandidate(), humanCandidate()],
            llm: parsed.status,
            sources: [...base.notes, ...market.notes],
            generatedAt: now().toISOString(),
        };
    }
}
