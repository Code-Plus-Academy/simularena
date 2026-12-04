/**
 * PLAYBACK LIFECYCLE TEST SUITE (Issue #1 — P0 automatic playback clock)
 *
 * Verifies the mounted playback contract with an injected deterministic frame
 * scheduler (no browser required):
 * 1. start() spins up exactly one auto-advance loop and advances ticks.
 * 2. Speed scaling multiplies simulated/biological time per tick deterministically.
 * 3. Pause halts advancement with zero tick drift over a 10-second interval.
 * 4. Step controls work while paused (exactly one fixed tick per step).
 * 5. Reset returns the simulation to its documented initial state.
 * 6. Identical frame sequences reproduce identical engine state (determinism).
 * 7. Repeated start/pause cycles and destroy() leak no frames or loops.
 * 8. Without a DOM frame loop, automatic playback reports unavailable (SSR/Node).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { MitosisFSM } from '../core/MitosisFSM.ts';
import { TimeManager, type FrameScheduler } from '../core/TimeManager.ts';

/**
 * Deterministic scheduler: frames are only delivered when the test flushes
 * them, and each flush invokes exactly the callbacks queued at flush time
 * (re-queues made inside a callback land on the next flush).
 */
class ManualFrameScheduler implements FrameScheduler {
  private pending: { handle: number; callback: (tsMs: number) => void }[] = [];
  private nextHandle = 1;

  public requestFrame(callback: (tsMs: number) => void): number {
    const handle = this.nextHandle++;
    this.pending.push({ handle, callback });
    return handle;
  }

  public cancelFrame(handle: number): void {
    this.pending = this.pending.filter((entry) => entry.handle !== handle);
  }

  public get pendingFrameCount(): number {
    return this.pending.length;
  }

  /** Deliver one frame to all currently queued callbacks. */
  public flush(timestampMs: number): void {
    const queued = this.pending;
    this.pending = [];
    for (const entry of queued) {
      entry.callback(timestampMs);
    }
  }
}

const FIXED_DT = 0.02;       // 50 Hz fixed step: divides a 20 ms frame exactly.
const FRAME_MS = 20;         // One wall frame per fixed tick at 1x speed.

/** Deliver `frameCount` frames spaced `frameMs` apart beginning at `startTsMs`. */
const advanceFrames = (
  scheduler: ManualFrameScheduler,
  frameCount: number,
  startTsMs: number,
  frameMs: number = FRAME_MS
): void => {
  for (let i = 0; i < frameCount; i++) {
    scheduler.flush(startTsMs + i * frameMs);
  }
};

test('PLAYBACK 1: start() creates exactly one auto-advance loop and advances ticks', () => {
  const scheduler = new ManualFrameScheduler();
  const fsm = new MitosisFSM('MITOSIS', new TimeManager(FIXED_DT, 60.0, scheduler));

  assert.equal(fsm.getTimeManager().getState().tickCount, 0);
  assert.equal(scheduler.pendingFrameCount, 0);

  fsm.start();
  // Idempotent start: still exactly one pending frame, never a second loop.
  fsm.start();
  fsm.start();
  assert.equal(scheduler.pendingFrameCount, 1, 'start() must be idempotent - no duplicate loops');
  assert.equal(fsm.getTimeManager().isAutoAdvanceActive(), true);

  // Frame 0 anchors the clock; each following 20 ms frame yields one fixed tick.
  advanceFrames(scheduler, 61, 0);
  const state = fsm.getTimeManager().getState();
  assert.equal(state.tickCount, 60, '60 wall frames of 20 ms must produce exactly 60 fixed ticks');
  assert.equal(state.isPaused, false);
  assert.equal(scheduler.pendingFrameCount, 1, 'exactly one loop continues after ticking');

  // Engine is driven by the same authoritative clock.
  const snapshot = fsm.getEngine().getSnapshot();
  assert.equal(snapshot.tick, 60);
  assert.ok(snapshot.phaseProgress >= 0 && snapshot.phaseProgress <= 1);

  fsm.destroy();
  assert.equal(fsm.getTimeManager().isAutoAdvanceActive(), false);
  assert.equal(scheduler.pendingFrameCount, 0, 'destroy() must cancel the pending frame');
});

test('PLAYBACK 2: setSpeed() scales simulation and biological time deterministically', () => {
  const schedulerSlow = new ManualFrameScheduler();
  const fsmSlow = new MitosisFSM('MITOSIS', new TimeManager(FIXED_DT, 60.0, schedulerSlow));
  const schedulerFast = new ManualFrameScheduler();
  const fsmFast = new MitosisFSM('MITOSIS', new TimeManager(FIXED_DT, 60.0, schedulerFast));

  fsmSlow.start();
  fsmFast.start();
  fsmFast.setSpeed(2.0);

  advanceFrames(schedulerSlow, 21, 0); // 20 ticks at 1x
  advanceFrames(schedulerFast, 21, 0); // 20 ticks at 2x

  fsmSlow.pause();
  fsmFast.pause();

  const slow = fsmSlow.getTimeManager().getState();
  const fast = fsmFast.getTimeManager().getState();

  // Tick count is frame-driven and identical; speed scales per-tick time, not loop frequency.
  assert.equal(slow.tickCount, 20);
  assert.equal(fast.tickCount, 20);
  assert.ok(Math.abs(slow.simulationTimeSeconds - 20 * FIXED_DT) < 1e-9, '1x sim time must be 20 * dt');
  assert.ok(Math.abs(fast.simulationTimeSeconds - 20 * FIXED_DT * 2) < 1e-9, '2x sim time must double');
  assert.ok(Math.abs(slow.biologicalTimeSeconds - 20 * FIXED_DT * 60) < 1e-9);
  assert.ok(Math.abs(fast.biologicalTimeSeconds - 20 * FIXED_DT * 2 * 60) < 1e-9);

  fsmSlow.destroy();
  fsmFast.destroy();
});

