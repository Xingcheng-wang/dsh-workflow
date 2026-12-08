# Phase 9 — Flow Studio and graph engine

Implemented on 2026-12-07/08. This phase replaces the fixed four-step editor
with a registry-driven workflow Studio while keeping the plugin self-contained
(no fork of a third-party plugin, no new runtime dependency).

## What is in the Studio

- **Three-section node library**: 信源 (Source), 控制 (Control), 动作
  (Action). Each section expands/collapses and has search plus an
  全部/工具 filter. 信源 includes file, HTTP, sample and existing-dataset
  data sources; 动作 contains the human/Agent/action and custom-tool nodes.
- **35 node presets** over seven engine primitives:
  - `event`: manual, schedule and internal-event triggers; wait nodes.
  - `router`: exclusive gateway (one branch) and parallel gateway
    (fan-out/join).
  - `call`: subflow and bounded ForEach presets (implemented in Phase 12;
    child runs, published target checks, cycle/depth limits and sequential
    iteration).
  - `end`: success/failure end.
  - `human`: input tasks and approvals.
  - `agent`: generic Agent task and trade quote comparison.
  - `action`: log action and HTTP action.
- **Data sources and outputs**: 信源 nodes upload or pull CSV/JSON, store
  parsed rows as JSONL datasets, and return only metadata + a 20-row preview
  through the graph. 动作·导出数据集 materializes a CSV/JSON artifact; the run
  panel lists datasets, preview rows and download links. Datasets, uploaded
  files and artifacts live under `studio/data/`.
- **Trade presets**: 询盘登记, 报价比较（演示）, 报价审批, 单证收集, 订舱确认,
  船位追踪（等待回传）, 出运日志, 异常处理, 物流复盘. Trade presets reuse the
  same primitives, so the engine switches on `primitive`, never on the id.
- **Logistics decision pack**: 示例报价数据 → 物流方案择优 → 最优性复核 →
  排他网关（仍最优/需更新）→ 方案确认 → 物流监督等待 → 物流复盘 → 导出
  `logistics-review.json`。This is seeded as **外贸物流择优与复盘**.
- **Workflow config and variables**: 流程设置 edits a key/value config table.
  Each run snapshots it as `run.config` and injects it into the start payload;
  `{{config.key}}` works in source/HTTP templates, custom tools and export
  filenames. The 设置变量 action writes `vars.key` for downstream templates.
- **Custom tools**: the 动作 section has a 自定义工具 group. A tool definition
  is name + description + icon + parameters + one implementation
  (`log`, `http`, or `agent`). Tools are saved in the workflow's `tools` array,
  turned into node types on demand, and copied into each node as a snapshot so
  a run keeps the definition it started with. The trade execution presets are
  shown in this group as built-in tools; the booking/tracking waits stay in
  the 控制 section because they are control primitives.
- **Canvas authoring**: drag or click to add, connect handles, move nodes,
  double-click a card title to rename, double-click empty canvas for a quick
  add menu, delete nodes/edges with the keyboard, structure-first auto-layout,
  fit/zoom/minimap.
- **Schema inspector**: every node type declares fields; the inspector renders
  text, textarea, number, boolean, select, form-field and branch-condition
  editors. Required human-form fields are enforced when the task is submitted.
- **Edges**: cubic Bezier (`getBezierPath`, curvature 0.3), branch labels,
  delivered/dead styling, arrow markers, and active-run dash motion.
- **Persistence**: workflow edits autosave with an optimistic `revision`;
  publishing validates the graph and stores `publishedVersion`.
- **Human inbox**: aggregate pending tasks across runs, show upstream payload,
  typed form, note, approve/reject or submit.
- **Run panel**: node timeline, pending waits with a JSON event payload,
  pending-task shortcut, and the latest 80 log lines.
- **Theme**: light/dark Ledger tokens, global font scale via the existing
  settings dialog, responsive inspector overlay below 1400 px content width.

## Structure-first layout

