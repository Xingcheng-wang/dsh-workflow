# Phase 2 process model and canvas editing

Implemented and accepted on 2026-12-06 against DSH `0.2.3-alpha.4`.

## What is real

- A process definition persists `name`, `description`, trade lane, four step
  kinds, typed nodes, directed edges, pinning, draft versions, and a published
  snapshot.
- The canvas supports add / rename / drag / connect / select / delete, then an
  explicit save. Reloading the page restores nodes, edges, and positions.
- Publishing locks the definition and stores an immutable snapshot. Continue
  editing creates the next draft version while keeping the published version.
- Pin is independent of publish state and is ordered by `pinnedAt`.
- Export produces a strict `tradeflow` JSON file; import accepts only that
  envelope and always creates a new draft.
- Two open tabs reconcile through the existing SSE stream. A dirty editor keeps
  its draft and shows a remote-update notice instead of being overwritten.

## Stored shape (formatVersion 2)

`$DSH_HOME/data/trade-flow/workbench.json`:

```ts
interface ProcessRecord {
  id: string
  name: string
  description: string
  status: 'draft' | 'published' | 'archived'
  pinned: boolean
  pinnedAt: string | null
  version: number
  publishedVersion: number | null
  published: PublishedSnapshot | null
  lane: { origin: string; destination: string; commodity: string }
  nodes: StepNode[]
  edges: ProcessEdge[]
  revision: number
  createdAt: string
  updatedAt: string
}
```

`StepNode` carries `id`, `kind` (`human | agent | wait | auto`), `title`,
`description`, `requirement`, `bindingId`, `config`, `presets`, and `position`.
`ProcessEdge` carries `id`, `from`, `to`.

### Published snapshot

Phase 2 embeds the **latest** published snapshot in the record. It is created
with `structuredClone` and contains only the definition content:

```ts
interface PublishedSnapshot {
  version: number
  publishedAt: string
  name: string
  description: string
  lane: Lane
  nodes: StepNode[]
  edges: ProcessEdge[]
}
```

Editing a published record is rejected, so the snapshot cannot change after
publication. Historical version resolution for old runs is deferred to Phase 3:
when runs are introduced, a run should capture the snapshot it starts from (or
Phase 3 adds an external version history). This is a deliberate Phase 2 limit.

## State machine

| Operation | Allowed state | Result |
|---|---|---|
| create | — | `draft`, `version=1`, `publishedVersion=null`, `revision=1` |
| PATCH content | `draft` | content replaced, `revision+1`, `version` unchanged |
| publish | `draft`, at least one node, valid graph | `published`, `publishedVersion=version`, snapshot, `revision+1` |
| edit (continue) | `published` | `draft`, `version+1`, snapshot retained, `revision+1` |
| pin | any | `pinned`/`pinnedAt` set, `revision` and `updatedAt` unchanged |
| import | — | new `draft`, `version=1`, `revision=1` |
| delete | any | record removed |

Invariants:

- `published` ⇒ `published !== null`, `publishedVersion === version`, and
  `published.version === version`.
- `draft` with `publishedVersion !== null` ⇒ `version > publishedVersion`.
- `pinned` ⇔ `pinnedAt !== null`.
- `version` never decreases.
- `status=published` can only be reached through `publish`; PATCH rejects
  `status`, `pinned`, `version`, `publishedVersion`, `id`, and timestamps.

`revision` is the optimistic-concurrency token for editable content. Pin does
not consume it; the server compares it for content writes, publish, and edit.

## REST surface

| Method | Path | Body | Notes |
|---|---|---|---|
| GET | `/trade-flow/api/processes` | — | full records, pinned first |
| POST | `/trade-flow/api/processes` | `{name, description?}` | always a draft |
| GET | `/trade-flow/api/processes/:id` | — | full record |
| PATCH | `/trade-flow/api/processes/:id` | `{revision, name?, description?, lane?, nodes?, edges?}` | draft only |
| DELETE | `/trade-flow/api/processes/:id` | — | no revision check |
| POST | `/trade-flow/api/processes/:id/publish` | `{revision}` | snapshot + lock |
| POST | `/trade-flow/api/processes/:id/edit` | `{revision}` | published → next draft |
| POST | `/trade-flow/api/processes/:id/pin` | `{pinned}` | no revision |
| POST | `/trade-flow/api/import` | export envelope | new draft, 201 |
| GET | `/trade-flow/api/events` | — | SSE baseline + increments |

Errors use `{ error, message?, details?, current? }`:

- `revision-conflict` (409, with `current`), `process-locked` (409),
  `invalid-state` (409), `store-full` (409)
- `invalid-graph` (400, with `details`), `invalid-body` (400),
  `invalid-import` (400, with `details`)
- `payload-too-large` (413), `unsupported-media-type` (415),
  `store-unavailable` / `store-busy` (503)

All routes are owner-only and same-origin.

## Import / export

Export is built in the browser from the current editor draft, so unsaved changes
can be exported:

```json
{
  "format": "tradeflow",
  "version": 1,
  "app": "dsh-trade-flow",
  "exportedAt": "2026-12-06T00:00:00.000Z",
  "process": {
    "name": "...",
    "description": "...",
    "lane": { "origin": "...", "destination": "...", "commodity": "..." },
    "nodes": [],
    "edges": []
  }
}
```

