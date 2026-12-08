# Phase 1B Client shell

> Phase 2 supersedes the read-only parts of this page: the canvas now edits
> typed steps and edges, and publish/pin/import/export are live. See
> [phase-2-model.md](phase-2-model.md) for the current behavior. This document
> remains the record of the Phase 1B data layer and acceptance.

## Data flow

1. `GET /trade-flow/api/processes` paints the first list.
2. `EventSource /trade-flow/api/events` sends a `baseline` frame with the full
   list and a sequence number.
3. Each mutation is a `process` frame (`created` / `updated` / `deleted`) with a
   higher sequence number; the client applies only newer frames and re-sorts by
   `updatedAt` exactly like the Host.
4. A reconnect starts with a fresh baseline, so a sleeping tab self-heals.

`src/client/data/api.ts` owns fetch and the `{ error: code }` envelope.
`src/client/data/events.ts` owns the EventSource lifecycle.
`src/client/data/reducer.ts` holds the pure sequence rules; only this module is
unit-tested without a DOM.
`src/client/data/useWorkbench.ts` joins them: load, subscribe, create, select,
retry.

## UI

- Rail: grouped by 草稿 / 已发布 / 已归档, newest update first, status pill and
  update date per row. **新建流程** opens a name + description dialog; submitting
  POSTs and selects the new process. Import is visibly reserved.
- Canvas: selected process title, status, revision, an empty-step state, and
  the four node-type legend. Graph editing arrives in Phase 2.
- Inspector: 概览 is live (description, status stamp, metadata, schematic
  China–Korea route). 需求与能力 / 信息收集 / 记录 reserve their layout and state.
- Focus view: a single work-order sheet with the same live process; Phase 3 adds
  step progress and actions.
- Theme: light/dark Ledger tokens, persisted in `localStorage`.
- Motion: route dash 6 s, 280 ms mode crossfade, dialog entrance; all disabled
  by `prefers-reduced-motion: reduce`.

## Development

```powershell
npm run typecheck:client
npm run check:client
npm run check:all
```

The client bundle is rebuilt with `npm run build:client`; a DSH browser reload
picks up the new `lib/client.js`. Host changes still require a DSH restart.

## Acceptance (2026-12-06)

Environment: local DSH `0.2.3-alpha.4`, Edge headless, viewport 1440×900,
plugin installed with `link:D:/00Workstation/K_next/trade-flow-workbench`.

1. Opened the workbench from the DSH sidebar; the rail, canvas, and inspector
   rendered with live store data.
2. Opened a second tab on the same workbench.
3. Created `演示 · 深圳→釜山` in tab A; it appeared in tab B without a reload.
4. Created `同步测试 · 临时` in tab A, deleted it through
   `DELETE /trade-flow/api/processes/:id`; both tabs removed it over SSE.
5. `GET /trade-flow/api/health` returned
   `{"ok":true,"name":"dsh-trade-flow","store":{"status":"ready","processes":2}}`.
6. Browser console and page-error listeners recorded zero errors.
7. Light, dark, and focus screenshots were captured for this phase; the current
   screenshots in `docs/demo/` are the Phase 2 rebuilds.

The demo process remains in the store after acceptance.

## Limits at Phase 1B

- Node/edge editing, publish, pin, and import/export were not available yet;
  Phase 2 adds them.
- Information-preset switches are read-only placeholders.
- The route is a schematic preview; the offline PMTiles map is Phase 6.
- Tab panels other than the active one are not rendered, so `aria-controls`
  points at the active panel only; the full tab pattern lands with the Phase 7
  accessibility pass.