`layoutNodesStructured` ranks nodes by longest path from the roots, groups
nodes at the same rank into a column, and stacks parallel siblings vertically
inside that column. Sequential ranks are placed left-to-right with no
automatic wrapping. This preserves the visual grammar of split/join and
exclusive branches: quotes and documents sit above/below each other between
the split and join, while the linear approval → booking → shipment chain reads
as a continuous path. Auto-layout only changes positions; it never rewires
edges. The canvas starts at the trigger at 72% zoom; **适应画布** still gives a
full overview.

## Engine semantics

Runs snapshot the graph at start, so editing a workflow never retargets an
active run. State is persisted per run under
`$DSH_HOME/data/trade-flow/studio/runs/`.

- **Message envelope**: each edge delivery appends the upstream output object
  to the target's `nodeInputs`; execution nodes merge their incoming objects
  and their own result into the next message.
- **Exclusive gateway**: evaluates branches in order, picks the first match,
  falls back to the single default branch, delivers only that branch port, and
  marks the other outgoing edges dead. Dead paths propagate until a parallel
  join, which can proceed with the delivered subset once every incoming edge is
  decided.
- **Parallel gateway**: emits to every outgoing edge; on a join it waits until
  every incoming edge is delivered or dead, then executes once.
- **Human**: creates a persisted task, suspends the node and moves the run to
  `awaiting-human`; the decision values merge with the upstream payload and a
  `decision` field (`approved` / `rejected` / `submitted`).
- **Wait**: creates a persisted wait keyed by `eventKey`, moves the run to
  `awaiting-event`; delivering the event merges its payload and continues.
  The run-panel button is explicitly a simulation: the API receives
  `simulated: true`, the wait/output records it, and the log says
  **模拟事件已送达**. Integrations delivering real carrier events omit the flag.
- **Agent**: creates a real child DSH Agent through `ctx.agents.create`,
  mounts the selected DSH agent preset in `setup` (default `standard`, which
  provides workspace file and command tools), submits the rendered prompt plus
  upstream JSON, waits for the turn to finish, and records the final assistant
  text and tool calls. Work mode, provider, model, reasoning effort, max tokens,
  workspace and timeout are node settings; empty provider/model means the DSH
  default. Approval requests are pinned to `never` so unattended runs cannot
  hang on an interactive approval.
- **Agent output contract**: 产物要求, 交付格式 (Markdown/JSON), and JSON 交接字段
  are explicit node settings. JSON output is parsed and validated; declared
  fields are merged into the downstream message, so the next node can reference
  `{{summary}}`, `{{artifacts}}`, etc. Agent file artifacts are real paths under
  the configured workspace and are returned in the `artifacts` array.
- **Agent preview**: outputs render through the DSH client Markdown component,
  with an expandable full-screen preview and structured JSON field cards.
- **Agent questions**: when `ask_user_question` is allowed, the runner maps the
  DSH user-question waterfall into a Studio inbox task. The run pauses in
  `awaiting-human`; submitting the task resolves the pending question and the
  Agent continues. The task payload is marked `agent-question`.
- **Trade quote demo**: trade quote comparison still generates deterministic
  sample quotes and marks the output `simulated: true`; it is not a real
  carrier feed. Sample data, simulated event delivery and dry-run HTTP tools
  are also labelled in the run panel.
- **Action**: log writes a run-log entry. HTTP defaults to `dryRun: true` and
  only sends a request when `dryRun` is explicitly off; http/https only,
  15 s default timeout, bounded response text.
- **Custom tools**: a node whose `tool` snapshot exists resolves to a generated
  node type. `log` tools render their message template and append it to the run
  log; `http` tools render method/URL/body templates and honor the tool's
  dry-run flag; `agent` tools create a real DSH Agent with the rendered prompt
  and support the same question bridge when the host exposes
  `ask_user_question`.
  Templates use `{{parameterKey}}` and can read upstream message fields as well
  as the node's own parameter values.
- **Failure**: a node error cancels other active nodes/tasks/waits and marks the
  run failed. A failure end node also fails the run.
- **Recovery**: on Host start, interrupted `running` nodes are reset to pending
  and the run resumes; awaiting human/event runs stay suspended.
- **Scheduling**: published workflows with an enabled schedule trigger are
  checked every 15 s; one active run per workflow is enforced.
