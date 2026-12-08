# Phase 0 decision: single package

Date: 2026-12-06

## What was tested

- One package `dsh-trade-flow` declares both `dsh.bundle` and `dsh.client`.
- The bundle patch inserts one Loader row: `id: trade-flow`, `name: dsh-trade-flow`.
- The client bundle is served by the DSH client-modules route and registers `main` + `sidebar.panellist`.

## Result

- [x] Single package works: sidebar entry appears, page opens, React Flow renders and drags/zooms/fits, MapLibre renders, light/dark toggles.
- Failure: none observed in the tested local link install.

## Decision

Keep one package `dsh-trade-flow` for Phase 1. Do not split into `dsh-trade-flow-bundle` + `dsh-trade-flow-ui`.

## Evidence

- DSH: local build `0.2.3-alpha.4`.
- Browser: headless Edge (Playwright 1.61.1), 1440×900.
- Sidebar/page screenshots: `D:/tmp/dsh-browser/11-sidebar.png`, `12-workbench.png` (transient, not committed; they show personal workspace names).
- React Flow: 3 nodes, 2 edges; drag +110/+37 px, wheel zoom 0.916→1.278, fit view reframes; screenshots `13-reactflow-before.png`, `14-reactflow-after.png`.
- Map: inline GeoJSON land polygon; light `#ECEEEA`/`#C6D2CB`, dark `#12171A`/`#2A3A34`; no external requests from the map (the DSH shell made one unrelated avatar request); screenshots `15-map-light.png`, `16-map-dark.png`.
- Console: 0 page/WebGL errors and 0 plugin console errors; one unrelated console warning from another plugin (`dsh-go-workspace` import failure).
- Relevant commits: `9de8939` skills, `153f7ca` scaffold, `62985e6`+`1a0146f` wrapper, `6c34e33` host, `fb80681` client, `71b78ce` theme load fix, `b1edaf0` React Flow uncontrolled fix, `353ef98`+`08ff5c1` docs.

## Local install caveat

Installing via `link:` left the bundle switch off; enabling it added the bundle to the profile and required one DSH Web restart (`package-moved`). After restart, the sidebar entry and page worked.

Details from the local install run on 2026-12-06:

- Spec: `link:D:/00Workstation/K_next/trade-flow-workbench` (the path tested on
  this machine; another checkout uses `link:<absolute path to trade-flow-workbench>`).
- The package installed through the DSH Web **插件 → 添加插件** dialog as
  `dsh-trade-flow 0.0.1`; the dialog reported success and requested a restart.
- The profile switch for `dsh-trade-flow` was off after install. Enabling it
  (`setBundleEnabled`) added `dsh-trade-flow` to the profile's
  `dsh.profile.bundles` and reported `restart-required` (`package-moved`).
- After restarting `dsh web`, the **流程工作台** entry appeared in the sidebar
  with its icon.
- Clicking **流程工作台** opened the page in the main panel with the header
  (Phase 0 构建验证 / 中韩贸易流程工作台) and both panels: the React Flow canvas
  (three process nodes and two edges) and the MapLibre map.

`package-moved` means the bundle was linked into the DSH profile rather than
copied into it, so the profile loads it only after one DSH restart.

## Scope and revisit

- This decision covers the local `link:` install only.
- Tarball/npm publish and a clean-profile install are not yet tested; revisit before the Phase 7 release.
- The linked dev loop requires rebuilding `lib/client.js` and restarting or reloading DSH Web after client source changes.

## Deferred

- Dark-mode React Flow nodes/controls remain light; Phase 7 visual polish.
- The map is inline GeoJSON in Phase 0; the PMTiles basemap is Phase 6.
- Task 10 will record the full acceptance checklist separately.

## Phase 0 acceptance

- [x] Build passes
- [x] Tests pass
- [x] Sidebar entry appears
- [x] Page opens
- [x] React Flow renders
- [x] MapLibre renders
- [x] Theme toggle works
- [x] No console errors
