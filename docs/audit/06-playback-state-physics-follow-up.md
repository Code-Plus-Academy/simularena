# SimulArena — Playback, State & Physics Follow-up

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only source inspection and GitHub code search. No local execution, browser reproduction, or tests were run.

## Newly cross-checked findings

| ID | Priority | Finding | Evidence | Confidence |
|---|---|---|---|
| STATE-PLAY-01 | P0 | Biology Play lacks a frame-to-TimeManager bridge. The FSM subscribes engine updates to TimeManager ticks, and `TimeManager.updateWallClock()` advances ticks, but the repository search finds no callsite for `updateWallClock`. The HUD's PLAYING state is derived from pause state rather than observed tick advancement. | Source-confirmed wiring gap; runtime behavior not reproduced |
| STATE-SEEK-01 | P1 | `BiologicalStateEngine.seekTick()` restores an exact snapshot if available, otherwise restores the nearest preceding keyframe and returns `true` without replaying intervening ticks. `MitosisFSM.seekTick()` then sets TimeManager's tickCount to the requested target. This can desynchronize timeline clock from canonical state. Tests seek to exact keyframes (20/30), not arbitrary ticks. | Source-confirmed |
| SCI-MII-01 | P0 | Meiosis II transition sets metrics to 23 chromosomes/23 chromatids/1C, clears cohesin flags, then calls `transitionToPhase('ANAPHASE_II')`. That calls `initializeGenomeForPhase`, which clears and rebuilds the chromosome map as 46 duplicated chromosome objects with two chromatids each for this phase. The state metrics and chromosome objects therefore disagree. | Source-confirmed |
| PHY-WAVE-01 | P2 | Generator R3F frame loop calls `engine.step(delta)` every frame. The engine unconditionally appends a waveform sample even when paused and simulation time/angle are unchanged. Pausing therefore fills the rolling buffer with duplicate frozen samples, eventually replacing the prior waveform history with a flat segment. | Source-confirmed |
| PHY-POWER-01 | P1 / verify UI | `mechanicalDrivePower` is calculated from instantaneous `loadPower + copperLoss`, and `efficiencyPct` uses instantaneous `loadPower`; `averageLoadPower` exists separately. By contrast, `driveTorque` uses average peak-derived power. The displayed steady-state mechanical power/efficiency can vary with electrical waveform phase and does not use a consistent average-power basis. | Formula-level inconsistency; quantify UI impact in runtime |
| ARCH-CORE-01 | P2 | The biological engine imports `getActiveMicroEvent` from `presentationState.ts` and writes commentary into snapshot `recentEvents`. This couples domain state to learner-facing presentation metadata despite the headless-engine architecture claim. | Source-confirmed boundary violation |

## Relevant evidence

- [TimeManager](../../bio/MITOSIS-/core/TimeManager.ts)
- [Biology FSM](../../bio/MITOSIS-/core/MitosisFSM.ts)
- [Biological state engine](../../bio/MITOSIS-/core/BiologicalStateEngine.ts)
- [Biology renderer and controls](../../bio/MITOSIS-/components/MitosisVerticalSliceView.tsx)
- [Generator engine](../../src/simulation/SimulationEngine.ts)
- [Generator rotor frame loop](../../src/components/3d/RotorAssembly.tsx)
- [Generator metrics schema](../../src/simulation/types.ts)
- [Architecture decision](../../bio/MITOSIS-/ARCHITECTURE_AND_TECHNOLOGY_SELECTION.md)

## Validation tests required

1. Play Biology and assert tick/state advancement over wall-clock time; pause and assert both canonical state and biology-dependent visuals freeze.
2. Seek to non-keyframe ticks (e.g. 23, 37, 1999, and beyond retained keyframes); compare full state against deterministic replay to the same tick.
3. In Meiosis II, assert chromosome object count, single-chromatid object shape, pole assignment, metrics, and rendered mesh all agree at anaphase entry and completion.
4. Pause Generator after a populated waveform; assert buffer length/history remains unchanged until resume or manual angle operation.
5. Sweep a complete AC cycle at fixed speed/load; compare instantaneous and average power/efficiency definitions against analytical expectations and ensure UI labels match.
6. Confirm engine snapshots contain domain events only; derive commentary in a presentation adapter.

## UI/UX audit correction

The catalog does retain a persistent **Launch 3D Lab** CTA for live entries. The story/spotlight click is a scroll/highlight action rather than launch, but it is inaccurate to describe the card's primary launch affordance as hover-only. The earlier UI/UX report correctly records the persistent CTA and should be used as the canonical audit statement.

## Next implementation order

1. Fix playback bridge and exact seek semantics.
2. Correct Meiosis II canonical state transition before visual polish.
3. Freeze waveform history when time is not advancing; align average-power metrics.
4. Add automated state-to-render acceptance tests and CI execution of test/build.
5. Reproduce responsive layouts, accessibility and 4K performance on real browsers/hardware before closing visual findings.

## Limitations

This addendum records source-level evidence, not runtime verification. It does not implement fixes or create GitHub issues. Claims about actual FPS, visual overlap, scientific correctness beyond the specified invariants, or user-visible metric fluctuation require executable tests and expert review.


## Render-time synchronization follow-up (source-confirmed)

A component-level inspection confirms that several Biology visuals continue to evolve on the render clock rather than the simulation clock:

- `SpermatozoonMesh.tsx` uses `useFrame(({ clock }) => ...)` and `clock.getElapsedTime() * 14` to animate flagellar segments. It does not consume snapshot biological time or pause state.
- `OocyteSpecializationMesh.tsx` uses `clock.getElapsedTime()` to animate the calcium-wave scale and polar-body bob. Those effects remain frame-driven when the biological engine is paused or its time scale is zero.
- The polar-body bob uses `pb1Ref.current.position.y += Math.sin(t * 1.5) * 0.005` on every frame. This accumulates position increments instead of deriving position from a fixed base, and its amplitude/frequency are frame-rate-dependent. The expected bounded bob is `baseY + sin(t) * amplitude`.

Generator pause behavior was also confirmed directly: `RotorAssembly` invokes `engine.step(delta)` every R3F frame; `SimulationEngine.step` does not advance rotor angle/time while paused, but still calls `recordWaveformSample`. Repeated paused samples can replace the rolling history with duplicate frozen values. The manual phase inspector also records the selected fixed phase repeatedly into the rolling buffer; this is better treated as an interaction/telemetry semantics issue than as proof of incorrect instantaneous EMF.

### Evidence

- [SpermatozoonMesh.tsx](../../bio/MITOSIS-/components/SpermatozoonMesh.tsx)
- [OocyteSpecializationMesh.tsx](../../bio/MITOSIS-/components/OocyteSpecializationMesh.tsx)
- [RotorAssembly.tsx](../../src/components/3d/RotorAssembly.tsx)
- [SimulationEngine.ts](../../src/simulation/SimulationEngine.ts)
- [LiveWaveform.tsx](../../src/components/ui/LiveWaveform.tsx)
- [SimulationContext.tsx](../../src/context/SimulationContext.tsx)

### Additional acceptance tests

7. Pause Oogenesis/Spermatogenesis and assert simulation-dependent mesh transforms remain stable; permit only explicitly defined presentation-only motion.
8. Run at different frame rates and verify polar-body motion remains bounded and frame-rate independent.
9. Pause Generator with a populated rolling waveform; assert the buffer does not append duplicate frozen samples.
10. Inspect a fixed Generator phase and verify rolling waveform semantics are explicit (snapshot/phase inspector versus continuously sampled history).
