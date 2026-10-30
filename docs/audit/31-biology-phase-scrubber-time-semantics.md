# SimulArena — Phase Scrubber Time Semantics & Biological Duration Review

**Audit date:** 2026-10-30 18:54 IST  
**Reviewed application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Reviewed playback PR head:** `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Method:** GitHub source inspection. No local checkout, runtime, tests, browser E2E, production build, scientific expert review, or GPU profiling was performed.

## Scope

Review the Biology timeline/scrubber as a learner-facing UI and state-control surface. The advertised timeline must accurately represent the state it seeks and avoid implying biological time semantics that are not implemented. Rendering and UI state should remain coherent with the engine and playback clock.

## Finding

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| BIO-TIME-01 | P1 | The scrubber allocates equal width to each phase, then seeks phase/progress without advancing/restoring tick or biological time. The UI calls it a continuous timeline, but its position is not elapsed simulation/biological time. | Source-confirmed |

## BIO-TIME-01 — Phase-weighted scrubber is presented as a time timeline

### Evidence

- [`TimelineScrubber.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/components/TimelineScrubber.tsx): `overallProgress` is calculated as `(phaseIndex + phaseProgress) / totalPhases`. This gives every phase the same width, regardless of duration.
- The range input is labeled `Scrub simulation timeline`, spans 0–100, and maps a percentage to a phase index and within-phase progress. It calls `onSeekPhaseProgress` for the selected phase.
- [`MitosisVerticalSliceView.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/components/MitosisVerticalSliceView.tsx): `handleSeekPhaseProgress` delegates to `fsm.seekPhaseProgress(phase, progress)`.
- [`MitosisFSM.ts`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/MitosisFSM.ts): `seekPhaseProgress` delegates to the engine.
- [`BiologicalStateEngine.ts`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/BiologicalStateEngine.ts): `seekPhaseProgress` changes current phase, initializes/interpolates its state, updates the active event and emits a snapshot, but does not change `tickCount` or `biologicalTimeSeconds`.
- The scrubber also renders biological-time and tick readouts from the snapshot. Those values therefore remain unchanged when the user moves the phase-weighted slider.
- The repository's own README describes Oogenesis's Dictyate arrest as decades-long, while the scrubber gives it the same segment width as other Oogenesis phases. Other processes also contain phase durations and event-gated arrests that are not represented by the slider's equal phase weighting.

### Learner-facing impact

Dragging the “simulation timeline” can move the 3D scene and phase/event commentary to a different biological stage while the displayed tick and biological-time clock remain unchanged. The slider position does not map to elapsed time or an exact engine tick. Equal-width phase segments can imply equal duration for stages with radically different biological timescales, especially in oogenesis.

This is both a UI state-coherence issue and a scientific-communication risk. It is not evidence that the phase interpolation itself is necessarily incorrect.

### Required resolution

- Decide whether this control is a **phase-sequence explorer** or a **time-based simulation scrubber**; do not use one affordance to imply both.
- If it is a phase explorer, rename and relabel it accordingly, distinguish preview/inspection from canonical playback state, and clearly indicate when tick/biological time are unchanged.
- If it is a time scrubber, define process-specific duration/time semantics (including arrest states, event-gated transitions and explicitly schematic durations), map the slider to elapsed time/tick, and restore the exact corresponding engine and clock state.
- Preserve the phase-navigation buttons as a separate discrete phase-selection affordance if useful.
- Document which biological durations are sourced, modeled, schematic, or intentionally not represented.
- Add deterministic tests for scrub-to-phase/progress, tick/time consistency, end-point behavior, and process-specific duration mapping.
- Browser E2E must assert that slider position, phase, phase progress, tick, biological time, event commentary, HUD and rendered geometry have the declared semantics.

## Related issues

- [#27](https://github.com/Code-Plus-Academy/simularena/issues/27) — tracking issue for BIO-TIME-01.
- [#3](https://github.com/Code-Plus-Academy/simularena/issues/3) — metric scope and reproductive event staging.
- [#26](https://github.com/Code-Plus-Academy/simularena/issues/26) — exact-tick seek and engine/playback clock coherence.
- [#16](https://github.com/Code-Plus-Academy/simularena/issues/16) — reset engine timeline/keyframe history on process switch.
- [#8](https://github.com/Code-Plus-Academy/simularena/issues/8) — reproducible test/build/browser verification.

## Recommended sequence

1. Define the scrubber's product semantics and label it honestly.
2. Separate phase navigation from elapsed-time scrubbing if both are needed.
3. Establish a scientific duration policy before introducing time-weighted mappings; do not invent durations for arrest/event-gated states.
4. Implement exact state/time restoration under the same contract as issue #26.
5. Add deterministic tests and browser acceptance for UI, clock, commentary and rendered scene coherence.

## Status

Audit artifact only. No application source, tests, workflow or PR files were changed. This is source-confirmed; the learner-visible mismatch and any visual/runtime consequences require browser validation.
