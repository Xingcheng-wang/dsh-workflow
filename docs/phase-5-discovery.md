# Phase 5: Requirement Discovery and Capability Binding

Phase 5 turns the 需求与能力 inspector tab from a placeholder into a working
discovery surface. A requirement is parsed by the DSH model when one is
available, matched against installed tools, skills, and plugin bundles, then
against configured plugin market indexes. Falling back to deterministic keyword
matching is part of the feature, not an error state: the UI says
**已回退关键词匹配** and keeps working.

Nothing is installed automatically. A market candidate can be bound while it is
still unresolved; publishing then reports a warning and continues. Binding is
metadata attached to the process and does not change the Phase 3 simulated
runner.

## User flow

1. Open a process in **专业** view and choose **需求与能力**.
2. Write the process requirement, or keep the process description.
3. Optionally choose the step that should receive the binding.
4. Click **解析需求**.
5. Review the intended keywords, constraints, and ranked candidates.
6. Click **绑定** on a candidate, or **查看** to leave for the Plugins page.
7. Bindings survive reload and two-tab sync; **解绑** removes one.
8. Publishing a draft with unresolved bindings shows a warning notice with each
   affected step, but still publishes.

## Ladder and ranking

Discovery collects in this order:

1. Tools from `ctx.tools.getAll()`.
2. Skills from `ctx.skills.list({ cwd, signal })`.
3. Installed plugin bundles from `ctx.pluginManager.listBundles()`.
4. Uninstalled entries from configured `ctx.pluginMarket` indexes.
5. The direct-model fallback (`直接由大模型实现`).
6. The human fallback (`人工处理`).

Ranking is local and deterministic, with no vector index:

- exact name or id match: `120 + keyword length`
- name/id contains the keyword: `70 + keyword length`
- tag contains the keyword: `42 + keyword length`
- description contains the keyword: `22 + keyword length`
- no match: source-order fallback score, at most six such manual options

Chinese synonyms are expanded both ways, so `quote` also matches `报价` and
`询价`; `shanghai` also matches `上海`. Every candidate carries its source and a
short reason such as `名称包含「海运」` or `未安装，需在插件页手动安装`.

The tool source reports a note when the PTC root exposes only `run_code`, so the
UI does not imply that every installed tool is visible to the active root.

## LLM parsing

`POST /trade-flow/api/discover` calls `ctx.llm.stream` with a prompt that asks
for one JSON object:

```json
{
  "intent": "一句话概括用户想完成的事",
  "keywords": ["中文业务词", "english term"],
  "constraints": { "destination": "釜山" }
}
```

The response is validated with Zod. `constraints` values may be strings,
numbers, or booleans and are coerced to strings, because models often return
`"carrier_quotes": 3` instead of `"3"`. The parser strips Markdown fences and
extracts the first complete JSON object.

Provider and model resolution:

1. `llm.provider` + `llm.model` from the plugin Config, when both are set.
2. The DSH default selection from `agentDefaultModel.currentSelection()`.
3. The first registered provider and its first listed model.
4. No provider/model: `llm.status = "unavailable"`, local keywords only.

A model failure or invalid payload becomes `llm.status = "fallback"` with a
sanitized message. Provider API keys matching `sk-...` and bearer tokens are
redacted before the message reaches the UI.

The requirement prompt is capped at 8,000 characters, output at 1,500 tokens,
temperature 0. No attachment content is sent to the model.

## Local keyword fallback

`extractKeywords` uses `Intl.Segmenter('zh-CN')` for word-like Chinese and Latin
segments, a stopword list, and a trade/logistics synonym table (货代、报价、海运、
订舱、报关、单证、船期、汇率、提醒、表格…). Domain matches are added first in text
order, then English aliases, then general segments, capped at 14 keywords. The
intent is the user's requirement clipped to 120 characters, not the whole
process context.

## Binding model

```ts
interface CapabilityBinding {
  stepId: string
  source: 'tool' | 'skill' | 'plugin' | 'market' | 'model' | 'human'
  capabilityId: string
  name: string
  reason: string
  resolved: boolean
  installTarget?: string
  boundAt: string
}
```

`ProcessRecord.bindings` is keyed by step id and is mutable business data like
`presets`: changing it does not bump `revision` or `updatedAt`, so a binding can
be edited without creating a stale-draft conflict. The store prunes bindings
when their step is deleted.

