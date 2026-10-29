# SimulArena — Accessibility & Interaction Audit

**Audit date:** 2026-10-29  
**Source baseline:** audit branch `audit/simularena-source-review-2026-10-29`, application source inherited from `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only source inspection of keyboard shortcut dispatch, Biology controls, onboarding, and landing spotlight/catalog controls. No browser, screen-reader, keyboard, or automated accessibility run was performed.

## Findings

| ID | Priority | Finding | Evidence | Confidence |
|---|---|---|---|
| A11Y-KEY-01 | P1 | The Biology window-level keyboard shortcut handler intercepts Space, arrows, R/F/T/M and Escape unless the event target is an INPUT or TEXTAREA. It does not exempt buttons, selects, or contenteditable elements. Space on a focused action button can trigger Play/Pause rather than that button's native activation; arrows can trigger simulation stepping while focus is on other non-input controls. Scope shortcuts to the simulator surface and honor interactive targets. | Source-confirmed event-routing defect; browser reproduction required |
| A11Y-FOCUS-01 | P1 | Spotlight story buttons set `focus:outline-none` without a replacement `focus-visible` indicator. Keyboard users can lose the visible focus cue while tabbing through the horizontal spotlight tray. | Source-confirmed |
| A11Y-DIALOG-01 | P1 | Biology onboarding is rendered as a visual overlay but lacks `role="dialog"`, `aria-modal="true"`, and an accessible label relationship. It does not manage initial focus, trap focus, or restore focus on dismissal. The page behind it remains in the document's tab order. | Source-confirmed |
| A11Y-DIALOG-02 | P1 | The catalog curriculum/specification modal has the same visual-only dialog pattern: no dialog semantics, focus management, or explicit Escape handling. | Source-confirmed |
| A11Y-STATUS-01 | P2 | The Biology PLAYING/PAUSED indicator is an ordinary button whose accessible label changes, but the status is not exposed through a dedicated live status region. State changes may not be announced to screen-reader users unless the button is focused. | Source-confirmed markup; assistive-technology behavior requires test |
| UX-STATE-01 | P1 | Biology reports PLAYING based on `isPaused`, not observed simulation-tick advancement. A status indicator can claim active playback while the canonical state is frozen due to the missing clock/frame bridge. This is also documented in the playback report. | Source-confirmed wiring gap |

## Evidence files

- `bio/MITOSIS-/components/MitosisVerticalSliceView.tsx` — window keydown handler and shortcut target filtering.
- `bio/MITOSIS-/components/OnboardingModal.tsx` — onboarding overlay structure and dismiss controls.
- `bio/MITOSIS-/components/MitosisHUD.tsx` — playback status markup.
- `src/components/landing/SimulationStories.tsx` — spotlight button focus styling.
- `src/components/landing/SimulationCatalog.tsx` — curriculum/spec modal and catalog controls.

## Acceptance tests required

1. With keyboard focus on Step Forward, Step Backward, a non-playback button, and a select, Space/arrows activate only the focused control's expected behavior; simulator shortcuts do not hijack native activation.
2. Keyboard tabbing through the spotlight tray always shows a visible focus indicator.
3. Opening either modal moves focus into it; tab navigation stays inside; Escape and close button dismiss it; focus returns to the opener.
4. Screen-reader test announces dialog title and modal state, and announces PLAYING/PAUSED changes when playback status changes.
5. Automated axe/Lighthouse accessibility checks supplement—not replace—keyboard and screen-reader tests.

## Recommended remediation order

1. Make shortcut handling context-aware: ignore events from buttons, links, selects, editable content, and modal controls; scope shortcuts to the active simulator; do not prevent native activation.
2. Implement reusable accessible dialog behavior for onboarding and curriculum specs (semantics, focus management, Escape, restoration).
3. Replace `focus:outline-none` with explicit `focus-visible` rings; add a polite status announcement strategy.
4. Re-run keyboard, touch, screen-reader, responsive and reduced-motion checks alongside visual regression.

## Limitations

These are markup/event-handler findings from source inspection. No axe scan, browser keyboard session, screen-reader validation, or runtime reproduction was performed. They should be treated as source-confirmed accessibility defects pending interaction tests, not as a WCAG conformance certification.
