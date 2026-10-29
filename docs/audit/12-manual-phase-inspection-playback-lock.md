# SimulArena — Manual Phase Inspection / Playback Lock Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only inspection of `SimulationEngine.ts` and `SimulationContext.tsx`. No tests, build, browser session, or measurements were run.

## Scope

Follow-up on the Generator's manual angle scrub/step controls and whether playback controls, rotor state, time, and physical telemetry remain coherent after a user inspects a fixed phase.

## Finding

| ID | Priority | Finding | Evidence | Confidence |
|---|---|---|---|---|
| GEN-PLAY-01 | P1 | Play/Pause does not exit manual-angle mode. After phase inspection, Play can report `PLAYING` while the rotor angle and simulation time remain frozen. The state can simultaneously report non-zero angular velocity and electrical frequency. | Source-confirmed control-flow/state mismatch | High |

## Evidence

### Manual angle takes precedence over playback

In `SimulationEngine.step()` (`src/simulation/SimulationEngine.ts:65-80`), the first branch is:

```ts
if (manualAngleDeg !== null) {
  newAngle = ((manualAngleDeg % 360) * Math.PI) / 180;
  // ...
} else if (!isPaused && rotorSpeedRPM > 0) {
  // advance angle and simulation time
}
```

The playback branch only advances time and rotor angle when `manualAngleDeg === null`. Changing `isPaused` to false does not clear the manual angle.

### The Play/Pause control only flips the pause flag

In `SimulationContext.tsx:144-146`:

```ts
const togglePause = useCallback(() => {
  setConfig({ isPaused: !engine.getConfig().isPaused });
}, [engine, setConfig]);
```

It does not clear `manualAngleDeg` or transition out of phase-inspection mode.

### Manual stepping sets a persistent manual-angle value

`SimulationEngine.stepManualAngle()` (`src/simulation/SimulationEngine.ts:101-111`) sets both `isPaused: true` and a non-null `manualAngleDeg`. The phase scrubber sets `manualAngleDeg` through `SimulationContext.setManualAngle()` (`src/context/SimulationContext.tsx:193-195`).

Therefore the reproducible source-level sequence is:

1. Start in continuous playback.
2. Use a phase marker or step control; this sets `manualAngleDeg` and pauses.
3. Press Play; `togglePause` sets `isPaused: false`, but leaves `manualAngleDeg` non-null.
4. Every subsequent `step()` continues taking the manual-angle branch. Neither `rotorAngle` nor `time` advances, although the UI may now report PLAYING.

### Telemetry also contradicts the frozen playback clock

In `SimulationEngine.calculateState()` (`src/simulation/SimulationEngine.ts:174-182`), stationary detection is:

```ts
const isStationary = (manualAngleDeg === null && isPaused) || rotorSpeedRPM === 0;
```

When `manualAngleDeg` is non-null and RPM is positive, `isStationary` is false—even when the Play/Pause flag is true. The derived state therefore retains non-zero `angularVelocity` and `electricalFrequency` while the `step()` method holds time and angle fixed. The engine currently conflates a static phase-inspection pose with a rotor that is physically advancing.

## User-visible impact

- Playback button/status can say PLAYING while the rotor and elapsed time remain frozen.
- A user may believe the simulation has resumed and miss that the phase marker is still locking the engine.
- HUD physics values can imply active rotation while playback is not advancing.
- The issue is especially confusing in a teaching experience where angle, EMF, flux, and waveform phase are expected to remain synchronized.

## Recommended remediation

1. Model phase inspection as an explicit mode/state, rather than a persistent `manualAngleDeg` override that silently outranks playback.
2. On Play from manual inspection, either clear the manual angle and resume from the inspected angle, or explicitly require the user to exit inspection; never show PLAYING while frozen.
3. Define separate, documented contracts for `isPlaybackAdvancing`, physical operating RPM, and instantaneous phase inspection. Ensure HUD status and telemetry use the intended contract.
4. Keep rotor angle, simulation time, waveform samples, and UI playback status synchronized through one authoritative transition.

## Acceptance tests required

- Start continuous playback, scrub to a phase, press Play, and assert that the manual override is cleared (or inspection mode is explicitly exited), then both rotor angle and simulation time advance on the next frame.
- Scrub/step while paused and assert that time and angle remain fixed and the UI reports PAUSED.
- Assert that PLAYING is never shown when the authoritative simulation time and rotor angle are not advancing, except for an explicitly labeled static inspection mode.
- Assert that the physical-RPM/electrical-frequency telemetry is either consistent with the active model contract or explicitly labeled as operating-point values during phase inspection.
- Regression-test Play/Pause after every phase-marker and manual-step control.

## Status

Audit document only. No Generator source changes, issues, PRs, tests, production build, browser reproductions, or performance measurements were performed in this pass.
