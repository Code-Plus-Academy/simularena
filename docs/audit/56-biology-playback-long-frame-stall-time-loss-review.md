# Biology Playback — Long Frame-Stall Time-Loss Review

**Audit date:** 2026-11-01  
**Priority:** P2  
**Related issue:** [#51 — Define Biology playback behavior for long frame stalls](https://github.com/Code-Plus-Academy/simularena/issues/51)  
**Reviewed PR head:** `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Reviewed file:** `bio/MITOSIS-/core/TimeManager.ts  
**Review type:** Static source review; no runtime test or application changes.

## Finding

The proposed Biology playback loop bounds catch-up work by clamping RAF deltas and dropping the accumulator when the fixed-step cap is reached. This is a deliberate stability safeguard, but it can silently reduce simulation progress relative to the selected playback speed.

## Source evidence

- `TimeManager.startAutoAdvance()` clamps each frame delta to `MAX_FRAME_DELTA_SECONDS = 0.25` (`TimeManager.ts:74,127-153`).
- `TimeManager.updateWallClock()` accumulates the clamped delta, runs at most `maxSubSteps = 10`, and clears the remaining accumulator after reaching the cap (`TimeManager.ts:193-211`).
- The default fixed delta is `1/60` second (`TimeManager.ts:83`).
- The RAF callback updates `lastFrameTimestampMs` using the current timestamp before advancing; a clamped or dropped interval is not replayed in a later frame.

## Quantified example

At the default 60 Hz fixed step, a 250 ms accepted delta represents 15 fixed ticks. The current cap permits 10 ticks, then discards the remaining 5 ticks.

- At 1×, the accepted 0.25 s interval advances about 0.1667 s of simulation time.
- At 2×, those 10 ticks advance about 0.3333 s of simulation time, rather than the 0.5 s implied by the selected speed over that interval.

A 200 ms stall also exceeds the 10-step budget at 60 Hz (12 ticks needed), so some time is dropped even before the 250 ms clamp is reached. Longer background-tab stalls are first clamped to 250 ms and then limited by the same step cap.

## Learner-facing impact

After a slow frame, main-thread stall, or background-tab transition, the simulation can fall behind its selected speed and skip progression. The HUD/timeline do not expose a dropped-time state, so the learner sees ordinary playback despite the simulation having lost time. This is a playback-clock policy/state-coherence issue, not evidence that the biological equations themselves are incorrect.

## Recommended resolution

Choose and document an explicit long-frame policy. Options include pausing on page visibility loss and restarting with a fresh timestamp; bounded catch-up with a visible dropped-time/slow-playback indicator; or another deliberate policy that preserves state coherence. Keep the spiral-of-death protection, but do not silently discard steps while presenting the selected speed as maintained.

## Acceptance criteria

- [ ] Document the behavior for hidden tabs, low frame rate, and main-thread stalls.
- [ ] If time is dropped, expose the dropped interval in playback state/diagnostics and define how HUD/timeline time behaves.
- [ ] Add deterministic scheduler tests for 200 ms, 250 ms, and multi-second gaps at 0.25×, 1×, and 2×.
- [ ] Assert engine tick, simulation time, biological time, and displayed playback status agree with the selected policy.
- [ ] Browser E2E covers visibility changes and a frame stall; verify resume without hidden catch-up bursts or unreported state jumps.
- [ ] Coordinate with [#1](https://github.com/Code-Plus-Academy/simularena/issues/1) (mounted playback acceptance), [#17](https://github.com/Code-Plus-Academy/simularena/issues/17) (pause lifecycle), and [#26](https://github.com/Code-Plus-Academy/simularena/issues/26) (seek/time coherence).

## Validation limits

This is a static source finding. No application source, tests, production build, browser E2E, runtime profiling, or scientific expert review was performed. The clamp and accumulator-drop behavior are source-confirmed; actual learner-facing reproduction and the policy decision remain unverified.

## Repository impact

Audit-only document. It does not change application source or PR #15.
