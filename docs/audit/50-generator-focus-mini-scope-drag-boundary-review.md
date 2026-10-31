# Generator Focus Mini-Scope Drag Boundary Review

**Finding:** P2 — Keep Generator Focus Mini-Scope within viewport while dragging  
**Reviewed:** 31 October 2026  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Related issue:** [#46](https://github.com/Code-Plus-Academy/simularena/issues/46)

## Summary

The Generator's draggable Focus/fullscreen Mini-Scope uses hard-coded drag bounds that do not match the responsive panel's actual dimensions. The scope can be dragged beyond the right or bottom viewport edges, hiding waveform content and recovery controls. The stored position is also not re-clamped after viewport resize or orientation change.

This is a source-confirmed layout risk. Browser reproduction remains pending.

## Evidence

- `src/app/generator/page.tsx` clamps drag position using `window.innerWidth - 320` and `window.innerHeight - 140`.
- The floating panel is rendered with `w-[340px] sm:w-[420px] max-w-[92vw]`; its actual width can exceed the 320px assumption.
- The panel contains a draggable header and `LiveWaveform`. Its rendered height depends on whether the scope is compact or expanded, so it can exceed the 140px assumption.
- `scopePosition` is retained and applied as fixed `left/top`. No resize/orientation handler re-clamps the position.

At viewports where the panel is 420px wide, the x clamp can put its right edge approximately 100px past the viewport. At narrower widths, the `92vw` panel may still be wider than the assumed 320px. The y clamp can put a taller expanded scope below the viewport.

## Learner/platform impact

The learner can lose waveform content and the close/dock actions by moving the scope offscreen. After resizing or rotating a device, the panel may remain clipped and difficult to recover. This weakens the focus-mode inspection workflow, particularly on tablets and phones.

This finding is distinct from [#41](https://github.com/Code-Plus-Academy/simularena/issues/41), which concerns the separate Component Inspector card.

## Recommended remediation

1. Clamp against the panel's actual rendered bounding box and the current viewport, with a defined gutter.
2. Re-clamp or dock after resize/orientation changes and after switching compact/expanded scope layouts.
3. Define pointer/touch drag behavior to avoid unexpected browser-gesture cancellation.
4. Keep a reliable dock/close action reachable in every supported viewport.
5. Prefer one shared viewport-bounds utility for draggable overlays so the scope and future panels use consistent behavior.

## Acceptance criteria

- [ ] The panel remains fully within the viewport at 320×480, 390×844, 640×600, 768×600, and 1280×720 CSS px.
- [ ] Actual rendered width/height determine the drag bounds; no hard-coded panel-size assumptions.
- [ ] Position is re-clamped or reset after viewport resize/orientation change and scope compact/expanded mode changes.
- [ ] Close and dock actions remain reachable throughout drag and after resize.
- [ ] Pointer/touch interaction does not unexpectedly scroll the page or cancel the drag.
- [ ] Browser E2E/screenshot checks verify no horizontal/vertical overflow and successful recovery.
- [ ] Dashboard, focus, and true-fullscreen modes are tested separately.

## Validation status

Static source audit only. No application source, tests, production build, browser E2E, screenshot reproduction, or device testing was performed. No application source was changed.
