# SimulArena — Generator Component Inspector Mobile Viewport Review

**Audit date:** 2026-10-31 12:56 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static inspection of `ComponentInspectionCard.tsx`, its mounting points in the Generator page, and the existing issue backlog. No runtime/test/build/browser execution was performed.

## Summary

The Generator's floating Component Inspector uses a fixed-position card with `max-w-sm w-full` and a fixed right gutter. This sizing can place the card's left edge outside narrow phone viewports. The card also lacks a viewport-relative maximum height and internal scroll strategy, so longer component detail content may exceed short screens.

This is a **source-supported responsive-layout risk**, not a browser-reproduced failure. It is distinct from the existing camera/touch issue, rendering recovery/performance issue, and visual evidence release gate.

## Finding

### GEN-UX-03 — P2: Component Inspector can be clipped on narrow/short viewports

**Evidence:**

- `src/components/ui/ComponentInspectionCard.tsx` (around lines 119–123) uses `fixed bottom-24 right-6 max-w-sm w-full`.
- The card renders category, name, role, material/construction, governing equation, engineering notes, and two actions.
- It has no viewport-relative left/right inset strategy or max-height/scroll behavior.
- `src/app/generator/page.tsx` mounts the card in dashboard and expanded views; fixed positioning anchors it to the viewport.

At widths below the card's `max-w-sm` cap, `w-full` can span the viewport while `right-6` reserves 24 px, yielding a negative computed left edge. On short screens, the stacked content can exceed the remaining height above `bottom-24`.

## Learner impact

A learner inspecting a 3D component on a phone or small window may see a clipped card, lose access to material/equation text, or have difficulty reaching dismiss/camera actions. This interrupts the core inspect-and-learn interaction.

## Recommended remediation

1. Reproduce the layout at 320×480, 320×568, 360×640, and 390×844 CSS px.
2. Use responsive left/right gutters with a viewport-aware width (e.g. `left/right` insets and `max-width`) rather than `w-full` plus a fixed right offset.
3. Bound the card's height to the available viewport and provide internal scrolling while keeping dismiss/close reachable.
4. Verify dashboard and focus/fullscreen mounting, all component-detail lengths, themes, and camera-close-up actions.
5. Add browser E2E or screenshot assertions for no horizontal overflow and visible/reachable controls.

## Acceptance criteria

- [ ] Inspector stays fully within viewport at widths 320, 360, 390, and 768 CSS px.
- [ ] Inspector remains usable at short heights such as 480 and 568 px.
- [ ] Long details scroll within the card; close/dismiss remains visible and reachable.
- [ ] No horizontal overflow in dashboard or expanded Generator views.
- [ ] Browser evidence is captured and attached to the issue.

## Repository impact

- GitHub issue [#41](https://github.com/Code-Plus-Academy/simularena/issues/41) and this audit document only.
- No application source, tests, or CI workflow was changed.
- No tests, production build, browser E2E, screenshot capture, or GPU profiling was run.

## Audit context

This finding supplements camera/touch issue [#4](https://github.com/Code-Plus-Academy/simularena/issues/4), render recovery/performance issue [#9](https://github.com/Code-Plus-Academy/simularena/issues/9), and visual evidence release gate [#13](https://github.com/Code-Plus-Academy/simularena/issues/13). Release readiness remains unverified.
