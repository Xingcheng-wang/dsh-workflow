# Phase 4 information-collection presets

Implemented and accepted on 2026-12-06 against DSH `0.2.3-alpha.4`.

## What is real

- Four built-in trade presets: **报价记录与比价**, **货代与联系人库**,
  **状态时间线与提醒**, and **单证清单与附件**.
- Process-level switches live on the process record and are editable even while
  the process is published. They are business metadata, separate from the
  published definition and from the editor's `revision`.
- Step-level overrides are tri-state: 跟随流程 / 开启 / 关闭. They are part of
  the step content, saved with the draft, and locked by publishing.
- A run captures the effective process + step selection in `presetPlan` when it
  starts. Changing switches later never retargets that run.
- Simulated Agent and auto steps seed one sample record per enabled preset at
  the first successful such step, once per run. Manual records can be added to
  any step while the run is active.
- Records are typed and rendered richly:
  - quotes with price, route, schedule, transit, destination fees, validity and
    an expiry marker;
  - contacts with company, routes and cooperation status;
  - timeline entries with status, next action and reminder;
  - document checklists with file attachments.
- Document attachments use a small owner-only file store with MIME and size
  limits and attachment-only downloads.
- Export/import carries process-level presets and step overrides.
- The inspector has a live 信息收集 tab with switches, step coverage and record
  counts; the focus cockpit has a per-run preset panel and compact default
  switches.
- Two tabs synchronise switches and records through the existing process/run
  SSE streams.

## Model

```ts
type PresetId = 'quote' | 'contact' | 'timeline' | 'document'
type ProcessPresetMap = Record<PresetId, boolean>

interface ProcessRecord {
  // …
  presets: ProcessPresetMap   // mutable metadata, not part of published
}

// StepNode.presets:
// absent key = inherit process default
// true/false  = override the process default
```

### Effective selection and run capture

```ts
interface RunPresetPlan {
  process: ProcessPresetMap
  steps: Record<string, ProcessPresetMap>
}

stepValue = step.presets[id] ?? process.presets[id]
```

At run start, every step's four booleans are frozen into
`RunRecord.presetPlan`. The plan is forced by the run store on every update, so
an executor event cannot change it. Older Phase 3 runs without a plan are
normalised on load to all-false maps, preserving any step presets found in their
embedded definition.

### Process switches are not content

`POST /processes/:id/presets` follows the pin path: it changes `presets`,
emits an updated process event, and leaves `revision`, `updatedAt`, the draft,
and the published snapshot untouched. This is why a published process can still
change its future collection defaults without entering "continue editing".

## Payload schemas

Record schema IDs are `preset-quote`, `preset-contact`, `preset-timeline`, and
`preset-document`.

### Quote

```ts
{
  forwarder: string       // required, 1..200
  carrier: string
  price: number           // required, finite >= 0
  currency: 'USD' | 'CNY'
  route: string
  schedule: string
  transitDays: number     // integer 0..365
  destinationFee: number  // finite >= 0
  validUntil: string      // '' or parseable date
  note: string            // 0..1000
}
```

### Contact

```ts
{
  name: string            // required, 1..200
  company: string
  routes: string
  status: 'new' | 'contacted' | 'quoted' | 'cooperating' | 'unsuitable'
  note: string
}
```

### Timeline

```ts
{
  status: 'asked' | 'quoted' | 'negotiating' | 'cooperating' | 'unsuitable'
  nextAction: string
  remindAt: string        // '' or parseable date/time
  note: string
}
```

### Document

```ts
{
  items: Array<{
    id: 'invoice' | 'packing' | 'booking' | 'customs'
    checked: boolean
  }>
  note: string
}
```

Validators reject unknown keys, dangerous keys, bad numbers/dates, duplicate
or unknown document ids, and payloads over 16 KiB. Missing optional fields are
normalised to defaults.

## API

All routes are owner-only and same-origin.

