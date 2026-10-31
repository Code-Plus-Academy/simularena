# Generator Idle Render Loop Review

**Finding:** P2 — Suspend Generator simulation and render work while idle  
**Reviewed:** 31 October 2026  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Related issue:** [#45](https://github.com/Code-Plus-Academy/simularena/issues/45)

## Summary

The Generator's 3D scene does not have a pause-aware idle/render suspension policy. The source shows a continuous React Three Fiber render loop, frame-driven engine stepping, and per-frame visual telemetry updates even when the machine is paused or visualizers are hidden.

This is a source-confirmed scheduling concern. CPU/GPU/battery impact remains unmeasured.

## Evidence

- `src/components/3d/GeneratorScene.tsx` constructs `<Canvas>` without a `frameloop` prop, leaving the default continuous render loop.
- `src/components/3d/RotorAssembly.tsx` invokes `engine.step(delta)` from `useFrame` each rendered frame.
- `src/simulation/SimulationEngine.ts` recalculates state, records waveform samples, and performs throttled listener notifications in `step()` even if `isPaused` prevents rotor/time advancement.
- `src/components/3d/ExternalCircuit.tsx` updates the needle and 3D text readouts each frame.
- `src/components/3d/EnergyFlowVisualizer.tsx` increments its shader time uniform each frame without checking `isVisible`; the hook is registered before the component returns `null`.

## Learner/platform impact

When a learner pauses or leaves the scene static, CPU/GPU work can continue without visible progress. This may waste battery, increase heat, and compete with input/UI responsiveness on mobile and lower-power devices.

This finding is distinct from:
- [#25](https://github.com/Code-Plus-Academy/simularena/issues/25): paused/manual-angle waveform samples are duplicated and can corrupt history;
- [#9](https://github.com/Code-Plus-Academy/simularena/issues/9): WebGL failure recovery and adaptive graphics quality.

## Recommended remediation

1. Separate simulation stepping from render-frame callbacks. Step physics only when the simulation clock advances.
2. Make static rendering demand-driven; invalidate frames on configuration changes, selection, camera input, and active animation.
3. Keep continuous rendering only while simulation/shader animation or OrbitControls damping is active.
4. Ensure hidden visualizers do not register or execute per-frame work.
5. Preserve deterministic pause/resume and avoid time jumps, duplicate samples, or orphaned frame callbacks.

## Acceptance criteria

- [ ] Paused physics does not step or repeatedly notify React absent an explicit state/config change.
- [ ] Static Generator scene can render on demand while camera damping and active animation remain responsive.
- [ ] Hidden/disabled visualizers do no per-frame work.
- [ ] Resume restarts animation without time jump, duplicate samples, or leaked RAF callbacks.
- [ ] Profile active, paused, and static-idle CPU/GPU/frame-time behavior on defined desktop and mobile tiers.
- [ ] Tests cover pause/resume, static camera, camera interaction, visualizer toggles, and teardown.

## Validation status

Static source audit only. No application source, tests, production build, browser E2E, runtime profiling, screenshot capture, or device power/thermal measurement was performed. No application source was changed.
