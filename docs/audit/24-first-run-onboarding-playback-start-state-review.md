# SimulArena — First-Run Onboarding & Playback Start-State Review

**Audit date:** 30 October 2026  
**Application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Proposed playback change:** PR #15 head `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Related issue:** [#19 — Keep Biology playback paused while first-run onboarding is open](https://github.com/Code-Plus-Academy/simularena/issues/19)  
**Related backlog:** [#1 playback clock](https://github.com/Code-Plus-Academy/simularena/issues/1), [#17 mounted pause lifecycle](https://github.com/Code-Plus-Academy/simularena/issues/17), [#18 keyboard shortcut scope](https://github.com/Code-Plus-Academy/simularena/issues/18), [#10 modal accessibility/focus](https://github.com/Code-Plus-Academy/simularena/issues/10)

## Finding — P2: First-run onboarding does not gate playback start

In `bio/MITOSIS-/components/MitosisVerticalSliceView.tsx`, the mount effect:

1. constructs the FSM for Mitosis,
2. sets playback speed to `2.0`,
3. subscribes to engine state,
4. calls `fsm.start()`,
5. only then checks `bio_explorer_onboarded` and opens the onboarding overlay.

The source order is visible at [MitosisVerticalSliceView.tsx lines 127–145](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/bio/MITOSIS-/components/MitosisVerticalSliceView.tsx#L127-L145).

On `main`, `fsm.start()` only resumes TimeManager and the earlier playback-clock audit found no wall-clock tick bridge. **The behavior below is therefore a regression risk introduced by the proposed PR #15 playback loop, not a currently browser-reproduced defect on main.**

At PR #15 head, [MitosisFSM.start()](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/MitosisFSM.ts#L56-L63) starts the automatic frame loop. The initial Biology state is `INTERPHASE_G2`; [BiologicalStateEngine.updateMitosis()](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/bio/MITOSIS-/core/BiologicalStateEngine.ts#L2389-L2394) increments G2 phase progress by `dt * 0.22` and transitions to Prophase at 1.0.

With fixed delta `1/60` s and initial time scale `2.0`, this yields approximately `0.44` G2 phase-progress units per wall-clock second, or about **2.3 seconds to G2→Prophase** under a steady 60-tick/s loop. This is a calculation from source constants, not a browser measurement.

## User-visible impact

A first-time learner can spend time reading the onboarding overlay while the proposed playback loop advances the hidden simulation. Dismissing the overlay may reveal a later phase, undermining the onboarding's promise of a stable starting point and making the initial lesson explanation harder to follow.

The window-level keyboard handler also remains active while onboarding is visible. This is related to issue #18 and should be gated when a modal is open.

## Recommended behavior

- Initialize the engine and render the initial snapshot, but keep automatic playback paused while first-run onboarding is visible.
- Dismissing onboarding should preserve the initial phase, phase progress, tick, and biological time.
- Start playback only after an explicit Play action or a clearly specified guided-lesson action.
- Define the behavior of the help/onboarding overlay when opened later during an active run; do not accidentally reset or auto-resume the user's current state.

## Acceptance criteria

1. First visit shows onboarding while the simulation remains paused at its canonical initial state.
2. Waiting with onboarding open does not change tick, biological time, phase, or phase progress.
3. Dismissing onboarding leaves the same state; Play then advances it.
4. Global simulation shortcuts do not mutate state while onboarding is open.
5. Deterministic scheduler tests cover the onboarding/playback gate.
6. Browser E2E records initial state, waits with modal open, dismisses, asserts state is unchanged, then verifies Play advances HUD and geometry.
7. The existing `bio_explorer_onboarded` persistence checkbox behavior remains intact.

## Status and limitations

- Issue #19 was created to track the finding and acceptance criteria.
- This is a source-derived review of main plus PR #15 head. The PR is open and unmerged.
- No application source was changed.
- No deterministic test, build, browser E2E, screenshot, or runtime timing measurement was performed.
