# SimulArena — PR #15 Playback Clock Integration Review

**Reviewed:** 2026-10-30  
**PR:** [#15 — wire automatic playback clock](https://github.com/Code-Plus-Academy/simularena/pull/15)  
**Head:** `fix/biology-playback-clock` at `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Base:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Review type:** Read-only source and CI metadata review; no application code changed.

## Summary

PR #15 addresses the original P0 static finding by adding a browser `requestAnimationFrame` scheduler to `TimeManager`, connecting the loop to FSM start/pause/destroy, adding a deterministic scheduler seam and playback lifecycle tests, and resetting the engine timeline during FSM reset.

The PR is open and not merged. Its GitHub Actions run succeeded on Node 18, 20 and 22. However, the workflow currently executes `npm install` and `npx webpack`, not the new `npm test` suite. Browser E2E is explicitly pending.

## Review findings

### P2 — Mounted Play/Pause control does not stop the RAF loop

- **Source:** `bio/MITOSIS-/components/MitosisVerticalSliceView.tsx:238-242`
- **Source evidence:** `handleTogglePlay` calls `getTimeManager().togglePause()` and updates React state. It does not call `MitosisFSM.pause()` or `MitosisFSM.start()`.
- **PR lifecycle API:** `MitosisFSM.ts:59-68` starts/stops the scheduler through `startAutoAdvance()` and `stopAutoAdvance()`.
- **Scheduler behavior:** `TimeManager.ts:127-153` re-queues the next frame after each callback. `updateWallClock()` returns early when paused, so tick advancement freezes, but the RAF callback continues to run once per rendered frame until unmount.
- **Impact:** Play/Pause is functionally frozen/resumed through the pause flag, but paused simulations still consume a continuous RAF callback. The PR's stated pause-teardown lifecycle is not exercised by the actual mounted control.
- **Acceptance:** route the UI through FSM `start()/pause()` (or a single FSM toggle API); test the mounted handler's pause cancels pending frames and resume schedules exactly one frame.

### P1 — CI green does not mean playback tests ran

- **Source:** `.github/workflows/webpack.yml`, `package.json`
- **Source evidence:** workflow Build step runs only `npm install` and `npx webpack`. `package.json` defines `npm test` as `npx tsx --test bio/MITOSIS-/tests/*.test.ts`, but the workflow has no test step.
- **Run:** [GitHub Actions run 40923914824](https://github.com/Code-Plus-Academy/simularena/actions/runs/40923914824) completed successfully for Node 18/20/22; the reported job steps include Build but no test execution.
- **Impact:** PR description says the lifecycle tests were executed via CI, but the inspected workflow does not execute them. The green run validates the webpack command only.
- **Acceptance:** add `npm test` to CI, retain the Node matrix as appropriate, and show a separate successful test step on the PR head SHA. Keep Issue #8 open until test, typecheck/build and browser gates are reproducible.

### P1 — Existing seek operation can desynchronize canonical engine state and playback clock

- **Source:** `bio/MITOSIS-/core/MitosisFSM.ts:74-79`, `bio/MITOSIS-/core/BiologicalStateEngine.ts:3201-3217`, `bio/MITOSIS-/core/TimeManager.ts:225-232`
- **Source evidence:** `FSM.seekTick(tick)` calls `engine.seekTick(tick)` and then restores only `TimeManager.tickCount`. The engine seeks to an exact snapshot if present; otherwise it restores the nearest preceding keyframe and returns true without replaying from that keyframe to the requested tick. TimeManager simulation and biological time fields are not restored.
- **Impact:** For a non-keyframe target, UI clock tick, engine snapshot tick, and biological/simulation time can disagree. This was not introduced by PR #15, but it remains a critical playback/state correctness gap adjacent to the new clock.
- **Acceptance:** restore a valid keyframe then deterministically replay to the requested tick; atomically restore engine and all TimeManager fields; assert full canonical-state equality for exact, non-keyframe, backward and beyond-retention seeks.

## What the PR does well

- Establishes a single fixed-step loop owner rather than adding component-level timers.
- Provides an injectable scheduler for deterministic lifecycle testing.
- Clamps long frame gaps and avoids catch-up bursts.
- Stops the scheduler on FSM pause/destroy.
- Adds timeline reset for FSM reset.
- Adds tests for start, pause, speed, stepping, reset, determinism and scheduler cleanup.

## Validation status

- [x] Static source review of PR diff and mounted Biology control flow
- [x] GitHub Actions metadata verified: 3 Node matrix jobs successful
- [ ] New `playback_lifecycle.test.ts` executed by CI — not evidenced by current workflow
- [ ] Browser E2E: Play advances HUD and geometry; Pause freezes; Step/Reset work — pending
- [ ] Scientific review of canonical Meiosis/Oogenesis/Spermatogenesis state — outside this PR

## Recommended next sequence

1. Fix UI-to-FSM lifecycle integration and add a mounted-control regression test.
2. Make CI run `npm test`; retain Issue #8 until test/build gates are demonstrated.
3. Fix seek restoration/replay semantics and add deterministic state-hash tests.
4. Run browser Play/Pause/Step/Reset E2E against the PR head.
5. Keep Issue #1 open until browser acceptance passes; then proceed to canonical meiosis state (Issue #2).

## Repository impact

This document is an audit artifact only. It does not alter the application source or PR #15, close issues, or claim browser/scientific validation.
