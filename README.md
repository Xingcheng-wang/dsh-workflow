# dsh-trade-flow

[![DSH Plugin](https://img.shields.io/badge/DSH-plugin-0F766E?style=flat-square)](https://github.com/Xingcheng-wang/dsh-workflow)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.2.3--alpha.4-1F2937?style=flat-square)](https://github.com/deepseek-ai/deepseek-harness)
[![Release](https://img.shields.io/github/v/release/Xingcheng-wang/dsh-workflow?style=flat-square)](https://github.com/Xingcheng-wang/dsh-workflow/releases)

A visual business-process workflow studio for DeepSeek Harness. Build and run
flows from three sections — **信源 / 控制 / 动作** — with typed data sources,
exclusive and parallel control, human approvals, custom tools, offline
China–Korea logistics routes, and downloadable run artifacts.

- **Repository:** <https://github.com/Xingcheng-wang/dsh-workflow>
- **Packaged plugin:** `dsh-trade-flow` (DSH bundle + web client)

## Build

```bash
pnpm install
pnpm build
```

On this Windows checkout, `pnpm` is not on PATH in Git Bash. Use the harness
binary `D:/00Workstation/K_next/deepseek-harness-master/node_modules/.bin/pnpm`
instead. In PowerShell, `pnpm.cmd` (pnpm 12.x) also works.

## Host API

The Host surface lives under `/trade-flow/api` and is owner-only: requests
without the DSH session are rejected. See
[docs/phase-2-model.md](docs/phase-2-model.md) for the current v2 routes,
state machine, limits, and migration rules; [docs/phase-1-host.md](docs/phase-1-host.md)
records the original Phase 1A host surface.

## Client shell

The workbench page loads the process list over HTTP and subscribes to the Host
SSE stream, so two open tabs stay in sync. It has a process rail, a canvas
surface, an inspector with live metadata, and a focus view. See
[docs/phase-1-client.md](docs/phase-1-client.md) for the data flow, UI map, and
known limits.

## Process editor (Phase 2)

The canvas now edits a versioned process definition: add the four step kinds,
rename and describe steps, drag them, connect and delete edges, then save
explicitly. Publishing locks the canvas and stores a snapshot; **继续编辑**
creates the next draft. Pin sorts a process to the 置顶 section, and JSON
export/import uses a strict `tradeflow` envelope with a new draft on import.

The process rail, canvas, inspector, focus view, light/dark Ledger theme, and
two-tab SSE sync all remain. See
[docs/phase-2-model.md](docs/phase-2-model.md) for the model, API, limits,
migration, and acceptance record.

![Process editor](docs/demo/phase-2-editor.png)

## Simulated runner (Phase 3)

A published snapshot can now be run. Simulated Agent and auto steps advance
automatically; human and external-wait steps stop for input. Runs persist,
survive a Host restart as `interrupted`, and can be paused, resumed, or
cancelled. The professional canvas shows live step status, the inspector has a
live 记录 tab, and the focus view is a run cockpit with the step rail, current
step, input form, logs, controls, and history. Two tabs stay in sync through the
workbench SSE stream plus a per-run stream.

See [docs/phase-3-runner.md](docs/phase-3-runner.md) for the run model, API,
SSE, limits, deliberate boundaries, tests, and acceptance record.

![Focus run cockpit](docs/demo/phase-3-focus.png)

## Information collection presets (Phase 4)

Four trade presets are now part of the process and the run: quotes, forwarder
contacts, status timelines, and document checklists with attachments.
Process-level switches stay editable after publishing; step-level tri-state
overrides travel with the draft. A run freezes the effective selection at start,
so later switch changes never retarget history. Simulated Agent/auto steps seed
one sample record per enabled preset; users can add typed records and attach
documents while a run is active. The inspector and focus cockpit show rich
records, coverage, and live counts across two tabs.

See [docs/phase-4-presets.md](docs/phase-4-presets.md) for the model, schemas,
API, file limits, tests, and acceptance record.

![Information collection in the focus cockpit](docs/demo/phase-4-focus-presets.png)

## Requirement discovery and capability binding (Phase 5)

The **需求与能力** inspector tab now parses a requirement with the DSH model,
then walks the capability ladder: installed tools, skills, installed plugin
bundles, configured plugin market indexes, direct model implementation, and
human handling. Ranking is deterministic (exact name, name, tag, then
description) with Chinese/English synonym expansion; when the model is missing
or returns invalid JSON, the UI says **已回退关键词匹配** and keeps working.

Candidates can be bound to a step without installing anything. Bindings persist
across reloads, travel with export/import, and are captured in the published
snapshot. Publishing with unresolved bindings shows a warning with each affected
step but does not block. **查看** leaves for the Plugins page through the
cross-plugin navigation service; installation remains an explicit user action.

See [docs/phase-5-discovery.md](docs/phase-5-discovery.md) for the model, API,
prompt/fallback behavior, config keys, security limits, and acceptance record.

![Requirement discovery](docs/demo/phase-5-discovery.png)

## Offline China–Korea map (Phase 6)

The expanded map is now a fully offline PMTiles archive rendered by MapLibre:
China, Korea, and the adjacent seas at z0–z8, with a Host Range/206 route,
HTML-marker port labels, a themed dashed route, and a moving vessel. Routes are
precomputed port-to-port paths from NGA World Port Index coordinates on the
Eurostat maritime network (searoute-ts), not hand-drawn curves. The map is
mounted only while expanded: split view inside the canvas column, fullscreen on
demand, Esc to return. The inspector/focus thumbnail stays a lightweight SVG.

No glyph server, API key, or online tile is used. If WebGL is unavailable or
`assets/east-asia.pmtiles` is missing, the built-in SVG route remains with a
clear notice. `npm run build:map` regenerates the 27 MB Protomaps extract; the
asset and its ODbL metadata are committed for normal builds.

See [docs/phase-6-map.md](docs/phase-6-map.md) for the asset version, Range
contract, style/label design, tests, and acceptance record.

![Offline map in split view](docs/demo/phase-6-map-split.png)

## Logistics tracking foundation (Phase 6.2)

The inspector now has a **物流追踪** tab for the customer's internal logistics
system. It defines the tracking contract and provider seam, but the crawler is
not connected yet because the system URL, auth method, and response sample are
not available. While unconfigured, the tab disables all query fields and says
so; it never shows a guessed vessel position, route, or status. The map is
explicitly labelled **计划航线** (planned) and is not used by tracking.

See [docs/phase-6.2-tracking-foundation.md](docs/phase-6.2-tracking-foundation.md)
for the contract, API, tests, and the exact customer inputs needed to implement
the internal-system provider.

![Tracking foundation](docs/demo/phase-6-tracking.png)

## Guided tour, live status, and pane-responsive layout (Phase 7)

A nine-step beginner tour now opens once on first use and can be reopened from
the **?** button. It spotlights the rail, canvas, publish controls, inspector
tabs, map, tracking tab, and help entry, with keyboard navigation and a
compact bottom-sheet form. Every card stays inside the plugin pane.

Run, step, save, and sync states now have a restrained motion language: a
running orbit, an awaiting-input beacon, a drawn check, a single failed shake,
a dashed interrupted orbit, a dirty-save beacon, and a sync ripple. All of it
is CSS-only and disabled under reduced motion.

The layout now uses **container queries on `.tf-page`**, because the DSH main
panel is often narrower than the browser window. Rail and inspector become
off-canvas drawers over the canvas below a 900 px pane, the focus run becomes
one column below 980 px, and the tour becomes a bottom sheet below 720 px.

See [docs/phase-7-guidance.md](docs/phase-7-guidance.md) for the step list,
motion table, breakpoints, and acceptance record.

![Guided tour](docs/demo/phase-7-tour.png)

![Completed run with status motion](docs/demo/phase-7-status.png)

## Direct canvas authoring and settings (Phase 8)

The canvas is now the primary editor. **Right-click** anywhere or
**double-click empty canvas** to create any of the four step kinds at that
point. **Double-click a card** to edit it inline: the kind is a dropdown, the
title and description are text fields, and edits go straight into the draft.
Published processes remain read-only until **继续编辑** creates a draft.

**通用设置** (the gear) adds a global font scale of 90/100/110/120%, persisted
per browser and applied to every typography token through `--tf-font-scale`.

The minimap is rebuilt as a 168 × 104 dock with **− / zoom% / + / 适应**
controls, pannable and zoomable navigation, kind-colored nodes, and a fixed
200 × 150 SVG overflow that previously drew outside its 128 × 84 frame.

See [docs/phase-8-canvas.md](docs/phase-8-canvas.md) for the interaction table,
font-scale implementation, and acceptance record.

## Studio: three-section workflow engine (Phase 9)

The plugin now opens a **Flow Studio** page built on a registry-driven node
model instead of the old fixed four-step editor. The left sidebar has exactly
three expandable sections — **信源 / 控制 / 动作** — with 30+ node presets.
信源 covers manual, schedule and event starts plus sample, file, HTTP and
existing-dataset sources; 控制 covers waits, exclusive/parallel gateways and
ends; 动作 covers human tasks, approvals, Agent tasks, log/HTTP actions,
logistics optimization/recheck, review, dataset export, custom tools and the
trade presets. Nodes can be
dragged or clicked in, edited on the card (double-click the title), and
inspected through schema-generated fields, including branch and human-form
editors.

The host runs a real graph engine under `/trade-flow-studio/api`: typed
messages move along edges, exclusive gateways select one branch with a default,
parallel gateways fan out and join, human tasks suspend in an inbox, waits
suspend until an event is delivered, and runs persist with logs, outputs and
attempts. The demo **中韩贸易 · 询盘到出运** can be run end-to-end: submit the
inquiry, approve the quote, deliver the simulated `booking-confirmed` event,
and watch the shipment end node complete. Agents and HTTP actions are clearly
marked simulated / dry-run until the DSH-session and carrier adapters land.

Edges use smooth cubic Bezier curves. **按结构排布** lays the graph out by
structure: parallel branches share a column and stack vertically, while a
sequential chain reads left-to-right without automatic wrapping. The canvas
starts at the trigger; use **适应画布** for an overview. The inspector becomes an
overlay below 1700 px so the canvas keeps the width it needs.

The **动作** section now has a **自定义工具** group. A tool is a parameterized
function-like node with a name, icon, parameters, and one implementation
(log / HTTP / Agent). Teams can define reusable tools in the tool editor; the
existing trade action presets appear in the same group as built-in tools,
while the two trade wait presets stay in **控制** because they are control
primitives.

Workflow edits autosave with optimistic revisions; **发布** validates the graph
before publishing.

See [docs/phase-9-studio.md](docs/phase-9-studio.md) for the primitive model,
node catalog, API, storage, limits and acceptance record.

## 信源、物流择优与复盘 (Phase 10)

The three top-level groups are now **信源 / 控制 / 动作**. 信源 includes the
manual/schedule/event starts plus data sources: upload CSV/JSON, pull an HTTP
endpoint, reuse an existing dataset, or use a generated sample. Parsed rows are
written as JSONL datasets; only metadata, columns and a 20-row preview travel
through the graph, so run files do not store the whole table.

The seeded **外贸物流择优与复盘** flow demonstrates the target scenario:

```
示例报价数据（信源）
→ 物流方案择优（成本/时效/可靠性）
→ 最优性复核（信息变动反馈）
→ 排他网关（仍最优 / 需更新）
→ 方案确认 → 监督开船 → 监督到港 → 物流复盘 → 导出 logistics-review.json
```

Open the run panel to preview the quote dataset and download the export. The
review values (`实际费用`, `实际运输天数`, `异常原因`, `承运人评分`) are included
in the JSON artifact via the export node's **包含运行上下文** option.

Workflow configuration is edited in **流程设置 → 流程配置**. Entries are injected
into the run as `config` and can be referenced as `{{config.key}}` in source
URLs, HTTP actions, custom tools and export filenames. The **设置变量** action
writes `vars` for downstream templates.

Data lives under `$DSH_HOME/data/trade-flow/studio/data/` (`files/`,
`datasets/`, `artifacts/`). Current limits are 20MB per upload, 100k parsed
rows, and one source per flow; chunked/streaming execution is the next step.
The previous 询盘到出运 demo remains available.

See [docs/phase-9-studio.md](docs/phase-9-studio.md) for the updated primitive
model, source/data nodes, API and acceptance record.

## Local install

Verified on 2026-12-06 against a local DSH 0.2.3-alpha.4 build.

1. Open the DSH Web **Plugins** (插件) page and choose **Add plugin** (添加插件).
2. Enter the local spec, using the absolute path of your checkout:

   ```text
   link:<absolute path to trade-flow-workbench>
   ```

3. Confirm install. The dialog reports `dsh-trade-flow 0.1.0` as installed and
   asks for a restart.
4. Make sure the plugin card's switch (**Enable dsh-trade-flow**, 启用) is on.
   In this environment the switch was still off after install; turning it on
   added `dsh-trade-flow` to the profile's `dsh.profile.bundles` and reported
   `restart-required` (`package-moved`).
5. Restart DSH Web and reload the page. This project has no DSH CLI: run
   `pnpm dsh web --no-open` from the DeepSeek Harness checkout
   (`deepseek-harness-master`) with that checkout's pnpm, or restart the
   installed DSH app.
6. Open **流程工作台** from the sidebar; the page opens in the main panel with
   the header and the React Flow and MapLibre panels.

`package-moved` means the bundle was linked into the DSH profile rather than
copied into it, so the profile loads it only after one DSH restart.
