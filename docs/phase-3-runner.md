# Phase 3 simulated runner

Implemented and accepted on 2026-12-06 against DSH `0.2.3-alpha.4`.

## What is real

- A published process snapshot can be started as a run. The run embeds the
  snapshot it started from, so later edits, re-publishing, or deleting the
  process never change what the run displays or executes.
- Four step kinds execute through one registry: simulated Agent, deterministic
  auto-tool stub, human input gate, and external-wait gate. Simulated steps are
  labelled as such in the UI and never call a real model or tool.
- Runs progress live in the professional canvas and in the focus cockpit.
  Human and wait steps stop at `awaiting-input`; submitting the form resumes
  the step and writes a collected record.
- Pause takes effect at the next step boundary. A step that is already waiting
  for input pauses immediately. Resume rewinds an interrupted active step to
  pending. Cancel aborts the executor and marks remaining steps skipped.
- Runs persist under `$DSH_HOME/data/trade-flow/runs/`. A Host restart turns
  in-flight runs into `interrupted`; the user resumes from the first unfinished
  step.
- Two open tabs discover runs through the workbench SSE summary stream. The
  detail stream keeps every tab's progress in sync.
- The professional view shows step status badges, progress, animated active
  edges, a run header, and a live 记录 tab. The focus view is a run cockpit with
  the step rail, current step, input form, logs, controls, key numbers, route
  sketch, and recent history.
- Light/dark Ledger themes and `prefers-reduced-motion` are supported.

## Storage

`$DSH_HOME/data/trade-flow/runs/<runId>.json`:

```json
{
  "formatVersion": 1,
  "run": {
    "id": "…",
    "processId": "…",
    "processVersion": 3,
    "mode": "simulated",
    "status": "running",
    "pauseRequested": false,
    "definition": { "version": 3, "publishedAt": "…", "name": "…", "lane": {}, "nodes": [], "edges": [] },
    "steps": [],
    "records": [],
    "startedAt": "…",
    "endedAt": "…",
    "error": { "code": "…", "message": "…" },
    "revision": 12
  }
}
```

- One file per run; atomic writes (`writeFileAtomic`, mode `0600`) under
  `withFileLock` (5 s), the same discipline as the process store.
- The runs directory is derived from the configured store file:
  `join(dirname(resolveStoreFile(config)), 'runs')`.
- `revision` increments on every persisted mutation and is the per-run SSE
  sequence.
- Retention is 20 terminal runs per process. Pruning runs on new starts and on
  a terminal transition; active runs are never pruned.
- An unreadable or invalid run file is logged and skipped; it does not break the
  process editor or other runs.

## Resolved state machine

```text
Run:
  queued ──► running ──► completed | failed | cancelled
                │
                ├─ pauseRequested ──► paused ──► running
                └─ Host restart ─────► interrupted ──► running | cancelled

Step:
  pending ──► running ──► succeeded
                │
                ├─ await-input ──► awaiting-input ──► running ──► succeeded
                └─ execution failure ──► failed

  pending / running / awaiting-input ──► skipped   (run failed or cancelled)
```

- `StepStatus` has no `interrupted` member. A Host restart rewinds an active
  step to `pending` and marks the run `interrupted`; resume re-executes it with
  `attempt + 1`.
- `paused` and `interrupted` both block a new run until resumed or cancelled.
- `skipped` is used only for steps that never completed because the run failed
  or was cancelled.
- The first failed step ends the run; remaining steps are skipped. Independent
  branches are not continued in Phase 3.
- The publisher requires at least one node; run start rejects cycles. `Kahn`
  ordering uses the definition's node order as the tie-breaker, so execution is
  deterministic. Disconnected roots are allowed and run in definition order.

## Executors

| Kind | Executor | Behaviour |
|---|---|---|
| `human` | `HumanExecutor` | emits `await-input` with `schemaId: human-input`; resumes with `{ input: { text } }` |
| `wait` | `WaitExecutor` | emits `await-input` with `schemaId: wait-advance`; resumes with `{ input: { note? } }` |
| `agent` | `SimulatedExecutor` | logs, progresses, waits `simulationStepMs` three times, returns a simulated output |
| `auto` | `AutoExecutor` | deterministic simulated tool stub; logs the binding id or `simulated-tool` |

- `simulationStepMs` defaults to 600 ms; the config allows 0–5000 ms.
- `node.config.forceFail === true` makes a simulated Agent or auto step fail
  with `simulated-failure`; this is used by tests and manual failure checks.