test('PLAYBACK 3: pause() halts advancement with zero tick drift over a 10-second interval', () => {
  const scheduler = new ManualFrameScheduler();
  const fsm = new MitosisFSM('MITOSIS', new TimeManager(FIXED_DT, 60.0, scheduler));

  fsm.start();
  advanceFrames(scheduler, 11, 0); // 10 ticks
  assert.equal(fsm.getTimeManager().getState().tickCount, 10);

  fsm.pause();
  assert.equal(fsm.getTimeManager().isAutoAdvanceActive(), false, 'pause must tear down the auto-advance loop');
  assert.equal(scheduler.pendingFrameCount, 0);

  // 10 seconds of paused wall time: the loop is stopped, and even a direct
  // 10-second wall delta must not advance the paused simulation.
  for (let ts = 200; ts <= 10_000; ts += FRAME_MS) {
    scheduler.flush(ts);
  }
  fsm.getTimeManager().updateWallClock(10.0);

  const state = fsm.getTimeManager().getState();
  assert.equal(state.tickCount, 10, 'paused interval must produce zero tick drift');
  assert.ok(Math.abs(state.simulationTimeSeconds - 10 * FIXED_DT) < 1e-9);
  assert.equal(state.isPaused, true);

  fsm.destroy();
});

test('PLAYBACK 4: step controls work while paused and reset() restores the documented initial state', () => {
  const scheduler = new ManualFrameScheduler();
  const fsm = new MitosisFSM('MITOSIS', new TimeManager(FIXED_DT, 60.0, scheduler));

  fsm.pause();
  fsm.step();
  fsm.step();

  const stepped = fsm.getTimeManager().getState();
  assert.equal(stepped.tickCount, 2, 'each step must advance exactly one fixed tick');
  assert.equal(stepped.isPaused, true, 'stepping must not resume automatic playback');

  fsm.reset();
  const resetState = fsm.getTimeManager().getState();
  assert.equal(resetState.tickCount, 0);
  assert.equal(resetState.simulationTimeSeconds, 0);
  assert.equal(resetState.biologicalTimeSeconds, 0);

  const snapshot = fsm.getEngine().getSnapshot();
  assert.equal(snapshot.tick, 0);
  assert.equal(snapshot.phase, 'INTERPHASE_G2', 'reset must return the mitotic process to its documented initial phase');

  fsm.destroy();
});

test('PLAYBACK 5: identical frame sequences reproduce identical engine state (determinism)', () => {
  const schedulerA = new ManualFrameScheduler();
  const fsmA = new MitosisFSM('MITOSIS', new TimeManager(FIXED_DT, 60.0, schedulerA));
  const schedulerB = new ManualFrameScheduler();
  const fsmB = new MitosisFSM('MITOSIS', new TimeManager(FIXED_DT, 60.0, schedulerB));

  fsmA.start();
  fsmB.start();
  advanceFrames(schedulerA, 51, 0); // 50 ticks
  advanceFrames(schedulerB, 51, 0); // 50 ticks
  fsmA.pause();
  fsmB.pause();

  const a = fsmA.getEngine().getSnapshot();
  const b = fsmB.getEngine().getSnapshot();

  assert.equal(a.tick, b.tick);
  assert.equal(a.phase, b.phase);
  assert.equal(a.phaseProgress, b.phaseProgress);
  assert.equal(a.chromatinCondensation, b.chromatinCondensation);
  assert.equal(a.metrics.ploidy, b.metrics.ploidy);
  assert.equal(a.metrics.chromosomeCount, b.metrics.chromosomeCount);
  assert.equal(a.metrics.chromatidCount, b.metrics.chromatidCount);
  assert.equal(a.metrics.dnaContent, b.metrics.dnaContent);

  fsmA.destroy();
  fsmB.destroy();
});

test('PLAYBACK 6: repeated start/pause cycles never leak frames or duplicate loops', () => {
  const scheduler = new ManualFrameScheduler();
  const fsm = new MitosisFSM('MITOSIS', new TimeManager(FIXED_DT, 60.0, scheduler));

  for (let cycle = 0; cycle < 10; cycle++) {
    fsm.start();
    assert.equal(scheduler.pendingFrameCount, 1, 'each start must leave exactly one pending frame');
    fsm.pause();
    assert.equal(scheduler.pendingFrameCount, 0, 'each pause must cancel the pending frame');
  }

  assert.equal(fsm.getTimeManager().getState().tickCount, 0, 'start/pause cycles without frames must not tick');
  assert.equal(fsm.getTimeManager().isAutoAdvanceActive(), false);

  fsm.destroy();
});

test('PLAYBACK 7: without a DOM frame loop, automatic playback reports unavailable (SSR/Node safety)', () => {
  // No injected scheduler: the browser default cannot exist under Node.
  const tm = new TimeManager(FIXED_DT, 60.0);
  assert.equal(tm.isAutoAdvanceActive(), false);
  assert.equal(tm.startAutoAdvance(), false, 'without requestAnimationFrame the loop must not start');
  assert.equal(tm.isAutoAdvanceActive(), false);

  // Manual stepping still works in this environment.
  tm.stepForward();
  assert.equal(tm.getState().tickCount, 1);
});
