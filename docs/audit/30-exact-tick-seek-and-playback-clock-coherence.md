# SimulArena — Exact-Tick Seek & Playback Clock Coherence Review

**Audit date:** 2026-10-30 17:49 IST  
**Reviewed application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Reviewed PR head:** `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Method:** GitHub source inspection. No local checkout, runtime, tests, browser E2E, production build, scientific expert review, or GPU profiling was performed.

## Scope

Review tick seek and Step Back behavior in the proposed automatic-playback implementation. This is a UI/state-integrity gate: the requested scrub position, biological engine snapshot, TimeManager counters, HUD, timeline and rendered geometry must describe one exact simulation state.

## Finding

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| SEEK-01 | P1 | A seek to a non-keyframe tick restores an earlier keyframe but reports success and sets TimeManager's tick counter to the requested target. Simulation and biological time are not restored. | Source-confirmed |

## SEEK-01 — Seek returns an earlier state and desynchronizes clocks

### Evidence

- [`MitosisFSM.seekTick()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/MitosisFSM.ts#L74-L79) calls `engine.seekTick(tick)`, then updates only TimeManager's `tickCount` to the requested target.
- [`MitosisFSM.stepBackward()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/MitosisFSM.ts#L82-L88) uses `seekTick(currentSnapshot.tick - ticks)`.
- [`BiologicalStateEngine.saveSnapshot()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/BiologicalStateEngine.ts#L3189-L3198) stores explicit/periodic keyframes at a 10-tick interval.
- [`BiologicalStateEngine.seekTick()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/BiologicalStateEngine.ts#L3201-L3217) restores an exact snapshot only when one exists at the requested tick. Otherwise, it restores the nearest preceding keyframe and returns `true` without replaying intervening updates.
- [`TimeManager.restoreTimeState()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/TimeManager.ts#L225-L231) can restore simulation time, biological time and tick count, but FSM seek supplies only `tickCount`.

### Impact

For an unsupported/non-keyframe target, the engine snapshot can remain at the prior keyframe while the playback manager reports the requested tick. The visible phase/progress and clock may therefore not represent the requested seek position. On subsequent playback or stepping, engine and manager time can continue from different baselines.

This also affects Step Back: the current tick is not guaranteed to be aligned to the 10-tick keyframe interval, so subtracting 10 does not guarantee an exact keyframe target.

### Required resolution

- Define the supported seek domain and retained-history policy.
- Restore an exact snapshot or restore the nearest preceding keyframe and deterministically replay every tick to the requested target.
- Return the actual reached tick/state from the engine; do not treat “restored some earlier keyframe” as exact seek success.
- Reconcile engine tick, simulation time, biological time, TimeManager accumulator and counters atomically.
- Reject or clamp targets outside retained history/current simulation bounds with clear UI feedback.
- Add deterministic tests for exact-keyframe and non-keyframe seek, Step Back from a non-multiple-of-10 tick, seek→resume, seek→step, and bounded-history edge cases.
- Browser E2E must assert phase, phase progress, tick, biological time, HUD, timeline and rendered geometry agree at the requested target.

## Related issues

- [#16](https://github.com/Code-Plus-Academy/simularena/issues/16) — reset engine timeline/keyframe history on process switch.
- [#17](https://github.com/Code-Plus-Academy/simularena/issues/17) — mounted Play/Pause must own RAF lifecycle.
- [#8](https://github.com/Code-Plus-Academy/simularena/issues/8) — reproducible test/build/browser verification.
- [#26](https://github.com/Code-Plus-Academy/simularena/issues/26) — issue tracking this finding.

## Status

Audit artifact only. No application source, tests, workflow or PR files were changed. This is source-confirmed; runtime/UI impact and a proposed fix remain unvalidated until deterministic tests and browser E2E are executed.
