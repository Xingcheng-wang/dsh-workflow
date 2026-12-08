# Host surface

Phase 1A introduced the Host store and HTTP/SSE surface. Phase 2 extended it to
the full process model; [docs/phase-2-model.md](phase-2-model.md) is the current
contract. This file records the original surface and the paths that still
matter for local development.

## Store

- Path: `$DSH_HOME/data/trade-flow/workbench.json` (`~/.dsh/...` by default)
- Current format version: 2 (v1 files are read and upgraded in memory; the
  original bytes are copied to `workbench.json.v1.bak` before the first write)
- Atomic write + cross-process file lock; optimistic `revision` checks.
- Validation: name 1–200, description ≤2000, lane fields ≤120, graph limits in
  `src/shared/process.ts`, status draft/published/archived.
- Pin does not consume a revision; `pinnedAt` orders the pinned group.
- Publishing stores an immutable snapshot in the record.

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | `/trade-flow/api/health` | Store readiness and process count |
| GET | `/trade-flow/api/processes` | List processes (pinned first) |
| POST | `/trade-flow/api/processes` | Create a draft `{ name, description? }` |
| GET | `/trade-flow/api/processes/:id` | Read one process |
| PATCH | `/trade-flow/api/processes/:id` | Update content with `revision` + lane/nodes/edges |
| DELETE | `/trade-flow/api/processes/:id` | Delete |
| POST | `/trade-flow/api/processes/:id/publish` | Publish snapshot `{ revision }` |
| POST | `/trade-flow/api/processes/:id/edit` | Continue a published process `{ revision }` |
| POST | `/trade-flow/api/processes/:id/pin` | Set `{ pinned }` |
| POST | `/trade-flow/api/import` | Import a strict export envelope |
| GET | `/trade-flow/api/events` | SSE baseline + process increments |

## Development

- `npm run check:all` — typechecks, tests, and build.
- On this Windows checkout, `pnpm` is not on PATH in Git Bash; use
  `D:/00Workstation/K_next/deepseek-harness-master/node_modules/.bin/pnpm` if a
  pnpm command is needed. In PowerShell, `pnpm.cmd` (pnpm 12.x) also works.
- Host changes require a DSH Web restart; client changes only need a browser reload.
- The route is owner-only; requests without the DSH session are rejected.

## Reset local test data

The store currently contains the Phase 1B demo `演示 · 深圳→釜山` and the Phase 2
acceptance process `Phase 2 验收 · 中韩海运`.

1. Stop DSH Web.
2. Delete `%USERPROFILE%\.dsh\data\trade-flow\workbench.json`,
   `workbench.json.v1.bak` (if present), and any `workbench.json.lock` beside it.
3. Restart DSH Web.
