# Phase 8 — Direct canvas authoring and interface settings

## What changed

This phase makes the canvas itself the primary editor.

- **Right-click anywhere on the canvas** opens a four-item create menu at the
  pointer: human, Agent, external wait, or automatic tool.
- **Double-click empty canvas** opens the same menu, so a beginner can create a
  step without finding the toolbar first.
- **Double-click a step card** switches that card into inline edit mode. The
  step kind becomes a dropdown; the title becomes a text input; the
  description becomes a textarea. Edits update the draft immediately.
- **Escape / click outside / 完成** leaves inline edit mode. The card keeps the
  committed text; there is no separate save step beyond the normal draft save.
- **Published processes stay read-only**: neither the create menu nor inline
  editing opens while the process is locked. **继续编辑** is still the explicit
  way to create a draft.
- **通用设置** (gear in the top bar) has four global font sizes: 90%, 100%,
  110%, and 120%. The choice applies immediately, persists in
  `localStorage["trade-flow.ui.v1"]`, and is scoped to this workbench.
- **Minimap** is now a 168 × 104 dock with a footer: zoom out, live zoom
  percentage, zoom in, and **适应** (fit all steps). The minimap itself remains
  pannable and zoomable, and node colors now follow the step kind.
- The old minimap overflow is fixed: React Flow's SVG is 200 × 150 while the
  CSS frame was 128 × 84 and the frame did not hide overflow. The SVG now fills
  the frame and the frame clips its contents.

## Interaction details

| Surface | Single click | Double click | Right click |
| --- | --- | --- | --- |
| Blank canvas | Clear selection | Open create menu at pointer | Open create menu at pointer |
| Step card | Select | Enter inline edit | Open create menu at pointer |
| Minimap | Pan/zoom the canvas | — | — |
| Minimap dock | Zoom / fit | — | — |

The create menu is keyboard accessible: Arrow Up/Down, Home/End, Enter, and
Escape. It closes on outside pointer-down, resize, or Escape. The first item is
focused when it opens.

Inline editing hides while the process is published. While editing, React Flow
dragging is disabled on the card (`nodrag`), the textarea does not steal canvas
wheel zoom (`nowheel`), and Escape exits without triggering the canvas delete
shortcut.

## Font scale implementation

Every `font-size: Npx` in `src/client/styles/*.css` (306 declarations) is now:

```css
font-size: calc(Npx * var(--tf-font-scale, 1));
```

`.tf-page` owns `--tf-font-scale: 1`; `Page.tsx` sets the persisted value
inline. This scales type only, not spacing or canvas coordinates, so React
Flow's node positions and the MapLibre canvas stay stable. The preview and
options in the settings dialog use the same value, and the dialog switches to
two columns in a ≤ 640 px container.

## Verification

Verified on 2026-12-07 against the local DSH build:

- Right-click created a human step at the pointer; double-click on blank canvas
  created an external-wait step; both selected the new node and marked the
  draft dirty.
- Inline edit changed `人工` to `Agent`, changed the title to `客户询价`, and
  added a description; the card class, text, and draft state updated live.
  Outside pointer-down exited edit mode; a published process rejected both
  creation and editing.
- Minimap: frame 168 × 104, SVG 167 × 103 inside, `overflow: hidden`; node
  fills matched the step kinds; `+` went 100% → 120%, `−` returned to 100%,
  and `适应` returned a panned/zoomed view to 100%.
- Settings: 120% changed the canvas title from 24 px to 28.8 px at 1160 px and
  from 20 px to 24 px in the compact layout; persisted across reload; 598 px
  produced a two-column option grid with no overflow; reset to 100%.
- Compact top bar at 120% fits at 744 px and 598 px; below 560 px the brand
  text and sync label hide to protect the actions.
- `npm run check:all` (host + client tests and client build).

## Files

| Area | Files |
| --- | --- |
| Shared step metadata | `src/client/step-kinds.ts` |
| Create menu | `src/client/components/StepCreateMenu.tsx`, `ProcessCanvas.tsx` |
| Inline editing | `src/client/components/StepNodeCard.tsx`, `step-editing.ts` |
| Editor model | `src/client/editor/useProcessEditor.ts` (optional node position) |
| Minimap | `src/client/components/CanvasMinimap.tsx`, `styles/editor.css` |
| Settings | `src/client/ui-settings.ts`, `components/SettingsDialog.tsx`, `TopBar.tsx`, `Page.tsx`, `styles/rail.css` |
| Responsive type | `styles/*.css`, `styles/responsive.css` |
