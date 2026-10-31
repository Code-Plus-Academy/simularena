# SimulArena — PR #15 Playback Lifecycle Integration Review

**Audit date:** 2026-10-31 17:56 IST  
**Reviewed application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Reviewed PR head:** `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Audit branch before this document:** `audit/simularena-source-review-2026-10-29` at `9313914849413280514000e307e89766bf112b8e`  
**Method:** GitHub source/diff/workflow inspection. No local checkout, runtime, tests, browser E2E, build, scientific expert review, or GPU profiling was performed.

## Scope

Review the proposed Biology automatic playback clock and its integration with the mounted UI, process switching, onboarding, and CI. UI/UX and rendering remain first priority: playback controls must match actual loop lifecycle, the initial scene must not advance behind onboarding, and visible state/timeline must remain coherent.

## Findings

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| PR15-PLAY-01 | P1 | Process switch resets TimeManager but not engine tick/time/keyframe history. | Source-confirmed |
| PR15-PLAY-02 | P2 | Mounted Play/Pause toggles pause state without cancelling/restarting the RAF loop. | Source-confirmed |
| PR15-PLAY-03 | P2 | The new automatic loop starts before first-run onboarding is checked/opened. | Source-confirmed |
| PR15-CI-01 | P1 | PR description's CI test-execution claim is not supported by the workflow's steps. | Workflow-confirmed |
| PR15-COVERAGE-01 | P2 | Deterministic tests exercise FSM lifecycle methods, not mounted UI integration, process switch, or onboarding. | Test-source-confirmed |

## Positive change: automatic clock ownership

PR #15 addresses the previously identified missing automatic clock invocation: the PR adds a scheduler-backed loop to `TimeManager`, starts/stops it through `MitosisFSM.start()/pause()/destroy()`, and adds deterministic lifecycle tests with an injected manual frame scheduler.

This is a meaningful architecture improvement over component-owned timers. The change is not yet sufficient for browser acceptance because the mounted view still bypasses the FSM pause lifecycle.

## PR15-PLAY-01 — Process switch leaves engine timeline/history stale

### Evidence
- [`MitosisFSM.switchProcess()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/MitosisFSM.ts#L143-L146) calls `engine.setProcess(process, phase)` and `timeManager.reset()`, but not `engine.resetTimeline()`.
- [`BiologicalStateEngine.setProcess()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/BiologicalStateEngine.ts#L220-L300) reinitializes genome/phase but does not reset engine `tickCount`, `biologicalTimeSeconds`, or `keyframeSnapshots`.
- PR #15 adds `resetTimeline()`, but only `MitosisFSM.reset()` calls it.

### Impact
After advancing and switching processes, the UI TimeManager can report tick/time zero while the engine retains prior biological time and stale keyframes. The first new engine tick can inherit old biological time; seeking can restore a snapshot from the previous process.

### Required resolution
- Reset engine and TimeManager counters/history atomically during process switch.
- Define whether a running switch preserves playback intent and anchor the next frame.
- Test switches among Mitosis, Meiosis, Oogenesis and Spermatogenesis after advancing, both paused and running.
- Assert clock/snapshot agreement and ensure seek cannot restore the previous process.

Tracked in [issue #16](https://github.com/Code-Plus-Academy/simularena/issues/16).

## PR15-PLAY-02 — Mounted Play/Pause bypasses loop lifecycle

### Evidence
- [`MitosisVerticalSliceView.handleTogglePlay()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/components/MitosisVerticalSliceView.tsx) calls `getTimeManager().togglePause()`.
- [`TimeManager.togglePause()`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/bio/MITOSIS-/core/TimeManager.ts) flips only `isPaused`.
- `MitosisFSM.pause()` calls `stopAutoAdvance()`, but the mounted handler does not invoke it. The RAF callback schedules its next frame unconditionally.

### Impact
The sim tick stops, but a RAF callback continues scheduling at display cadence while paused. This retains per-frame scheduling overhead and makes the UI's Play/Pause path violate the lifecycle contract.

### Required resolution
- Route mounted button and keyboard shortcut through one FSM start/pause lifecycle.
- Assert exactly one pending RAF while playing and none while paused/unmounted.
- Test pause, long paused interval, resume, step and reset with the mounted control contract.
- Browser E2E must verify HUD, timeline and scene agree.

Tracked in [issue #17](https://github.com/Code-Plus-Academy/simularena/issues/17).

## PR15-PLAY-03 — First-run onboarding can hide advancing playback

### Evidence
The mounted Biology effect sets speed to `2.0`, calls `fsm.start()`, then checks `bio_explorer_onboarded` and opens the onboarding modal. PR #15 makes `fsm.start()` start the automatic loop.

### Impact
On first visit, the simulation can advance behind onboarding. Dismissing the overlay may reveal a phase/timeline that no longer matches the initial state the learner expected.

### Required resolution
Keep playback paused until onboarding is dismissed (or an explicit guided action starts it); suppress simulation shortcuts while the modal is open; assert the initial phase/tick/time remain unchanged before Play.

Tracked in [issue #19](https://github.com/Code-Plus-Academy/simularena/issues/19).

## PR15-CI-01 / PR15-COVERAGE-01 — Test claim and integration coverage

### Evidence
- [`.github/workflows/webpack.yml`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/.github/workflows/webpack.yml) explicitly runs `npm install` and `npx webpack` under Node 18, 20 and 22; it has no `npm test` step.
- [`package.json`](https://github.com/Code-Plus-Academy/simularena/blob/fbbfc565158a1936fe65721c8fe12ef7d18512d6/package.json) defines `test` as `npx tsx --test bio/MITOSIS-/tests/*.test.ts` and `build` as `next build`.
- The actual [Actions run #40923914824](https://github.com/Code-Plus-Academy/simularena/actions/runs/40923914824) logs show `npx webpack` invoking the repository's Webpack CI bridge, which triggers `next build`. The logs record successful compilation, lint/type validity checks, and static page generation (7/7) for the Node 18, 20 and 22 jobs.
- The new `playback_lifecycle.test.ts` tests FSM/TimeManager behavior through a deterministic scheduler. The workflow does not invoke `npm test`, and these tests do not exercise `MitosisVerticalSliceView.handleTogglePlay`, `switchProcess`, or onboarding gating.

### Impact
The green Actions run substantiates the Next.js production build/type-check path executed through the Webpack bridge across the Node matrix. It does **not** substantiate the PR body's claim that the new playback tests were executed via CI, nor does it validate mounted browser controls, rendered HUD/geometry, or playback integration.

### Required resolution
- Add `npm test` and `npm run build` as explicit CI steps.
- Add mounted UI lifecycle/process-switch/onboarding regression coverage.
- Keep browser E2E as a separate required validation gate for rendered HUD, geometry, timeline and control behavior.

Tracked in [issue #8](https://github.com/Code-Plus-Academy/simularena/issues/8).

## Recommended sequence

1. Wire mounted Play/Pause through FSM lifecycle and synchronize the React paused state from the authoritative manager.
2. Reset engine timeline and keyframe history atomically on process switch.
3. Gate auto-play on onboarding dismissal and keyboard availability.
4. Add CI test/build steps and integration tests.
5. Run browser E2E for Play/Pause/Step/Reset/seek/process switch/onboarding.
6. Only after playback state is coherent, proceed to visual acceptance, accessibility, rendering performance and scientific-invariant gates.

## Status

Audit artifact only. No application source, tests, workflow, or PR files were changed. Findings are source/workflow-confirmed; runtime behavior, CPU impact, and visual consequences require browser validation.
