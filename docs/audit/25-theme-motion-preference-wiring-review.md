# SimulArena — Theme & Motion Preference Wiring Review

**Audit date:** 30 October 2026  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Related issue:** [#20 — Apply system theme, reduced-motion and high-contrast preferences](https://github.com/Code-Plus-Academy/simularena/issues/20)  
**Related backlog:** [#10 accessibility/focus](https://github.com/Code-Plus-Academy/simularena/issues/10), [#9 mobile rendering recovery/adaptive quality](https://github.com/Code-Plus-Academy/simularena/issues/9), [#4 camera/touch controls](https://github.com/Code-Plus-Academy/simularena/issues/4)

## Findings

### P2 — Reduced-motion and high-contrast state are not applied

In `bio/MITOSIS-/core/themeContext.tsx`:

- `reducedMotion` is initialized from localStorage or `prefers-reduced-motion: reduce` and exposed through context.
- `toggleReducedMotion()` persists a boolean.
- `highContrast` and `toggleHighContrast()` are exposed, but the toggle only changes React state.
- Repository search for `reducedMotion`, `toggleReducedMotion`, `highContrast`, and `toggleHighContrast` finds only the provider file in the inspected default-branch source. No scene/component consumes these values.

The state is not wired to CSS motion, continuous WebGL animation, theme tokens, contrast styling, or an exposed user control in the inspected source. This is an implementation gap in the preference contract, not a claim that every animation has been runtime-tested.

### P2 — System color-scheme preference is not used

The provider comment says it initializes from system preference or localStorage. The actual theme branch reads only `bio_explorer_theme`; if there is no saved value, it sets `light`. No `prefers-color-scheme` query appears in the provider.

Theme state is loaded inside a mount effect after the initial render, so a saved dark preference can produce an initial light render before switching. Whether that flash is perceptible depends on runtime timing and was not measured.

## User-visible impact

- Users who request reduced motion may still receive continuous motion and CSS animation.
- High-contrast state has no visible effect, so it cannot improve contrast.
- A system dark-mode preference is ignored unless the user previously saved a theme choice.
- The provider exposes preference state without a fully implemented end-to-end UX contract.

## Recommended remediation

1. Define precedence: explicit saved user theme > system preference > documented default.
2. Avoid or minimize theme flash during first paint while preserving Next.js rendering correctness.
3. Apply reduced motion to CSS transitions/animations and continuous scene presentation. Keep canonical simulation state and manual stepping deterministic.
4. Provide visible, keyboard-accessible preference controls and persist user choices.
5. Define high-contrast UI and 3D lighting/material tokens; verify contrast rather than only toggling a boolean.
6. Reuse the preference contract across Generator and Biology rather than implementing isolated theme behavior.

## Acceptance criteria

- Theme precedence and persistence are unit-tested.
- `prefers-color-scheme: dark` initializes dark theme when no explicit choice exists.
- Saved explicit theme survives system preference changes.
- Reduced-motion mode materially reduces nonessential motion while preserving simulation state, control semantics, and manual stepping.
- High-contrast mode changes UI/scene styling and passes contrast checks.
- Controls expose accessible names, current state, visible focus, and keyboard operation.
- Browser validation records theme, motion, contrast, viewport, and rendering behavior for Generator and Biology.

## Status and limitations

- Issue #20 was created to track the finding and acceptance criteria.
- This is source/search review only; no app source was changed.
- No unit test, build, browser, contrast, motion, screen-reader, or GPU validation was run.
