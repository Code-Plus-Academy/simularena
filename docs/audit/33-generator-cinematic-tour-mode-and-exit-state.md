# SimulArena — Generator Cinematic Tour Mode & Exit-State Review

**Audit date:** 2026-10-30 20:50 IST  
**Reviewed application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** GitHub source inspection. No local checkout, runtime, tests, browser E2E, production build, scientific expert review, or GPU profiling was performed.

## Scope

Review the AC Generator guided tour for consistency between the active machine configuration, educational narration, rendered collector behavior, and playback state before/after tour exit.

## Finding

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| GEN-TOUR-01 | P2 | Tour narration assumes AC slip-ring operation even when the active configuration is split-ring/DC; exit unconditionally changes playback and exploded-view state. | Source-confirmed |

## Evidence

- [`SimulationContext.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/context/SimulationContext.tsx) defines a five-step `startCinematicTour()` sequence. Step 4 says rotating slip rings transfer AC to the load; Step 5 says alternating current energizes the load.
- [`ControlPanel.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/components/ui/ControlPanel.tsx) exposes a DC Dynamo preset that sets `collectorType: 'splitRing'`. The tour does not set, validate, or branch on `collectorType`.
- `stopCinematicTour()` clears the timer and sets `explodedViewProgress: 0` and `isPaused: false` unconditionally.

## Learner-facing impact

Starting the tour from the DC Dynamo preset can make the overlay narrate slip-ring AC behavior while the configured generator remains in split-ring/commutated mode. Exiting a tour that began while paused unexpectedly unpauses the simulation and resets the exploded view. Both are visible state/narration inconsistencies in an educational interaction.

## Required resolution

- Branch the tour narration and visuals on the active collector type, or explicitly request and announce a mode change before applying it.
- Keep the collector, waveform behavior, current-flow explanation, and overlay narration consistent through every step.
- Capture the pre-tour playback state and any configuration the tour owns; restore the prior pause/running state on exit without silently resetting unrelated learner settings.
- Define predictable behavior for user edits made while the tour is active.
- Ensure timer cancellation and component lifecycle cleanup cannot execute later tour steps after exit/unmount.

## Acceptance criteria

- Deterministic tests cover tour start from AC and DC presets, exit while paused/running, and timer cancellation.
- Browser E2E asserts overlay text matches the active collector and waveform/current behavior.
- Exit preserves playback state and user configuration outside explicitly tour-owned fields.
- Tour step changes remain clearly announced and do not imply a physical state the engine is not modeling.

## Related issue

- [#29 — Make Generator Cinematic Tour collector-aware and preserve playback state](https://github.com/Code-Plus-Academy/simularena/issues/29)

## Recommended sequence

1. Decide whether the guided tour demonstrates AC only or both AC/DC modes.
2. Make the mode and configuration contract explicit.
3. Derive narration from active configuration/state rather than hardcoded assumptions.
4. Add deterministic tests and browser acceptance.
5. Re-review tour transitions with pause, collector switching, and exit.

## Status

Audit artifact only. No application source, tests, workflow, or PR files were changed. Issue #29 tracks the finding. Runtime reproduction and visual acceptance remain pending.