- Executors never write to the store. They yield `StepEvent`s; the runner
  applies each event, persists the run, and pushes SSE snapshots.
- A human/wait submission first persists `StepRun.input` and a log, then
  resolves the executor input gate. The executor yields a `record` event; the
  runner materialises the `CollectedRecord`.

## API

All routes are owner-only and same-origin.

| Method | Path | Body | Result |
|---|---|---|---|
| POST | `/trade-flow/api/processes/:id/runs` | `{}` | 201 `{ run }` |
| GET | `/trade-flow/api/processes/:id/runs` | — | 200 `{ runs: RunSummary[] }` |
| GET | `/trade-flow/api/runs/:id` | — | 200 `{ run }` |
| GET | `/trade-flow/api/runs/:id/events` | — | SSE baseline/run/ended |
| POST | `/trade-flow/api/runs/:id/pause` | `{}` | 200 `{ run }` |
| POST | `/trade-flow/api/runs/:id/resume` | `{}` | 200 `{ run }` |
| POST | `/trade-flow/api/runs/:id/cancel` | `{}` | 200 `{ run }` |
| POST | `/trade-flow/api/runs/:runId/steps/:stepId/input` | `{ input }` | 200 `{ run }` |

Start uses the process's **latest published snapshot at request time**. The run
records that version. The client shows the snapshot version it displayed and
warns if the returned `run.processVersion` differs; there is deliberately no
host-side expected-version body in Phase 3.

### Errors

- `not-published` (409), `active-run` (409), `invalid-state` (409),
  `run-full` (409)
- `invalid-graph` (400, cycle details), `invalid-input` → `invalid-body` (400)
- `not-found` (404), `run-store-unavailable` (503), `store-busy` (503)
- `payload-too-large` (413), `unsupported-media-type` (415)

The browser prefers the server's Chinese message and falls back to local
mappings in `src/client/data/errors.ts`.

### SSE

Workbench stream `/trade-flow/api/events`:

```text
event: baseline
data: {"seq": n, "processes": [...], "runs": [latest RunSummary per process]}

event: run
data: {"seq": n, "type": "run", "run": <RunSummary>}
```

- Process and run frames share one transport sequence owned by the API.
- The baseline is authoritative after reconnect. The client keeps run summaries
  in `latestRuns`; it never mixes them into `ProcessRecord`, the editor draft,
  or the editor revision.

Per-run stream `/trade-flow/api/runs/:id/events`:

```text
event: baseline
data: {"seq": <run.revision>, "run": <RunView>}

event: run
data: {"seq": <run.revision>, "run": <RunView>}

event: ended
data: {"seq": <run.revision>, "run": <RunView>}
```

- Full `RunView` frames are intentional: a Phase 3 run is bounded and this
  avoids client-side delta-merge bugs. A run that approached the 1 MiB stream
  buffer would be refused/closed; see limits below.
- The client subscribes only to non-terminal runs, closes on `ended`, keeps the
  last known state on an SSE error, and shows a stale banner while offline.
- `useRun` applies a view only when its `revision` is not older than the current
  one and ignores events for a run that is no longer selected.

## Limits

| Item | Limit |
|---|---|
| steps | 100 (inherited from graph) |
| step input / output | 16 KiB, depth 8, dangerous keys rejected |
| logs per step | 100 entries; 500 chars each |
| logs per run | 500; oldest trimmed |
| records per run | 100 |
| record payload | 16 KiB |
| run file | 2 MiB; logs, records, then oversized inputs/outputs are trimmed before write |
| runs retained per process | 20 terminal runs |
| run SSE frame | 1 MiB guard |
| simulation delay | 0–5000 ms; default 600 |

Host file compaction adds a warning log when it trims logs or records. The
Inspector shows a capped-data note when relevant.

## Client model

- `useWorkbench` owns the process list, selection, process SSE, and the
  `latestRuns` discovery index.
- `useRun(processId, latestRun)` is mounted once in `WorkbenchPage`, never in
  the focus/inspector views. It owns history, the selected run, the detail SSE
  connection, revision/selection guards, pending actions, and action errors.
- `useProcessEditor` remains the only owner of the draft, dirty flag, editor
  selection, save/publish state, and remote-edit notices. Run code never calls
  `save`, `reload`, `discard`, `clear`, or `publish`.
- Starting a run never saves the draft. The start panel and cockpit state that
  the run uses the published snapshot; a dirty draft is untouched.
- Professional canvas overlays run step statuses on editor nodes when the run
  is selected. If the draft version differs from the run snapshot, a warning
  says the canvas is the current draft and the node statuses come from the
  captured run version. The run detail itself always uses `run.definition`.
