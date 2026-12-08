# Phase 7 — Guided tour, live status motion, and a pane-responsive layout

## What this phase adds

This phase is about first-run orientation and legible system state, not new
trade capabilities. It has three parts:

1. A nine-step beginner tour that introduces the process rail, canvas, publish
   flow, requirement discovery, presets, map, tracking tab, and the help
   button itself.
2. A motion language for run, step, save, and sync states, so a user can tell
   "running", "waiting for me", "done", and "interrupted" at a glance.
3. A layout that follows the **DSH pane width**, not the window width. The
   workbench is mounted in the DSH main panel, which is often much narrower
   than the browser window.

![Guided tour over the inspector tab](demo/phase-7-tour.png)

![Completed run with the check glyph and finished progress](demo/phase-7-status.png)

## Guided tour

The tour opens automatically once the workbench reaches `ready` and the stored
flag `trade-flow.tour.v1` is absent. It waits 900 ms so the canvas can settle.
The help (`?`) button in the top bar reopens it at any time. **完成** and
**跳过** both persist the flag; **Esc** closes and persists as well.

Navigation:

| Input | Action |
| --- | --- |
| `开始导览` / `下一步` | Next step |
| `上一步` | Previous step |
| `ArrowRight` / `ArrowLeft` | Next / previous step |
| `Esc` / `×` / `跳过` | Close and mark seen |
| Help button | Reopen at step 1 |

The overlay is scoped to `.tf-page`: the spotlight, dimmer, and card are
absolutely positioned inside the plugin pane, so the DSH sidebar and window
chrome stay untouched. The card is clamped to the pane, and targets are chosen
from the first visible selector candidate. On compact panes (container width
≤ 720 px) the card becomes a bottom sheet above the DSH companion, with
`max-height: calc(100% - 136px)`.

On desktop the tour spotlights the real rail and inspector tabs. On compact
panes it falls back to the rail/inspector buttons in the compact top bar; it
does not open the drawer for the user. This keeps the tour non-destructive: it
never changes the selected process, tab, or mode.

## Status motion

All motion is CSS-only and uses the existing Ledger tokens.

| State | Glyph / motion |
| --- | --- |
| Run running | 8 px ring orbiting every 0.9 s |
| Run paused | Two bars breathing every 2.2 s |
| Run interrupted | Dashed ring breathing |
| Run completed | Check drawn in 360 ms and a 420 ms settle |
| Run failed | Cross plus one 360 ms shake, then still |
| Step awaiting input | 6 px beacon pulse with an expanding ring |
| Step running | Ring orbit and a live progress sheen (1.8 s) |
| Step pending / skipped | Hollow ring / quiet dash |
| Save saved / dirty / saving | Steady dot / beacon / 0.8 s orbit |
| Sync online / connecting | Slow / fast ripple |

The current node also breathes with a 2.8 s box-shadow. Under
`prefers-reduced-motion: reduce`, every animation listed above is disabled and
transitions are reduced to 0.01 ms by the global token rule. In dark theme the
tour uses its own fixed dark scrim (`rgba(7, 11, 13, 0.62)`) instead of
`--tf-ink`, which would otherwise become a light wash.

## Pane-responsive layout

`.tf-page` is a named inline-size container:

```css
.tf-page {
  container: tf / inline-size;
}
```

All layout breakpoints were converted from `@media (max-width: …)` to
`@container tf (max-width: …)`:

| Container width | Behavior |
| --- | --- |
| ≤ 1180 px | Narrower rail/inspector columns and editor bar |
| ≤ 980 px | Focus run body becomes one column |
| ≤ 900 px | Compact top bar, rail/inspector become off-canvas drawers |
| ≤ 720 px | Tour card becomes a bottom sheet |
| ≤ 640 px | Tight run/preset/discovery/tracking spacing |

The drawers are `position: absolute` inside `.tf-shell`, not fixed to the
viewport, so they open over the canvas rather than over the DSH sidebar.
The scrim is also absolute inside the shell. A compact top-bar button toggles
each drawer, and selecting a process or switching mode closes them.

This is why the workbench stays usable in the DSH main panel: at a 1024 px
window the panel may be only 744 px wide, which previously bypassed a
900 px window media query and squeezed the canvas to a vertical title. The
container query now collapses that pane correctly.

## Verification

Verified on 2026-12-07 against the local DSH Web build:

- **Viewports:** 1440 × 900 (plugin width 1160), 1024 × 768 (plugin width 744),
  and 598 × 900 (plugin width 598).
- **Tour:** all nine steps opened; every spotlight landed on the intended
  element and every card stayed inside the plugin pane. Keyboard left/right,
  Esc, finish, skip, persisted seen flag, and help-button replay were checked.
  Desktop steps targeted the rail and inspector tabs; compact steps targeted
  the top-bar buttons; the bottom sheet cleared the companion mascot.
- **Run states:** resumed an interrupted run, observed `running` (orbit),
  `awaiting-input` (beacon), an Agent step completing automatically, the
  external-wait step, and a full `completed` run (check glyph, 4/4). The live
  progress sheen and current-node breathe were present while active.
- **Save/sync:** dirty beacon and saving orbit verified; the online sync ring
  was present.
- **Theme:** light and dark tour, completed run, and compact drawer surfaces
  checked.
- **Tests:** `npm run check:all`; the runner resume assertion now waits 5 s
  because a full-suite run can delay the simulated timers beyond 2 s.

## Files

| Area | Files |
| --- | --- |
| Tour | `src/client/components/OnboardingTour.tsx`, `src/client/styles/tour.css` |
| Shell wiring | `src/client/Page.tsx`, `src/client/components/TopBar.tsx` |
| Tour targets | `ProcessRail.tsx`, `ProcessCanvas.tsx`, `CanvasToolbar.tsx`, `Inspector.tsx` |
| Motion | `src/client/styles/status-motion.css`, `RunStatusPill.tsx`, `StatusPill.tsx`, `FocusView.tsx` |
| Pane layout | `src/client/styles/responsive.css`, `tokens.css`, `shell.css`, `run.css`, `map.css`, `editor.css`, `discovery.css`, `presets.css`, `tracking.css` |
| Docs | this file, `README.md`, `docs/demo/phase-7-tour.png`, `docs/demo/phase-7-status.png` |

## Deliberate limits

- The tour is orientation only; it does not edit data, open a drawer, or
  select a tab.
- The spotlight hole is visual. The blocker still intercepts clicks, so the
  tutorial cannot accidentally trigger the UI underneath.
- Motion does not encode new state; it visualizes the existing run/step model.
  The text labels and `title`/`aria-label` hints remain the source of truth.
