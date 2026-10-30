# SimulArena — Generator Manual-Angle Semantics & Waveform-History Review

**Audit date:** 2026-10-30  
**Reviewed source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Audit branch before this document:** `audit/simularena-source-review-2026-10-29` at `604e8d17802a86871c96f73f45afb711e2190d66`  
**Method:** Read-only GitHub source inspection; no application runtime, browser, test, build, scientific expert review, or GPU profiling was executed.

## Scope and priority

This pass reviewed the Generator manual-angle control, physical-state calculation, render-frame stepping, rolling oscilloscope history, and CSV export. These are both interaction-quality and scientific-state concerns: a learner should not see output telemetry inconsistent with the simulator's declared motion state, and paused playback should not destroy the waveform history being inspected.

## Findings

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| GEN-STATE-01 | P1 | Manual angle step sets the machine paused and freezes the angle/time, but derived physics continues to assume configured nonzero RPM. | Source-confirmed; runtime reproduction pending |
| GEN-WAVE-01 | P2 | Every render frame appends a waveform sample even when paused and simulation time/angle are unchanged. | Source-confirmed; runtime reproduction pending |

## GEN-STATE-01 — Manual-angle mode has ambiguous physical semantics

### Evidence
- `ControlPanel.tsx` exposes the `Manual Angle Step` buttons: [lines 910–921](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/components/ui/ControlPanel.tsx#L910-L921).
- `SimulationContext.tsx` routes them to `engine.stepManualAngle`: [lines 197–201](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/context/SimulationContext.tsx#L197-L201).
- `SimulationEngine.stepManualAngle` sets `isPaused: true` and a fixed `manualAngleDeg`: [lines 101–111](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/simulation/SimulationEngine.ts#L101-L111).
- `calculateState` considers the rotor stationary only when `(manualAngleDeg === null && isPaused) || rotorSpeedRPM === 0`: [lines 173–205](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/simulation/SimulationEngine.ts#L173-L205). A non-null manual angle and nonzero configured RPM therefore produce nonzero `omegaMech`, electrical frequency, flux-change rate and EMF; downstream values derive current, load power and counter-torque from these.
- The same calculation returns `isGenerating: !isStationary && coilTurns > 0 && magnetStrengthB > 0` (engine source, around lines 330–340).

### Impact
The rotor can be visibly paused at a fixed angle and simulation time can remain unchanged while the telemetry reports the operating output of a rotor assumed to be spinning at the configured RPM. This violates the physical interpretation of a stationary state unless the feature is explicitly a hypothetical phase preview.

### Required resolution
Choose and document one contract:
1. **Stationary jog:** actual angular velocity is zero while paused/manual-jogging; motional EMF, current, load power and counter-torque are zero.
2. **Phase preview:** preserve a hypothetical instantaneous phase signal at a clearly stated assumed RPM, but keep it separate from the canonical stationary machine state and label it as preview rather than live physical output.

Add deterministic tests at multiple angles and nonzero RPM, and verify Pause → jog → Resume, HUD values, waveform, and CSV export.

Tracked in [issue #24](https://github.com/Code-Plus-Academy/simularena/issues/24).

## GEN-WAVE-01 — Paused render frames pollute waveform history

### Evidence
- `RotorAssembly.tsx` calls `engine.step(delta)` from React Three Fiber's `useFrame` callback on each render frame.
- `SimulationEngine.step` stops advancing time/angle when paused, but unconditionally calls `recordWaveformSample(this.state)` after calculating state.
- `LiveWaveform.tsx` rolling mode draws history by array index rather than sample timestamp.
- `exportSimulationCSV` serializes every buffered sample, including its `Time_s` field.

### Impact
While paused, the ring buffer can fill with repeated samples at the same simulation timestamp. Those duplicate points push out prior meaningful waveform history; the rolling display can become a flat/constant trace. CSV export can contain a large block of identical timestamps that is not a real time series.

### Required resolution
- Sample only when simulation time/state advances, or introduce a separately typed phase-preview event.
- Define sample cadence and monotonic timestamp semantics.
- Pause should retain the last waveform history; resume should append new samples.
- Ensure CSV export excludes redundant paused render frames and documents sampling semantics.
- Add tests for pause, jog, reset, resume and bounded-buffer retention.

Tracked in [issue #25](https://github.com/Code-Plus-Academy/simularena/issues/25).

## Implementation/validation sequence

1. Agree on the manual-angle state contract before changing the equations or labels.
2. Separate render-frame cadence from physics-state advancement and waveform sampling.
3. Add unit tests for state semantics and waveform timestamp/buffer behavior.
4. Run the Generator in a browser and verify Pause, manual jog, Resume, waveform hold, and CSV output.
5. Include both findings in the scientific and visual acceptance gate; do not claim the Generator is scientifically verified until these are resolved and tested.

## Status

This is an audit artifact only. No application source, tests, or configuration were changed in this pass. The findings are source-confirmed; their runtime presentation and severity still require browser verification.