| Method | Path | Body | Result |
|---|---|---|---|
| POST | `/trade-flow/api/processes/:id/presets` | `{presets: {quote,contact,timeline,document}}` | 200 `{process}` |
| POST | `/trade-flow/api/runs/:runId/records` | `{stepId, presetId, payload, files?}` | 200 `{run}` |
| POST | `/trade-flow/api/files` | `{name, mime, dataBase64}` | 201 `{file}` |
| GET | `/trade-flow/api/files/:id` | — | attachment bytes |

Errors reuse the shared envelope:

- `invalid-body` (400, with preset-map or payload details)
- `preset-disabled` (409), `invalid-state` (409)
- `file-too-large` (413), `unsupported-file-type` (415)
- `not-found` (404), `file-store-unavailable` / `run-store-unavailable` (503)
- `store-busy` (503)

`POST /runs/:runId/records` is allowed while the run is active
(`queued/running/paused/interrupted`) and only when the step's captured plan
enables that preset. Terminal runs are read-only. Files are metadata entries
already uploaded; the payload is validated by the preset schema.

## Attachments

```text
$DSH_HOME/data/trade-flow/files/<fileId>.json   metadata
$DSH_HOME/data/trade-flow/files/<fileId>.bin    bytes
```

- Decoded size ≤ 5 MiB; name ≤ 200 chars; no control characters.
- Allowed MIME: PDF, PNG, JPEG, DOCX, XLSX, plain text, ZIP. HTML, SVG,
  executables, and unknown types are rejected.
- Upload is JSON base64 (`dataBase64`) with a separate body limit of
  `ceil(maxFileBytes * 4 / 3) + 64 KiB`.
- Writes use atomic files under a lock; a missing metadata/bytes pair is 404;
  mismatched size is an invalid file.
- Downloads force `content-disposition: attachment`, set
  `x-content-type-options: nosniff`, and never render inline.
- Files are not deleted when runs are pruned. Garbage collection is a later
  phase; see the limits below.

## Simulated seeding and manual records

- After an Agent or auto step succeeds, the runner checks the step's captured
  plan. For each enabled preset without an existing `preset-*` record in the
  run, it creates one sample record at that step:
  - quote: simulated forwarder, USD 680, route from the captured lane, 4 days,
    USD 120 destination fee, 7-day validity;
  - contact: simulated contact at the forwarder;
  - timeline: `quoted` with a next action and a one-day reminder;
  - document: invoice/packing/booking checked, customs unchecked.
- A preset is seeded at most once per run, even with several Agent/auto steps.
  A manual record with the same schema suppresses the sample.
- Human/wait steps do not seed automatically, but the focus panel lets the user
  add a record for any enabled preset; the target step is the currently viewed
  step.
- Samples pass the same validators and carry `note: '模拟执行生成…'`.

## Limits

| Item | Limit |
|---|---|
| preset payload | 16 KiB, depth 8 |
| records per run | 100 |
| files per record | 10 |
| attachment | 5 MiB |
| file body | decoded 5 MiB; base64 body ≈ 6.9 MiB |
| document checklist | the four canonical items (validator allows up to 20 in storage) |
| process/runs retention | 20 terminal runs per process |
| file retention | none in Phase 4 (documented gap) |

## Client behaviour

- **Inspector 信息收集:** process-level switches (available on any status),
  step coverage using the current editor graph, and per-preset record counts for
  the displayed run. Pending saves disable the switches and errors stay inline.
- **Node inspector:** four tri-state selects, disabled on published processes.
  The live effective value is shown next to each control.
- **Focus cockpit:** a per-run "信息收集 · 本步骤" panel lists enabled presets,
  counts, existing records and add forms. Records from other steps are also
  shown with their step title; adding uses the selected/current step. A compact
  "流程默认收集项" switch block edits process defaults for future runs and says
  so explicitly.
- **Records tab:** a top-level information-collection section groups all preset
  records; execution order and generic human/wait records remain below.
  Document attachments are download links.