`PublishedSnapshot.bindings` captures the map at publish time. Export/import
carries it inside the `tradeflow` envelope; older exports without `bindings`
import with an empty map. Old store files and Phase 3/4 run files are normalized
with `bindings: {}`, so no migration step is required.

`POST /processes/:id/bindings` accepts:

```json
{ "stepId": "n1", "binding": { "...": "..." } }
```

or `{ "stepId": "n1", "binding": null }` to unbind. Invalid or mismatched
bindings are rejected with `invalid-binding`.

## Publish warnings

`POST /processes/:id/publish` returns:

```json
{
  "process": { "...": "..." },
  "warnings": [
    "步骤「订舱」绑定的市场「演示市场插件」尚未解析（安装目标：demo-plugin）"
  ]
}
```

Warnings are derived from bindings whose `resolved` is false. They do not block
publishing. The client shows them in the editor notice with the detail list.

Resolution is frozen when the binding is created. Installing a market plugin
later does not silently flip an old binding to resolved; run discovery again
and rebind to update the decision.

## API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/trade-flow/api/discover` | Parse a requirement and return ranked candidates |
| `POST` | `/trade-flow/api/processes/:id/bindings` | Bind or unbind one step |

`POST /discover` body:

```json
{ "processId": "p-1", "stepId": "n1", "text": "查询上海到釜山的海运费" }
```

`processId` and `stepId` are optional; `text` may be empty only when a process
description supplies the requirement. `stepId` requires `processId` and must
exist in that process. All routes are owner-only and use the existing same-origin
auth gate.

## Config

| Key | Default | Meaning |
|---|---|---|
| `llm.provider` / `llm.model` | unset | Override the DSH default model |
| `skillCwd` | server cwd | Workspace root passed to `ctx.skills.list` |
| `discoveryTimeoutMs` | `25000` | Overall discovery deadline (1s–120s) |
| `marketEnabled` | `true` | Query configured plugin market indexes |
| `marketTimeoutMs` | `6000` | Per-market request deadline (0.5s–30s) |

Settings are deployment configuration, not business data; they belong in the
plugin Config surface and do not travel with a process.

## Security and limits

- Owner-only, same-origin HTTP + SSE; no new external write surface.
- No automatic installation, enablement, or marketplace mutation.
- Market reads only configured indexes; no arbitrary user URL is fetched.
- Requirement text is capped at 8,000 characters; model output at 1,500 tokens.
- Provider errors are sanitized; logs do not receive the raw prompt.
- Bindings are metadata for planning and auditing. Phase 3 execution remains
  simulated; a binding does not invoke the tool it names.
- Tool visibility depends on the active registry root. Under the PTC root only
  `run_code` may be visible and the UI reports that explicitly.
- No vector search, embedding service, or cross-process capability cache.
- Market candidate names are display titles; the package identity is kept in
  `capabilityId` and `installTarget`.
- Binding resolution is a snapshot of discovery time, not a live health check.

## Tests and acceptance

- `tests/discovery.test.ts` — keyword extraction, synonym ranking, binding
  validation, publish warnings.
- `tests/llm-parser.test.ts` — JSON extraction, Zod validation, numeric
  constraint coercion, provider resolution, fallback and sanitization.
- `tests/discovery-service.test.ts` — source ladder, market filtering, source
  errors, market disabled, 8k prompt cap.
- `tests/store-bindings.test.ts` — bind/unbind without revision bump, step
  pruning, snapshot capture, export/import round trip.
- `tests/api-discovery.test.ts` — owner gate, request validation, missing
  process/step, bind/unbind, publish warnings.

`npm run check:all` passes with **188 tests in 21 files**.

Real DSH 0.2.3-alpha.4 acceptance on 2026-12-06:

- `ctx.llm.stream` resolved `deepseek-official / deepseek-flash` and returned
  valid `intent`, `keywords`, and `constraints`.
- 8 candidates from the installed sources plus the two fallbacks; no console
  errors.
- A binding survived a full page reload and was visible in 已绑定能力.
- Publishing a draft with an unresolved market binding produced the warning
  notice and still published.
- `查看` left the workbench and opened the Plugins panel through the cross-plugin
  `pluginNavigation` service.

![Requirement discovery](demo/phase-5-discovery.png)

![Binding persisted](demo/phase-5-binding.png)

![Dark Ledger](demo/phase-5-discovery-dark.png)

![Publish warning](demo/phase-5-publish-warning.png)
