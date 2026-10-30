# SimulArena — Generator Waveform Sampling & Aliasing Review

**Audit date:** 2026-10-31 00:52 IST  
**Audit branch head before this document:** `0ea63df44b186797793ad65885603d057a1512fc`  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only inspection of the Generator engine, rotor render loop, supported pole/RPM ranges, and rolling oscilloscope. No application code, tests, production build, browser E2E, or GPU profiling was run.

## Summary

The Generator's rolling waveform buffer is sampled from the React Three Fiber render loop, then displayed by array index. The supported electrical-frequency range extends to 240 Hz, while a nominal 60 FPS render loop samples at only 60 samples/sec (30 Hz Nyquist limit). This can alias higher-frequency signals into an incorrect apparent frequency/shape. Actual frame rate is variable, so the visible alias can change across devices or graphics settings.

This finding concerns the rolling-history visualization and render-frame-derived export samples. The analytical cycle view draws its trace directly and is not the same sampling path.

## Finding

### GEN-WAVE-02 — P2: Render-frame sampling aliases rolling Generator waveforms

**Evidence:**

- `src/components/3d/RotorAssembly.tsx`, lines 52–60: `engine.step(delta)` is called from R3F `useFrame`.
- `src/simulation/SimulationEngine.ts`, lines 61–95: `step()` advances state and calls `recordWaveformSample()` on every render frame.
- `src/simulation/SimulationEngine.ts`, lines 338–355: `recordWaveformSample()` appends to a 720-sample buffer without enforcing a sample interval.
- `src/components/ui/LiveWaveform.tsx`, lines 332–351: rolling history plots samples by array index; it does not use `sample.time` for the x-coordinate.
- `src/simulation/types.ts`, lines 15–16: supported pole counts include 12.
- `src/components/ui/ControlPanel.tsx`, lines 876–884: rotor speed can be configured up to 2400 RPM.
- `src/simulation/SimulationEngine.ts`: electrical frequency is `f = P·n/120`.

The supported configuration reaches 240 Hz. At a nominal 60 samples/sec, the Nyquist limit is 30 Hz. A 50 Hz configuration (e.g. 4 poles at 1500 RPM) can alias to a misleading lower frequency; a 240 Hz configuration is far beyond the sample rate. RAF rate varies with device and scene load, making the aliasing device-dependent.

## Learner impact

The rolling-history oscilloscope can display the wrong apparent frequency or waveform shape for supported configurations. This undermines scientific trust even when the engine's instantaneous analytical calculation is correct.

This is distinct from issue #25 (duplicate samples while paused/manual-jogging) and issue #11 (instantaneous-vs-average power/efficiency telemetry).

## Acceptance criteria

1. Define a sample-rate contract from the maximum electrical frequency, not display refresh rate.
2. Generate samples on a simulation-time schedule or from deterministic analytical state; do not make the renderer the sampling authority.
3. Plot rolling history by timestamp or documented fixed-cadence index.
4. If decimating to fit pixel width, use an anti-aliasing/aggregation policy that preserves frequency and peaks.
5. Preserve explicit timestamps and document sample interval/semantics in CSV.
6. Add deterministic tests for 50 Hz, multiple pole counts, 2400 RPM, paused/manual-angle states, and variable render-frame sequences.
7. Browser visual acceptance verifies cycle mode and rolling history agree in phase/frequency within documented tolerance.

## Recommended remediation order

1. Separate the simulation clock and waveform sampling clock from R3F rendering.
2. Choose a fixed sample cadence sufficient for the supported frequency envelope (with margin beyond Nyquist).
3. Render a timestamp-aware rolling plot with appropriate decimation.
4. Keep CSV timestamps explicit and document whether samples are uniform.
5. Validate under variable frame rates and the performance/balanced/high/ultra rendering profiles.

## Repository impact

Issue #33 and this audit document only. No application source changes, tests, production build, browser E2E, scientific expert review, or GPU measurements were performed. The source-derived sampling risk is confirmed; the actual browser trace and alias frequency have not been reproduced.
