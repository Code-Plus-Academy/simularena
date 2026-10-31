# Generator LiveWaveform — Demand-Driven Rendering Review

## Scope

Static review of the Generator's custom 2D oscilloscope canvas at main commit `46aab71f131db75eb59c879943546134ae00856a`, prioritized for rendering efficiency and learner-facing responsiveness.

## Finding — P2: Oscilloscope canvas redraws continuously while paused

The `LiveWaveform` component starts a `requestAnimationFrame(render)` loop in its `useEffect` and schedules the next frame unconditionally after each canvas draw.

Source evidence in `src/components/ui/LiveWaveform.tsx`:

- The effect begins around line 96 and starts the first RAF around line 350.
- Each render clears and redraws the canvas background, graticule, configured traces, and synchronized phase marker.
- The effect dependencies include the engine, display mode, trace toggles, and AC/DC mode, but do not include `isPaused`.
- `isPaused` is read for the play/pause control, but it does not stop the drawing loop.
- The same canvas is used in both compact Mini-Scope and expanded multi-trace Oscilloscope modes.

When the simulation is paused and its state is static, the displayed waveform remains unchanged, but the canvas continues doing redraw work.

This is separate from the R3F/Three.js render and physics workload documented in [issue #45](https://github.com/Code-Plus-Academy/simularena/issues/45). The two loops have different owners and need separate verification.

## Learner and platform impact

The static waveform continues to consume browser rendering work after pause. This can add avoidable CPU/compositor activity and battery use, particularly on mobile and low-power devices. The impact has not been measured and should not be presented as a confirmed frame-rate or thermal regression.

## Recommended remediation

- Render the waveform on demand when simulation state, manual angle, trace selection, display mode, canvas dimensions, or DPR changes.
- Keep continuous updates only while the simulation is advancing or while a genuinely animated display mode requires them.
- On pause, render the final state and stop scheduling frames.
- On resume, restart one loop without duplicate RAF callbacks or stale timestamps.
- Ensure unmount, mode changes, and inactive visibility cancel pending frames.
- Consider a shared scheduling contract with the 3D scene, but avoid coupling canvas rendering directly to Three.js internals.

## Acceptance criteria

- [ ] A static paused waveform is rendered on demand rather than continuously redrawn.
- [ ] Active playback keeps phase markers and rolling history synchronized with simulation state.
- [ ] Engine state changes, manual-angle changes, trace toggles, mode changes, resize/DPR changes, and AC/DC changes trigger a fresh render.
- [ ] Pause stops continuous redraw without leaving stale traces; resume restarts updates without duplicate RAF loops.
- [ ] Cleanup cancels pending frames on unmount and when rendering becomes inactive.
- [ ] Browser profiling compares active versus paused canvas CPU/frame activity on defined desktop and mobile tiers.
- [ ] Regression coverage verifies paused stability, resumed synchronization, state-change redraw, and loop cleanup.

## Tracking

- [Issue #48 — Make LiveWaveform rendering demand-driven while paused](https://github.com/Code-Plus-Academy/simularena/issues/48)
- Related: [Issue #45 — Suspend Generator simulation and render work while idle](https://github.com/Code-Plus-Academy/simularena/issues/45)

## Validation status

Static source audit only. No application source, tests, production build, browser E2E, screenshot reproduction, or CPU/GPU profiling was performed. This document records evidence and acceptance criteria; it does not implement the fix.
