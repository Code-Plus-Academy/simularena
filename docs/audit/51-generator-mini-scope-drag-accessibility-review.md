# SimulArena — Generator Mini-Scope Drag Accessibility and Cancellation Review

**Audit date:** 2026-10-31  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static inspection of the Generator page's Mini-Scope drag markup and handlers. No browser, keyboard, touch, or assistive-technology run was performed.

## Finding

The Focus/fullscreen Mini-Scope grip is implemented as a pointer-only `<div>`. Its handlers start, move, and end drag state, but the grip has no keyboard-operable semantics or accessible focus path. Drag cleanup is attached to `pointerup` only; cancellation and lost pointer capture are not handled.

## Source evidence

File: [`src/app/generator/page.tsx`](../../src/app/generator/page.tsx)

- `handleScopeDragStart` sets `scopeDragRef.current.isDragging = true` and calls `setPointerCapture`.
- `handleScopeDragMove` updates the fixed position while `isDragging` is true.
- `handleScopeDragEnd` clears `isDragging` and attempts to release capture.
- The rendered grip is a `div` with `onPointerDown`, `onPointerMove`, and `onPointerUp`; it does not expose `tabIndex`, a semantic role, keyboard move handlers, or focus instructions.
- There is no `pointercancel` or `lostpointercapture` cleanup path.
- Dock and Close are separate buttons nested inside the grip. Their pointer-down behavior should not accidentally initiate a drag.

## Learner impact

Keyboard-only learners cannot reposition the floating scope to inspect the simulation. If a pointer gesture is canceled, internal drag state can remain active and interfere with subsequent interaction. These are source-supported risks; actual behavior must be reproduced in a browser.

## Recommended remediation

1. Add an accessible, semantic move affordance with a visible focus state and concise instructions.
2. Support keyboard movement with predictable increments (for example, arrow keys for small moves and a modifier for larger moves), clamped to the visible viewport.
3. Centralize drag cleanup and invoke it for `pointerup`, `pointercancel`, and `lostpointercapture`.
4. Avoid starting drag from Dock/Close actions; constrain touch gesture handling to the grip.
5. Preserve a reliable Dock/Close recovery path and sensible focus behavior when the scope is hidden or restored.

## Acceptance criteria

- [ ] The Mini-Scope can be moved without a mouse/touch pointer using keyboard controls.
- [ ] The move control has an accessible name/instructions, visible focus indication, and a screen-reader-verified interaction model.
- [ ] Pointer-up, pointer-cancel, and lost-capture paths all clear drag state.
- [ ] Dock/Close actions do not start a drag and remain keyboard operable.
- [ ] Touch dragging does not unexpectedly scroll the page or leave the scope stuck.
- [ ] Browser tests cover keyboard, pointer, touch, resize, Dock, and Close.
- [ ] Accessibility checks are included in the broader [issue #10](https://github.com/Code-Plus-Academy/simularena/issues/10) review.

## Related issues

- [#10 — Restore visible keyboard focus and verify simulation accessibility](https://github.com/Code-Plus-Academy/simularena/issues/10)
- [#46 — Keep Generator Focus Mini-Scope within viewport while dragging](https://github.com/Code-Plus-Academy/simularena/issues/46)
- [#47 — Make Generator Mini-Scope drag interaction keyboard-operable and cancellation-safe](https://github.com/Code-Plus-Academy/simularena/issues/47)

## Validation status

Static source audit only. No application source, tests, production build, browser E2E, keyboard/touch device test, pointer-cancellation reproduction, or screen-reader test was performed. This document records the finding and acceptance criteria; it does not implement the fix.
