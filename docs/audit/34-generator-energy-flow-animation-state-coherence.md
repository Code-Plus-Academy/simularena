# SimulArena — Generator Energy-Flow Animation State-Coherence Review

**Audit date:** 2026-10-30 21:57 IST  
**Reviewed application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** GitHub source inspection of `EnergyFlowVisualizer.tsx`, `SimulationEngine.ts`, and Generator configuration/state types. No local checkout, runtime, tests, browser E2E, production build, scientific expert review, or GPU profiling was performed.

## Scope

Review the Generator's energy-flow streamline animation for synchronization with authoritative simulation time and for consistency with inactive/zero-output operating states.

## Finding

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| GEN-ENERGY-FLOW-01 | P2 | Energy-flow streamlines advance on render-frame delta and are visible without checking whether the simulation is paused, stationary, or delivering electrical power. | Source-confirmed control-flow mismatch |

## Evidence

- [`EnergyFlowVisualizer.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/components/3d/EnergyFlowVisualizer.tsx) describes the visual as animated streamlines from mechanical input through electromagnetic conversion to electrical load.
- The component creates a `ShaderMaterial` with a `uTime` uniform. Its `useFrame((_, delta) => ...)` callback increments `uTime` by render-frame `delta` unconditionally.
- Visibility is based on `showEnergyFlow` or `focusMode === 'energy'`, plus `explodedOffset < 0.65`. It does not depend on `config.isPaused`, rotor speed, generated current, load power, or an engine state flag.
- `SimulationEngine.getState()` exposes the authoritative simulation `time`, `current`, `loadPower`, and `isGenerating`; the visualizer does not use those values to drive or gate its animation.
- The application already has a separate current-flow shader synchronization finding in [issue #13](https://github.com/Code-Plus-Academy/simularena/issues/13). This review concerns the distinct energy-flow pipeline in `EnergyFlowVisualizer.tsx`, not the winding current/electron packets.

## Learner-facing impact

When the energy-flow layer is enabled, its pulse can continue moving while the simulation is paused or when the rotor is stopped/open-circuit. The scene can imply ongoing energy transfer while the model reports no generated electrical output. This is a rendering/state-coherence and scientific-communication defect; it does not by itself establish that the underlying electromagnetic equations are incorrect.

## Required resolution

- Drive the shader phase from authoritative simulation time or an explicit simulation-time delta, not unconditional render-frame delta.
- Define behavior for paused, zero-RPM, open-circuit, and zero-output states. Prefer a static/disabled state or an explicitly labeled schematic preview over an animation that implies active transfer.
- Keep flow visibility/intensity, rotor motion, waveform, and telemetry coherent with one simulation snapshot.
- Ensure rendering quality changes do not alter simulation physics or exported data.

## Acceptance criteria

- [ ] Deterministic tests cover pause, resume, zero RPM, open circuit, and positive-load playback.
- [ ] Animation phase does not advance when authoritative simulation time is unchanged.
- [ ] In inactive/zero-output states, the layer communicates inactivity or is clearly marked as schematic.
- [ ] Browser E2E verifies streamlines, rotor, waveform, and telemetry remain coherent through pause/resume and parameter changes.
- [ ] No performance claim is made without frame-time/GPU measurements on documented hardware.

## Recommended sequence

1. Define the instructional semantics of the energy-flow streamlines.
2. Replace render-time accumulation with simulation-time mapping.
3. Gate or restyle the layer for inactive/zero-output conditions.
4. Add deterministic tests and browser acceptance.
5. Profile the effect at each render-quality tier and verify simulation state is invariant.

## Related

- [#13 — Generator winding current-flow shader clock](https://github.com/Code-Plus-Academy/simularena/issues/13)
- [#24 — Manual rotor-angle state semantics](https://github.com/Code-Plus-Academy/simularena/issues/24)
- [#25 — Waveform history while paused](https://github.com/Code-Plus-Academy/simularena/issues/25)
- [#9 — Render failure recovery/adaptive graphics quality](https://github.com/Code-Plus-Academy/simularena/issues/9)

## Status

Audit artifact only. No application source, tests, workflow, or PR files were changed. [Issue #30](https://github.com/Code-Plus-Academy/simularena/issues/30) tracks the finding. Runtime reproduction, browser visual acceptance, and GPU profiling remain pending.
