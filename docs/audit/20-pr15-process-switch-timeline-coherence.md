# SimulArena — PR #15 Process-Switch Timeline Coherence Review

**Reviewed:** 2026-10-30 05:50 IST  
**PR:** [#15 — wire automatic playback clock](https://github.com/Code-Plus-Academy/simularena/pull/15)  
**PR head:** `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Audit branch:** `audit/simularena-source-review-2026-10-29`  
**Review type:** Read-only GitHub source, test, and CI inspection; no application code changed.

## Summary

PR #15 adds a Biology frame scheduler and a new `BiologicalStateEngine.resetTimeline()` API. The FSM reset path calls the new API, but the process-switch path does not. As a result, process switching can reset the TimeManager while retaining engine tick/time and keyframe history from the previous process/run.

This is separate from the PR's original frame-loop fix. The PR's headless scheduler tests may verify that `MitosisFSM.start()` advances ticks, but they do not validate process-switch timeline coherence or the mounted browser interaction.

## Finding

### P1 — Process switch resets only one timeline authority

**Source evidence at PR #15 head:**

- [`MitosisFSM.switchProcess()`](https://github.com/Code-Plus-Academy/simularena/blob/fix/biology-playback-clock/bio/MITOSIS-/core/MitosisFSM.ts#L143-L146) calls `engine.setProcess(process, phase)` and then `timeManager.reset()`; it does not call `engine.resetTimeline()`.
- [`BiologicalStateEngine.setProcess()`, `resetTimeline()`, and `initializeGenomeForPhase()`](https://github.com/Code-Plus-Academy/simularena/blob/fix/biology-playback-clock/bio/MITOSIS-/core/BiologicalStateEngine.ts#L220-L300): initialization rebuilds live entities and saves a keyframe, but does not reset engine `tickCount` or `biologicalTimeSeconds`, nor clear `keyframeSnapshots`. The new `resetTimeline()` does reset those fields, but it is only called by `MitosisFSM.reset()`.
- [`BiologicalStateEngine.update()`](https://github.com/Code-Plus-Academy/simularena/blob/fix/biology-playback-clock/bio/MITOSIS-/core/BiologicalStateEngine.ts#L2361-L2391) assigns the incoming tick but adds `dtBioSeconds` to the engine's retained biological time.
- [`TimeManager.reset()`](https://github.com/Code-Plus-Academy/simularena/blob/fix/biology-playback-clock/bio/MITOSIS-/core/TimeManager.ts#L236-L244) resets its counters and accumulator independently.
- [`MitosisVerticalSliceView.handleSwitchProcess()`](https://github.com/Code-Plus-Academy/simularena/blob/fix/biology-playback-clock/bio/MITOSIS-/components/MitosisVerticalSliceView.tsx#L154-L162) calls the FSM process-switch path from the mounted UI.
- [`playback_lifecycle.test.ts`](https://github.com/Code-Plus-Academy/simularena/blob/fix/biology-playback-clock/bio/MITOSIS-/tests/playback_lifecycle.test.ts) covers start, speed, pause, step/reset, determinism, scheduler cycles, and SSR safety; it has no process-switch test.

**Impact:**

1. After running and switching process, TimeManager can report tick/time zero while the engine snapshot retains the previous tick and biological time.
2. The next automatic tick assigns engine tick 1 but adds biological time to the stale engine value, so the clock mismatch persists.
3. Old keyframes remain available to `seekTick()`; a seek can restore a snapshot from a prior process/run.

**Confidence:** Source-confirmed lifecycle mismatch. Runtime reproduction is pending.

## Acceptance criteria

1. Reset engine tick, biological time, keyframe history, TimeManager counters, and accumulator as one coherent process-switch operation.
2. Add tests switching among MITOSIS, MEIOSIS, OOGENESIS, and SPERMATOGENESIS after advancing, while paused and running.
3. Immediately after a switch, assert engine and TimeManager tick, simulation time, and biological time agree with the documented initial state.
4. Verify seek after switching cannot restore a snapshot from the prior process/run.
5. Verify a running switch retains exactly one playback loop; pause/resume and first-frame timing remain deterministic.
6. Keep Issue #1 open until mounted browser Play/Pause/Step/Reset/process-switch E2E passes.

## Related issue

[Issue #16 — Reset engine timeline and keyframe history on process switch](https://github.com/Code-Plus-Academy/simularena/issues/16)

## Validation status

- [x] PR head source inspected
- [x] Mounted process-switch call path inspected
- [x] Lifecycle test coverage inspected
- [x] CI job steps inspected
- [ ] Process-switch test executed
- [ ] Browser reproduction
- [ ] Full test suite and production build
- [ ] Scientific review

## Repository impact

Audit document only. It does not alter PR #15 or application source, merge the PR, close issues, or claim runtime/scientific validation.
