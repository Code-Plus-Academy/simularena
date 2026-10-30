# SimulArena — PR #15 CI Claim and Mounted Pause Lifecycle Review

**Reviewed:** 2026-10-30 06:55 IST  
**PR:** [#15 — wire automatic playback clock](https://github.com/Code-Plus-Academy/simularena/pull/15)  
**PR head:** `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Audit branch:** `audit/simularena-source-review-2026-10-29`  
**Review type:** Read-only source, workflow, and Actions job-step inspection, plus creation of a focused issue. No application code changed.

## Summary

A fresh cross-check of the PR description, actual workflow file, Actions job steps, and mounted Biology view exposed two separate validation/lifecycle gaps:

1. The PR description says the new lifecycle tests were executed via CI (`npm test`), but the workflow and inspected run execute only `npm install` and `npx webpack`. The claim is not supported by the available CI evidence.
2. The mounted Play/Pause handler toggles TimeManager pause state directly instead of using FSM pause/start lifecycle methods. Consequently, pausing prevents simulation ticks but does not cancel the RAF loop.

## Finding 1 — P1: Playback test execution is claimed but not shown by CI

**Evidence:**

- [PR #15 description](https://github.com/Code-Plus-Academy/simularena/pull/15) states that the headless lifecycle tests were executed via CI (`npm test`).
- [Workflow at PR head](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/.github/workflows/webpack.yml) has a single `Build` step running:
  - `npm install`
  - `npx webpack`
- [Actions run 40923914824](https://github.com/Code-Plus-Academy/simularena/actions/runs/40923914824) has three successful matrix jobs (Node 18, 20, 22). Each job's step list includes checkout, Node setup, and `Build`; none includes `npm test`.
- The PR adds `bio/MITOSIS-/tests/playback_lifecycle.test.ts`, but that file's execution is not demonstrated by this run.

**Impact:** Reviewers cannot use the green status as evidence that the new scheduler lifecycle tests passed. This is a verification/provenance defect; it does not prove that the tests fail or were never run locally.

**Acceptance criteria:**
- Add an explicit CI step that runs the repository's declared test command.
- Make the test step fail the workflow on any failing test.
- Retain test output/counts as CI evidence.
- Add the intended production build command separately; `npx webpack` is not automatically equivalent to the Next.js production build.
- Update the PR description to distinguish local execution from CI execution until the workflow proves it.

Related: [Issue #8 — reproducible test/build/browser verification](https://github.com/Code-Plus-Academy/simularena/issues/8).

## Finding 2 — P2: Mounted Play/Pause pauses ticks but leaves RAF active

**Source evidence at PR #15 head:**

- [MitosisVerticalSliceView.tsx](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/components/MitosisVerticalSliceView.tsx#L129-L154) calls `fsm.start()` once on mount. Its `handleTogglePlay()` later calls `fsmRef.current.getTimeManager().togglePause()` directly.
- [TimeManager.togglePause()](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/TimeManager.ts#L102-L113) only flips `isPaused`.
- [TimeManager.startAutoAdvance()](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/TimeManager.ts#L127-L150) schedules the next frame unconditionally after each callback.
- [MitosisFSM.pause()](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/MitosisFSM.ts#L60-L68) calls `stopAutoAdvance()`, but the mounted UI does not use this lifecycle method.

**Impact:** While paused, `updateWallClock()` returns without advancing simulation ticks, but the RAF callback continues to schedule itself. This retains unnecessary per-frame CPU scheduling overhead and contradicts the PR's stated pause-teardown contract. Source-confirmed; runtime profiling pending.

**Acceptance criteria:**
- Mounted Play/Pause invokes the FSM lifecycle consistently.
- Exactly one pending RAF exists while playing and none while paused.
- A 10-second paused interval produces zero tick drift and no pending frame callbacks.
- Resume anchors the first frame timestamp; no paused-time catch-up burst occurs.
- HUD button, timeline button, and Space shortcut share the same behavior.
- Injected-scheduler regression test covers the mounted control contract.
- Browser E2E verifies play, pause, resume, step, reset, and unmount.

Related: [Issue #17 — stop the Biology RAF loop when mounted Play/Pause pauses simulation](https://github.com/Code-Plus-Academy/simularena/issues/17).

## Validation status

- [x] PR description checked against actual workflow
- [x] Actions run and per-job steps inspected
- [x] Mounted Play/Pause and FSM lifecycle call paths inspected
- [x] Focused issue created
- [ ] CI runs the new test suite
- [ ] Browser reproduction
- [ ] Runtime CPU/frame-loop profiling
- [ ] Production build and visual verification

## Repository impact

Audit document and issue only. This does not alter PR #15 or application source, merge the PR, close issues, or claim runtime/scientific validation.
