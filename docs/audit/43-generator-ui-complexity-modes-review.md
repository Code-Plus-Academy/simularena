# SimulArena — Generator UI Complexity Modes Review

**Audit date:** 2026-10-31 10:54 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static inspection of the Generator navigation mode selector, ControlPanel component, simulation configuration types, and repository code search. No runtime/test/build/browser execution was performed.

## Summary

The Generator exposes Simple and Advanced UI complexity buttons, while the configuration type also defines Expert. Source review indicates that selecting a mode only changes stored mode state and the active-button styling; the Generator control panel does not consume that mode to disclose or hide controls. The selector is also hidden below the `sm` breakpoint.

This is a **learner-facing UI/UX implementation gap**. It does not establish that the controls themselves are broken.

## Finding

### GEN-UX-01 — P2: UI complexity modes do not alter the Generator control surface

**Evidence:**

- `src/components/ui/NavBar.tsx` (lines 192–214) renders Simple and Advanced buttons. They call `setUiMode()` and update selected-button styling based on `config.uiMode`; no Expert button is rendered.
- `src/components/ui/ControlPanel.tsx` (lines 129–174) receives/destructures `setUiMode`, but does not read `config.uiMode` or use it to conditionally render the panel. The search, presets, custom configuration and parameter sections are rendered independently of the mode.
- `src/simulation/types.ts` (lines 148–153) declares `uiMode: 'simple' | 'advanced' | 'expert'` and documents it as an information-disclosure mode.
- Repository code search for `config.uiMode` found it in NavBar selection styling, not in the Generator control surface.

## Learner impact

A beginner can select Simple and still see the same dense configuration controls as Advanced. Expert exists in the type but cannot be selected from the visible navigation. On narrow/mobile layouts, the complexity selector is hidden. This makes progressive disclosure misleading and undermines the intended learner path from guided basics to expert controls.

## Recommended remediation

1. Define the learning intent and exact control/explanation inventory for Simple, Advanced and Expert.
2. Make the selected mode change visible control groups, explanatory copy and parameter access—not merely selection styling.
3. Either expose Expert mode or remove it from the public configuration type until implemented.
4. Provide a reachable mode selector at mobile widths, or document a deliberate responsive alternative.
5. Preserve the canonical simulation configuration, time, and playback state when changing disclosure mode.
6. Add component tests for mode-specific visibility and browser E2E verifying the rendered panel changes without mutating physics.

## Repository impact

- GitHub issue [#39](https://github.com/Code-Plus-Academy/simularena/issues/39) and this audit document only.
- No application source, tests, CI workflow, or simulation behavior was changed.
- No tests, production build, browser E2E, screenshots, accessibility review, or performance benchmark was run.

## Audit context

This finding supplements, rather than replaces, the existing rendering-quality issue [#9](https://github.com/Code-Plus-Academy/simularena/issues/9) and QA evidence gate [#38](https://github.com/Code-Plus-Academy/simularena/issues/38). Release readiness remains unverified.