Import (`POST /trade-flow/api/import`) revalidates the envelope on the Host,
allocates a new process id, and creates a draft. `format/version/app` and every
field allowlist are checked; unknown versions or fields are rejected. This is
structural validation, not a cryptographic proof of origin.

## Limits

| Item | Limit |
|---|---|
| nodes | 100 |
| edges | 300 |
| node title | 200 chars |
| node description | 2000 chars |
| node requirement | 4000 chars |
| lane field | 120 chars |
| node config | plain JSON, depth 8, 8 KiB; rejects `__proto__`/`constructor`/`prototype` |
| graph serialized | 256 KiB |
| import body/file | 1 MiB |
| store file | 8 MiB (`store-full` beyond) |
| SSE baseline | one frame must fit in 1 MiB; otherwise 503 `baseline-too-large` |
| SSE stream buffer | 1 MiB, then the stream is closed for reconnect |

Publishing requires at least one node. Drafts may be empty. Graph structure
checks reject duplicate ids, missing endpoints, self-loops, and duplicate
directed pairs; cycles and disconnected nodes are allowed (Phase 3 must handle
loop/termination policy).

## Client editing model

- `useWorkbench` owns the live list and API actions; `useProcessEditor` owns the
  local draft, React Flow state, dirty flag, selection, and notice.
- Save is explicit: toolbar button or Ctrl/Cmd+S. Nothing is written on drag or
  keystroke.
- Dirty drafts block process switching with save/discard/cancel; `beforeunload`
  warns while dirty.
- A remote update while clean is adopted. While dirty it only shows a notice;
  the draft is kept. A stale save returns 409 with the current record and offers
  "导出本地副本" and "放弃并载入". Overwriting the server version from the client
  is deliberately not offered in Phase 2.
- If the selected process is deleted in another tab, the selection is cleared
  (no silent fallback), and a dirty draft offers export or discard.
- A selected node/edge opens an inspector; clearing the selection returns to the
  four reserved tabs (概览 / 需求与能力 / 信息收集 / 记录).
- React Flow uses a top target handle and bottom source handle, `fitView` after
  adding a step, a MiniMap, and theme-aware colors.

## Migration

- `formatVersion: 1` records are upgraded in memory:
  `pinned=false`, `pinnedAt=null`, `version=1`, `publishedVersion=null`,
  `published=null`, empty lane/graph. A v1 `published` record is honestly
  downgraded to `draft`; no empty snapshot is invented. Archived remains
  archived.
- The first successful write after a v1 load copies the original bytes to
  `workbench.json.v1.bak` (never overwritten) before writing formatVersion 2.
- Interim v2 records without `pinnedAt` (from the development build) derive it
  from `updatedAt` when pinned, otherwise `null`.
- Higher/unknown format versions are `invalid-file` and surface as 503.
- Only the first write persists the migration; `ready()` itself does not write.

## Deliberate Phase 2 boundaries

- No built-in templates, undo/redo, autosave, archive UI, or import of arbitrary
  templates.
- No Zod dependency; Host and client share hand-written validators in
  `src/shared/process.ts`. This deviates from the design spec's Zod note and is
  recorded here.
- The published snapshot is the latest one, not a full version history (see
  above).
- No publish-time DAG or weak-connectivity requirement.
- The process list and SSE carry full definitions; the graph/store caps bound
  the payload. A summary/detail split is a later optimization.
- A Host restart resets the SSE sequence; the client treats every baseline as
  authoritative instead of using a boot id.
- Layout polish below 1180px and a full tab/window accessibility pass remain in
  Phase 7.

## Development

```powershell
npm run typecheck:client
npm run check:all
npm run build
```

Host changes require a DSH Web restart; client changes need a browser reload.
The client bundle is rebuilt into `lib/client.js` by `npm run build:client`.

## Acceptance record (2026-12-06)

- `npm test`: 83 tests across 9 files, all passing.
- `npm run check:all`: Host/client typecheck, tests, and builds pass.
- Real DSH, Edge headless, 1440×900:
  - create `Phase 2 验收 · 中韩海运`; add human/agent/wait/auto nodes with
    descriptions; connect three edges; drag the branch node; save;
  - reload; 4 nodes / 3 edges and positions restored;
  - publish; toolbar and inspector become read-only (`已发布 v1`);
  - continue editing; header shows `草稿 v2 · 已发布 v1`;
  - pin; 置顶 section appears;
  - export; envelope/graph validated; import creates a new draft with a new id;
  - second tab receives the saved node title over SSE;
  - a dirty second tab shows the remote-update notice instead of being
    overwritten;
  - deleting the selected process from another tab clears the canvas and shows
    the “已被删除，请重新选择” notice (verified in a separate two-tab run);
  - edge deletion via the edge inspector and node deletion via the toolbar were
    exercised in the real UI; that session was discarded without saving;
  - typing Backspace inside the node title field did not delete the node;
  - zero browser console/page errors.
- Screenshots: `docs/demo/phase-2-editor.png`,
  `docs/demo/phase-2-dark.png`, `docs/demo/phase-2-published.png`.

## Reset local test data

Stop DSH Web, delete
`%USERPROFILE%\.dsh\data\trade-flow\workbench.json`,
`workbench.json.v1.bak`, and any lock file, then restart. This removes the
acceptance processes and resets the store.