- The focus cockpit selects the running or awaiting step; if none, the first
  pending step; if the run is terminal, the failed/last completed step.
- The run rail is the stored host order, so branches use a deterministic
  execution order rather than a fabricated visual path.
- `ActionDialog` restores focus to its invoker. The run status has a polite live
  region; progress ticks are not announced every second.

## Deliberate limits and deviations

- Simulated mode only. No real Agent session, tool execution, approval bridge,
  or live process.
- Sequential execution with fail-fast. No parallel branch scheduling and no
  join semantics beyond predecessor success.
- No wait timeout, automatic retry, file attachments, run deletion/export, or
  history pagination.
- One active run per process. An interrupted run must be resumed or cancelled
  before a new run starts.
- The run snapshot is embedded; there is no process version history.
- Per-run SSE sends full snapshots, not the spec's granular
  `step/log/record/ended` frames (only `ended` is distinct).
- The professional view overlays statuses on the current draft canvas with a
  drift warning instead of adding a separate read-only run canvas. The focus
  cockpit and inspector always use the captured definition.
- If the process is deleted while a run exists, the run file and API still
  exist, but the current client cannot navigate to it after clearing the
  selected process.
- A pathological run large enough to exceed the 1 MiB SSE frame limit will not
  stream its detail; the client can still fetch `GET /runs/:id`.

## Tests

- `tests/run.test.ts`: ordering, cycles, disconnected roots, input limits,
  run creation/view/summary.
- `tests/run-store.test.ts`: atomic persistence, reload, recovery, invalid-file
  isolation, retention, active detection, log trimming.
- `tests/runner.test.ts`: full four-step run, human/wait gates, fail-fast,
  disconnected roots, pause at boundary, pause while waiting, resume, cancel,
  Host restart recovery, dispose.
- `tests/api-runs.test.ts`: start/list/get, unpublished/active/cyclic errors,
  input validation, pause/resume/cancel, 404/403/405, per-run SSE
  baseline/run/ended, global run summaries, run-store-unavailable isolation.
- `tests/reducer.test.ts`: run discovery baseline/events, no-regression guard,
  reconnect replacement, stale events.

`npm run check:all` passes: Host/client typecheck, 124 tests across 13 files,
and both builds.

## Acceptance record (2026-12-06, real DSH + Edge headless, 1440×900)

1. Opened 流程工作台; selected `Phase 2 验收 · 中韩海运` (draft v2 with published
   v1, four steps).
2. Started a run; the focus cockpit showed 运行中, 0/4, the human step
   awaiting input, the logs, route sketch, and recent-run list.
3. Submitted the human result; the Agent and auto steps ran, the wait step
   awaited; submitted the wait note; run completed 4/4 with both collected
   records in the inspector.
4. Professional view showed 已完成 100%, completed badges on all four nodes, the
   drift warning for the current draft, and the live 记录 tab.
5. Paused during the Agent step; the stamp showed 正在暂停… and the pause button
   暂停中…; at the boundary the run became 已暂停 with the next step pending.
   Continued, completed the wait, and finished 4/4.
6. Cancelled at the human step; the run became 已取消, remaining steps 已跳过,
   and restarting a new run was allowed.
7. Opened a second tab; it discovered the newly started run, submitted the human
   input from tab B, tab A advanced to the wait step, tab A advanced it, and tab
   B saw completion.
8. Injected a published process whose Agent node had `config.forceFail = true`
   through the API. The run 失败, the failed step showed `simulated-failure`, the
   following step was 已跳过, and the focus view offered 重新运行. The test
   process was deleted afterwards.
9. Restarted the DSH Web Host while a run was waiting for human input; on
   reopening, the run was 已中断 with a Host restart log and a 继续运行 action.
   Resuming produced 第 2 次执行, accepted both inputs, and completed 4/4.
10. Captured `docs/demo/phase-3-focus.png`,
    `docs/demo/phase-3-focus-dark.png`, and `docs/demo/phase-3-pro.png` from the
    workbench element only (the DSH mascot overlay was hidden).
11. Zero browser console/page errors across the acceptance scripts.

## Reset local test data

Stop DSH Web and delete:

- `%USERPROFILE%\.dsh\data\trade-flow\workbench.json`
- `%USERPROFILE%\.dsh\data\trade-flow\workbench.json.v1.bak`
- `%USERPROFILE%\.dsh\data\trade-flow\runs\`
- any `workbench.json.lock` file

Restart DSH Web. This removes the acceptance processes and runs.
