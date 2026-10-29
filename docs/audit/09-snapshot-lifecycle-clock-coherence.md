# SimulArena — Snapshot Lifecycle & Clock Coherence Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only source inspection of the Biology engine, FSM, TimeManager and invariant tests. No local execution, browser reproduction, or tests were run.

## Scope

This follow-up examines lifecycle correctness across reset, process/phase changes, seek, keyframe cache invalidation, and the two timekeeping authorities (BiologicalStateEngine and TimeManager). These are foundational to trustworthy playback UX and deterministic state.

## Findings

| ID | Priority | Finding | Evidence | Confidence |
|---|---|---|---|
| STATE-CACHE-02 | P1 | Keyframe snapshots are not invalidated when the simulation is reset, switched to another process, or reinitialized to another phase. `initializeGenomeForPhase()` clears/rebuilds live entities and calls `saveSnapshot(true)`, but does not clear `keyframeSnapshots`. `setProcess()`, `reset()`, and phase transitions call this initializer. Older future keyframes therefore remain eligible for `seekTick()`; seeking can restore a snapshot from the prior run/process/branch rather than the current trajectory. | Source-confirmed stale-cache path; reproduction test pending |
| STATE-RESET-01 | P1 | FSM reset resets TimeManager counters, then reinitializes the engine's phase. The engine initializer does not reset `tickCount` or `biologicalTimeSeconds`. Immediately after reset, the emitted engine snapshot can retain the old tick/time even though TimeManager is at tick/time zero. On the next tick, engine update receives tick 1 but increments its retained biological time. | Source-confirmed dual-clock reset mismatch |
| STATE-CLOCK-02 | P1 | FSM seek restores the engine snapshot, then calls `restoreTimeState({ tickCount: tick })` only. TimeManager's simulation seconds, biological seconds, and fractional accumulator are left at pre-seek values. The engine and TimeManager can therefore report different timeline coordinates, and the retained accumulator can change when the next fixed tick occurs. | Source-confirmed; UI/runtime impact to reproduce |
| QA-CACHE-01 | P1 | Existing deterministic scrub test seeks backward to exact keyframe tick 20 and asserts only restored engine tick/phase. It does not assert reset invariants, clock agreement, stale-keyframe invalidation, or seek/replay state equivalence after changing process/phase/scenario. | Test coverage gap confirmed |

## Evidence links

- [BiologicalStateEngine fields and counters](../../bio/MITOSIS-/core/BiologicalStateEngine.ts#L57)
- [Process switch and phase initializer](../../bio/MITOSIS-/core/BiologicalStateEngine.ts#L220)
- [Phase initialization clears live state and saves a keyframe](../../bio/MITOSIS-/core/BiologicalStateEngine.ts#L266)
- [Keyframe save and seek restore](../../bio/MITOSIS-/core/BiologicalStateEngine.ts#L3183-L3212)
- [FSM seek restores only tickCount in TimeManager](../../bio/MITOSIS-/core/MitosisFSM.ts#L68)
- [FSM process switch and reset](../../bio/MITOSIS-/core/MitosisFSM.ts#L143-L164)
- [TimeManager partial restore and reset](../../bio/MITOSIS-/core/TimeManager.ts#L131-L145)
- [Existing deterministic scrub test](../../bio/MITOSIS-/tests/invariant.test.ts#L142-L170)
- [Prior playback/state report](./06-playback-state-physics-follow-up.md)

## Required validation tests

1. Advance a simulation to tick 40 (creating keyframes), reset, and assert engine tick, biological time, TimeManager tick/time, phase, and metrics all match the defined reset baseline.
2. After advancing to tick 40, switch process or jump phase, then seek to tick 30/40. Assert the restored snapshot belongs to the new process/phase branch, not the prior run.
3. Mutate a failure scenario or kinetochore after keyframe creation, seek forward across a previously stored future keyframe, and assert the mutation is not silently discarded.
4. Seek from tick 40 to a non-keyframe tick 23; assert engine and TimeManager ticks, simulation seconds, biological seconds, phase progress, and state hash all agree with deterministic replay to 23.
5. Seek while the fixed-step accumulator is nonzero; assert seek resets/reconciles the accumulator and does not cause an immediate extra or delayed tick.
6. Repeat after process switching and reset, and verify stale keyframes cannot be restored.
7. Add a full-state hash/semantic equality assertion covering chromosome objects, chromatids, pole assignments, metrics, checkpoint state, events and process-specific state—not only tick/phase.

## Recommended implementation sequence

1. Define one canonical timeline state and make engine + TimeManager restoration atomic.
2. Add an explicit engine reset/reinitialize API that resets counters, biological time, PRNG policy, event state, and snapshot history according to documented reset semantics.
3. Clear or version keyframes whenever a new simulation branch/process/phase is initialized; if branching is supported, key snapshots by branch ID as well as tick.
4. Implement seek as exact restore + deterministic replay to target (or exact snapshots for every seekable state), not nearest-keyframe restore alone.
5. Reconcile the fixed-step accumulator and all clock fields on seek/reset.
6. Expand invariant tests before UI polish: reset, process-switch, phase-jump, scenario mutation, arbitrary seek, seek-then-play, and replay equivalence.

## Status

Audit document only. No application source changes, issues, pull requests, test runs, production builds, browser reproductions, or performance measurements were created/performed in this pass.
