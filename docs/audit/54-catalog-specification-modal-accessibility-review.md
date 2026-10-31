# Catalog Specification Modal Accessibility and Focus Review

**Audit date:** 2026-11-01  
**Priority:** P2  
**Related issue:** [#49 — Make catalog specification modal accessible and focus-managed](https://github.com/Code-Plus-Academy/simularena/issues/49)  
**Related release gate:** [#10 — Simulation accessibility](https://github.com/Code-Plus-Academy/simularena/issues/10)  
**Reviewed source ref:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Reviewed file:** `src/components/landing/SimulationCatalog.tsx`

## Finding

The catalog's Curriculum Spec and Spec Preview actions open a visually modal specification panel, but the implementation does not provide a complete modal interaction model for keyboard or assistive-technology users.

The component imports `useState` and stores the selected simulation in `activeModalSim`. When non-null, it conditionally renders a fixed dark overlay and a content container using ordinary `div` elements. The content has no `role="dialog"`, `aria-modal="true"`, or programmatic accessible name tied to the visible title.

Opening the panel updates state but does not explicitly move focus into the dialog or make the underlying catalog inert. The component has no Escape-key listener, focus containment, or focus restoration to the invoking control. Although two visible Close buttons are provided, focus can remain on the trigger or move into catalog controls behind the visually modal panel. The overlay also has no backdrop-dismiss handler; backdrop dismissal is optional, but the present behavior leaves the close controls as the only dismissal path.

Source: [SimulationCatalog.tsx on main](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a).

## Learner impact

Keyboard-only and screen-reader users may not be informed that a dialog has opened, may continue navigating the underlying catalog, and may not return predictably to the control that opened the specification. This breaks the expected modal interaction model for both upcoming-module curriculum specifications and non-live simulation previews.

This finding is distinct from [#52 — Biology Explorer Home keyboard interaction](https://github.com/Code-Plus-Academy/simularena/blob/audit/simularena-source-review-2026-10-29/docs/audit/52-biology-explorer-home-keyboard-interaction-review.md), which covers non-semantic clickable navigation cards.

## Recommended implementation

Prefer a native `<dialog>` opened with `showModal()`, or implement the full accessible dialog pattern. Provide a visible-title-based accessible name, move focus into the panel on open, contain focus while modal, handle Escape, and restore focus to the trigger on close. Prevent background interaction and ensure focus indicators and scrolling remain usable on small screens.

## Acceptance criteria

- [ ] Use native `<dialog>` with `showModal()` or a complete accessible dialog pattern with `role="dialog"` and `aria-modal="true"`.
- [ ] Associate the visible title and introductory text with accessible name/description attributes.
- [ ] Move focus into the dialog on open and keep keyboard focus within it while modal.
- [ ] Close on Escape and return focus to the invoking control.
- [ ] Prevent interaction with the background catalog while open and restore it on close.
- [ ] Ensure Close controls have accessible names and visible focus states.
- [ ] Verify keyboard-only operation, screen-reader announcement, focus restoration, and long-content scrolling at narrow viewports.
- [ ] Add automated interaction tests and browser acceptance evidence.

## Validation and limitations

This was a static source audit. No application source was changed; no tests, production build, browser E2E, keyboard-only runtime test, or assistive-technology test was run. The missing modal semantics and lifecycle handlers are source-confirmed. The exact user-facing focus behavior should be verified in a running browser after implementation.

## Repository status

This document is audit-only. It does not change application code or establish release readiness.