- **Terminal runs:** add buttons disappear; records are read-only.
- **Two tabs:** process switches arrive on the process SSE stream; records arrive
  on the per-run stream. Neither touches the editor draft or revision.
- **Dirty draft:** preset switches are metadata and remain available; step
  overrides are draft content and follow the normal save/publish flow.

## Import / export

The strict v1 export process now includes:

```json
"presets": { "quote": true, "contact": true, "timeline": true, "document": true }
```

Step overrides already travel inside `nodes[].presets`. Older exports without
`presets` import with all four switches off. Import always creates a new draft
and copies both process switches and step overrides.

## Tests

- `tests/presets.test.ts`: maps, effective overrides, all payload validators,
  dangerous keys and size limits.
- `tests/files.test.ts`: round-trip, limits, MIME, missing/mismatched files.
- `tests/store.test.ts`: preset defaults, mutable updates, published updates,
  import/export.
- `tests/run.test.ts`: `presetPlan` capture from process + step switches.
- `tests/run-store.test.ts`: legacy run normalisation and forced plan.
- `tests/runner.test.ts`: simulated seeding once per run, step overrides,
  manual records and terminal guards.
- `tests/api-presets.test.ts`: process switches, run records, upload/download,
  auth, limits and errors.

`npm run check:all` passes: 150 tests across 16 files, Host/client typechecks,
and both builds.

## Acceptance record (2026-12-06, real DSH + Edge headless, 1440×900)

1. Opened 信息收集 on `Phase 2 验收 · 中韩海运`; all four process switches were
   off. Turned all four on; reloaded the page and confirmed they persisted.
2. Selected the Agent step and set 报价 to 关闭, 时间线 to 开启; saved and
   published v2. Coverage then showed 报价 3 steps and the other three 4 steps.
3. Started a run and completed the human step. The Agent step seeded contact,
   timeline and document records but not quote, matching the step override.
4. Added a manual quote at the waiting step; added a document record with
   `attachment.txt`. The focus panel showed four enabled presets, one record
   each, and the attachment badge.
5. Opened 记录 in the inspector: 5 information-collection records, 2 generic
   human/wait records, the rich preset section, and the attachment link.
   Downloaded `attachment.txt`; bytes matched.
6. Toggled a process switch in one tab while a second tab had 信息收集 open; the
   second tab updated. Added a record in tab A; tab B's count updated. Completed
   the run from tab A; tab B saw completion.
7. Exported JSON; the file contained all four preset switches and the Agent
   step overrides. Imported it; the new draft showed all four switches on and
   quote coverage of 3 steps.
8. Zero browser console/page errors across the acceptance scripts.

Screenshots:

- `docs/demo/phase-4-focus-presets.png` (focus preset panel and default switches)
- `docs/demo/phase-4-focus-presets-dark.png`
- `docs/demo/phase-4-inspector-presets.png` (process switches and step coverage)
- `docs/demo/phase-4-inspector-records.png` (records and attachment badge)
- `docs/demo/phase-4-step-presets.png` (tri-state step overrides)

## Deliberate limits

- No OCR/document extraction, quota expiry jobs, reminder notifications,
  contact deduplication, arbitrary user-defined preset schemas, record editing
  or deletion, or file preview.
- Files are not garbage-collected when old runs are pruned.
- Process-level presets are not part of the published snapshot; the run's
  `presetPlan` is the reproducible record of what it used.
- The run detail SSE still sends full snapshots; pathological oversized
  `RunView`s remain subject to the Phase 3 1 MiB stream guard.
- The professional canvas still shows run status over the current draft canvas
  with a version/dirty warning; preset forms live in the focus panel/inspector.

## Reset local test data

Stop DSH Web and delete:

- `%USERPROFILE%\.dsh\data\trade-flow\workbench.json`
- `workbench.json.v1.bak`
- the `runs\` directory
- the `files\` directory
- any `workbench.json.lock` file

Restart DSH Web.