- **Internal event**: `POST /trade-flow-studio/api/events` starts published
  workflows whose event trigger matches `eventKey`.
- **Loop boundary**: arbitrary graph back-edges are rejected. Use a bounded
  ForEach or a published subflow; unbounded While/Until loops are not
  supported.

## API

All routes are owner-only under the DSH web server. The prefix is
`/trade-flow-studio/api`.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/bootstrap` | workflows, recent run summaries, pending tasks |
| GET | `/health` | readiness and workflow count |
| POST | `/files` | upload a CSV/JSON/text file (raw body, ≤20 MB) |
| GET | `/datasets` | list parsed datasets |
| GET | `/datasets/:id` | dataset metadata + preview |
| GET | `/datasets/:id/rows` | bounded rows for preview |
| GET | `/artifacts/:runId/:name` | download an exported artifact |
| GET/POST | `/workflows` | list / create (starter trigger → end) |
| GET/PATCH/DELETE | `/workflows/:id` | read / optimistic graph update / delete |
| POST | `/workflows/:id/publish` | validate and publish |
| POST | `/workflows/:id/runs` | start a run |
| GET | `/runs` | recent run summaries |
| GET | `/runs/:id` | full run snapshot and logs |
| POST | `/runs/:id/cancel` | cancel a run |
| POST | `/runs/:id/tasks/:taskId/decide` | approve/reject/submit a human task |
| POST | `/runs/:id/waits/:nodeId/receive` | deliver a wait event |
| GET | `/tasks` | pending human tasks across runs |
| POST | `/events` | raise an internal event and start matching workflows |

Workflow storage lives at `$DSH_HOME/data/trade-flow/studio/workflows.json`;
run files live in `studio/runs/`. Uploaded files, parsed datasets and exported
artifacts live under `studio/data/{files,datasets,artifacts}`. All writes use
the atomic-write utility; files are mode `0600`, directories `0700`.

## Files

- `src/shared/studio.ts` — data model, field/form/branch types, workflow
  config, limits.
- `src/shared/studio-registry.ts` — 35 presets, default fields, demo graphs,
  structure-first layered layout.
- `src/shared/studio-tools.ts` — custom tool normalization, generated node
  types, parameter defaults, template rendering.
- `src/shared/studio-data.ts` — dataset/file/artifact metadata contracts.
- `src/host/studio/data.ts` — CSV/JSON parser, dataset/file/artifact store.
- `src/shared/studio-validate.ts` — runnable/publish validation.
- `src/host/studio/store.ts` — workflow and run persistence.
- `src/host/studio/engine.ts` — graph execution, inbox, waits, scheduler,
  recovery, Agent question bridge, log/HTTP actions.
- `src/host/studio/agent-runner.ts` — real child DSH Agent creation, model and
  reasoning settings, tool-call capture, timeout/cancellation, question
  callback and cleanup.
- `src/host/studio/api.ts` — owner-only routes.
- `src/client/StudioPage.tsx` — page controller, autosave, run polling.
- `src/client/components/studio/*` — rail, palette, canvas, node card, edge,
  inspector, run drawer, task inbox, icons.
- `src/client/styles/studio.css` — Studio layout and visual system.
- `tests/studio-engine.test.ts` — approved path and rejected path end-to-end.
- `tests/studio-registry.test.ts` — categories, layout, demo validation.

## Acceptance record

Verified in the internal DSH browser on 2026-12-08:

1. Opened 流程工作台 from the DSH sidebar; the Studio loaded the seeded demo.
2. Structure-first layout showed the 13 demo nodes and 13 Bezier edges in one
   left-to-right sequence, with
   quote/document and booking/exception branches stacked in their shared
   columns; fit/zoom controls and minimap worked.
3. Selected 报价审批: the schema inspector rendered title, description and
   approval fields; selection did not move the node.
4. Created a second workflow (2-node starter), added 人工任务 from the palette,
   confirmed autosave (`revision` increased), saw validation report 3 issues,
   deleted the node, saw validation pass, published v3, then deleted the test
   workflow.
5. Edited a card title inline and confirmed the title persisted to the Host.
6. Ran the demo from the top bar:
   - inquiry task appeared in the inbox; submitting the form advanced through
     quote comparison, the log action, and the parallel join;
   - the approval task appeared; approving it selected the `approved` branch
     and suspended at 订舱确认;
   - delivering `{"soNumber":"S/O-2026-001"}` completed 出运登记 and the
     end node; run status became `completed`, and the booking output contains
     the S/O number plus the simulated quotes.
7. Created a custom log tool (记录承运人备注) from the 动作 → 自定义工具 group;
   it persisted into the workflow `tools`, appeared in the palette, and adding
   it created a `tool.*` node with its parameter form and tool snapshot. The
   tool was then edited to v2 from the node inspector; both the workflow tool
   and the node snapshot updated. The tool node was removed and the demo
   returned to a valid 13-node graph with the tool definition retained.
8. The existing global font-scale dialog opened and applied.
9. Uploaded a CSV through the Studio file route and verified the stored file
   metadata and bytes; the engine test parsed an uploaded CSV into a 2-row
   dataset and exported it back to a downloadable artifact.
10. Ran **外贸物流择优与复盘** end-to-end in the browser:
    - 示例报价数据 created a 6-row dataset and 20-row preview exposed to the
      run panel;
    - 物流方案择优 selected SINOKOR under the default cost/transit/reliability
      weights; 最优性复核 returned `stillBest: true`; the stable branch reached
      方案确认;
    - approving the plan, delivering `vessel-departed` and `vessel-arrived`,
      submitting 物流复盘, and exporting produced a downloadable
      `logistics-review.json` (7.2 KB) containing the best quote, six quote
      rows and the review context.
11. Toggling the recheck's 模拟信息变动 field is covered by an engine test that
    selects the changed branch and routes to the update-plan human task.
12. Added and autosaved `defaultMarket=韩国` in 流程设置 → 流程配置; the Host
    persisted it and new runs snapshot it into `run.config` (engine test also
    verifies `{{config.defaultMarket}}` and the 设置变量 action).
13. Final `npm run check:all` passed: host/client typecheck, 270 tests,
    host and client builds. The final guest tutorial has 15 nodes and covers
    account context, human intake, exclusive routing, approval and rejection,
    parallel execution, an Agent task, runtime variables, logs and two endings.

## Deliberate limits / next

- Generic Agent nodes and custom Agent tools run real DSH Agents. The trade
  quote preset is still a deterministic demo and is labelled as such; real
  carrier quote/tracking adapters remain a later integration step.
- Approval requests inside a workflow Agent are pinned to `never`. Enabling
  interactive approvals is not exposed yet; only `ask_user_question` can pause
  the run through the inbox.
- Agent questions are live-only. A Host restart fails the affected run with a
  clear message because the child Agent session cannot be resumed or answered.
- Subflow and ForEach are implemented with same-account published targets,
  bounded child runs, cycle/depth checks, cancellation propagation and parent
  result aggregation. They do not support arbitrary graph cycles or unbounded
  While/Until loops.
- Custom tools support log / HTTP / Agent handlers only; there is no arbitrary
  script execution. HTTP is dry-run by default and there is no credential store
  yet.
- Built-in trade presets are static registry types; they are grouped as built-in
  tools but cannot be edited through the tool editor. Creating and editing
  custom tools is supported.
- Human task values are flat; tool parameters are flat and support text,
  textarea, number and date.
- No undo/redo, templates marketplace, or import/export for the new model.
- Data sources parse the whole file in memory up to 100k rows / 20MB; chunked
  streaming and large-file spill are the next data step. There is one source
  per flow in this phase.
- The feedback demo is a single recheck pass; changed cases stop at 更新物流方案
  and wait for the next run. Bounded ForEach is available for batch work, but
  arbitrary graph cycles and unbounded While/Until loops remain unsupported.
- Config values are plain workflow fields and appear in run snapshots; a
  secret store is not implemented yet.
- One active run per workflow; schedule state is in-memory and resets on Host
  restart.
- Human form values are flat strings/numbers; attachments and typed records
  from the older preset model are not yet wired into Studio tasks.
