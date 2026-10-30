# SimulArena — Generator Incandescent Lamp Response & Render-Clock Review

**Audit date:** 2026-10-30 23:49 IST  
**Audit branch head before this document:** `9f00ecae4a189faf85f83ad60a28824d128e26cb`  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only inspection of the Generator's external-circuit visualization and the simulation engine's electrical power state. No application code, tests, build, browser E2E, or GPU profiling was run.

## Summary

The 3D external-circuit scene presents a physical incandescent bulb, but its brightness is mapped directly from instantaneous load power. The visual has no filament thermal state, and its smoothing factor is applied once per rendered frame rather than using simulation time or frame delta.

This can create electrical-frequency lamp pulsing and make apparent brightness response depend on rendering frame rate. The finding concerns visualization fidelity; it does not by itself establish an error in the generator's electrical equations.

## Finding

### GEN-LAMP-01 — P2: Incandescent bulb brightness follows instantaneous electrical power with frame-rate-dependent smoothing

**Evidence:**

- `src/components/3d/ExternalCircuit.tsx`, lines 68–83: the `useFrame` callback derives `normPower` from `state.loadPower`, applies a gamma curve, and assigns it to the filament's emissive intensity and the bulb's point-light intensity. Both values are interpolated with a fixed `0.28` coefficient per rendered frame. There is no thermal state or delta-time term.
- `src/simulation/SimulationEngine.ts`, lines 205–210: split-ring output is `Math.abs(rawInducedEMF)`, representing full-wave rectification of the modeled sinusoidal EMF rather than a constant DC output.
- `src/simulation/SimulationEngine.ts`, lines 231–238: the engine separately exposes instantaneous `loadPower = current^2 * loadResistance` and cycle-average `averageLoadPower = 0.5 * peakCurrent^2 * loadResistance`.

For a sinusoidal resistive load, instantaneous power varies at twice electrical frequency. An incandescent filament's luminous output is mediated by filament temperature and thermal inertia, so it does not instantaneously track the electrical power waveform. The fixed per-frame interpolation also changes its effective response time with FPS.

**Learner impact:**

- The bulb may pulse in lockstep with the electrical waveform instead of conveying the relatively smoothed optical response of an incandescent filament.
- At different frame rates, the apparent lamp brightness and smoothing may differ even for the same simulation state.
- The visual can imply a direct instantaneous power-to-light relationship without explaining the simplification.

**Related issue, not a duplicate:** [#11 — instantaneous vs average power/efficiency telemetry](https://github.com/Code-Plus-Academy/simularena/issues/11) concerns scalar engine telemetry. This finding concerns the rendered incandescent lamp's thermal/optical behavior and render-clock dependence.

## Acceptance criteria

1. Define whether the bulb is intended as a physical incandescent model or a schematic instantaneous-power indicator; label the latter explicitly if retained.
2. For an incandescent model, implement a documented thermal response (e.g. a thermal state driven by electrical heating and heat loss) or a justified cycle-averaged approximation.
3. Advance lamp response in simulation time or with delta-time-correct integration—not a fixed per-render-frame interpolation coefficient.
4. Keep instantaneous electrical telemetry/waveform separate from average/thermal lamp brightness.
5. Validate AC slip-ring and split-ring/rectified DC modes, multiple pole counts/RPM, zero RPM, open circuit, pause/resume, and variable render frame rates.
6. Add deterministic tests and browser visual acceptance showing rotor, waveform, telemetry, and lamp remain coherent.

## Recommended remediation order

1. Decide the educational semantics of the bulb: physical incandescent response vs. intentionally schematic power indicator.
2. Add the appropriate thermal/averaging boundary to the visualization layer without changing authoritative electrical equations.
3. Make the visual response time independent of render FPS.
4. Validate at representative electrical frequencies and rendering frame rates.
5. Capture visual evidence and verify simulation outputs remain invariant when render quality/FPS changes.

## Repository impact

Audit document and issue only. No application source changes, tests, production build, browser E2E, scientific expert review, or GPU measurements were performed. The issue is source-confirmed; runtime flicker magnitude and frame-rate dependence remain to be reproduced.