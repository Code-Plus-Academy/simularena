# SimulArena — Generator Current-Flow Animation Clock Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only inspection of `ArmatureCoil.tsx`, `currentFlowShader.ts`, `SimulationEngine.ts`, and `SimulationContext.tsx`. No tests, build, browser session, or measurements were run.

## Scope

Check whether the Generator's animated current/electron-flow shader is synchronized with the authoritative simulation clock and pause/manual phase-inspection state.

## Finding

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| GEN-VIS-01 | P2 | The animated current-flow shader advances its own wall-clock time every rendered frame, even when the simulation is paused or locked in manual phase inspection. The visual current pulses can continue moving while rotor angle and simulation time are frozen. | Source-confirmed control-flow mismatch |

## Evidence

### Shader animation uses a local time uniform

In `src/components/3d/ArmatureCoil.tsx`, the `useFrame` callback increments:

```ts
currentMaterialRef.current.uniforms.uTime.value += delta;
```

This happens unconditionally whenever the component is rendered. The same callback updates current magnitude/direction from `engine.getState()`, but it does not consult `config.isPaused`, `manualAngleDeg`, or an authoritative simulation-time delta.

### The shader moves pulses based on that uniform

In `src/components/3d/shaders/currentFlowShader.ts`:

```glsl
float flowSpeed = 3.5 * uCurrentMagnitude * uCurrentDirection;
float wave = fract(s * 12.0 - uTime * flowSpeed);
```

The shader comment explicitly describes moving current/electron packets. Since `uTime` advances from render-frame delta rather than the simulation clock, these pulses keep moving whenever the rendered current magnitude is nonzero, even while the physics engine is paused or phase-locked.

### Simulation pause/phase inspection is represented separately

`SimulationContext.togglePause()` changes `isPaused`. Manual phase controls set `manualAngleDeg`; `SimulationEngine.step()` can hold angle/time in this mode. The shader animation has no synchronization with either condition.

## User-visible impact

- The Generator can show a PAUSED or fixed-phase state while glowing current pulses continue traveling through the winding.
- A user inspecting a fixed waveform phase can see a second, independently animated representation of current.
- This can imply that the electrical process is still advancing when the authoritative simulation clock is not.
- It weakens the educational promise that the rotor, waveform, physical telemetry, and visual current are synchronized.

This is a visualization/state-coherence defect. It does not by itself prove the underlying electrical equations are wrong.

## Recommended remediation

1. Use the engine's authoritative simulation time (or its per-step time delta) as the shader animation clock instead of accumulating wall-clock render delta.
2. Define an explicit rendering contract for paused and manual phase-inspection modes: freeze the current-flow animation at the inspected phase, or clearly label it as a decorative continuous-flow effect.
3. Keep current magnitude/direction and shader phase derived from one simulation snapshot.
4. Avoid advancing visual time on frames where the engine's simulation time did not advance.

## Acceptance tests required

- Start playback with non-zero current, pause, and assert the current-flow shader phase remains unchanged across rendered frames.
- Enter manual phase inspection with non-zero current and assert the shader phase remains stable while the rotor and simulation time are fixed.
- Resume continuous playback and assert the shader phase advances in sync with simulation time.
- Verify that zero current produces no moving current packets.
- Assert that waveform phase, rotor angle, current direction, and animated winding state all correspond to the same simulation snapshot.

## Status

Audit document only. No Generator source changes, issues, PRs, tests, production build, browser reproductions, or performance measurements were performed in this pass.
