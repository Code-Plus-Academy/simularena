/**
 * PHASE 7: SIMULATION COMPREHENSION, PLAYBACK & INTERACTION UX TEST SUITE
 * 
 * Validates:
 * 1. Step backward / forward transport behavior and boundary seeking
 * 2. Phase progression integrity (jumpToNextPhase / jumpToPreviousPhase)
 * 3. 100% complete Canonical Biological Delta mapping across all 4 processes (47 phases)
 * 4. Interaction hierarchy decoupling (playback vs inspection vs visualization vs state)
 * 5. Event feed generation and synchronization
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { MitosisFSM } from '../core/MitosisFSM.ts';
import { getPhaseDelta, MITOSIS_DELTAS, MEIOSIS_DELTAS, OOGENESIS_DELTAS, SPERMATOGENESIS_DELTAS } from '../core/biologicalDeltaData.ts';
import type { BiologicalProcess, SimulationPhase } from '../core/types.ts';

test('PHASE 7: SIMULATION COMPREHENSION & PLAYBACK VERIFICATION', async (t) => {

  await t.test('1. Step Backward and Forward Transport Functionality', () => {
    const fsm = new MitosisFSM('MITOSIS');
    fsm.reset('PROMETAPHASE');

    const initialTick = fsm.getCurrentSnapshot().tick;
    assert.equal(initialTick, 0, 'Reset phase should start at tick 0');

    // Advance 50 ticks
    for (let i = 0; i < 50; i++) {
      fsm.step();
    }

    const advancedTick = fsm.getCurrentSnapshot().tick;
    assert.equal(advancedTick, 50, 'Tick count should be exactly 50 after 50 steps');

    // Step backward by 10 ticks
    fsm.stepBackward(10);
    const rewoundTick = fsm.getCurrentSnapshot().tick;
    assert.ok(rewoundTick <= 40, `Step backward should rewind tick (actual: ${rewoundTick})`);

    // Step backward to 0
    fsm.stepBackward(50);
    assert.equal(fsm.getCurrentSnapshot().tick, 0, 'Rewinding beyond start clamps at 0');

    fsm.destroy();
  });

  await t.test('2. Bidirectional Phase Progression Traversal', () => {
    const fsm = new MitosisFSM('MITOSIS');
    fsm.reset('INTERPHASE_G2');

    assert.equal(fsm.getCurrentSnapshot().phase, 'INTERPHASE_G2');

    // Jump forward
    fsm.jumpToNextPhase();
    assert.equal(fsm.getCurrentSnapshot().phase, 'PROPHASE');

    fsm.jumpToNextPhase();
    assert.equal(fsm.getCurrentSnapshot().phase, 'PROMETAPHASE');

    fsm.jumpToNextPhase();
    assert.equal(fsm.getCurrentSnapshot().phase, 'METAPHASE');

    // Jump backward
    fsm.jumpToPreviousPhase();
    assert.equal(fsm.getCurrentSnapshot().phase, 'PROMETAPHASE');

    fsm.jumpToPreviousPhase();
    assert.equal(fsm.getCurrentSnapshot().phase, 'PROPHASE');

    fsm.destroy();
  });

  await t.test('3. Complete Biological Delta Coverage Across All 4 Processes', () => {
    const processes: BiologicalProcess[] = ['MITOSIS', 'MEIOSIS', 'OOGENESIS', 'SPERMATOGENESIS'];
    let verifiedCount = 0;

    const fsm = new MitosisFSM();

    for (const proc of processes) {
      const phases = fsm.getProcessPhases(proc);
      assert.ok(phases.length >= 9, `${proc} must have at least 9 canonical phases`);

      for (const ph of phases) {
        const delta = getPhaseDelta(proc, ph);
        assert.ok(delta, `Delta must exist for ${proc} - ${ph}`);
        assert.ok(delta.title && delta.title.length > 0, `Title must not be empty for ${ph}`);
        assert.ok(delta.before && delta.before.length > 5, `Before clause must be descriptive for ${ph}`);
        assert.ok(delta.now && delta.now.length > 5, `Now clause must be descriptive for ${ph}`);
        assert.ok(delta.next && delta.next.length > 5, `Next clause must be descriptive for ${ph}`);
        assert.ok(delta.keyChange && delta.keyChange.length > 5, `Key change must be descriptive for ${ph}`);
        verifiedCount++;
      }
    }

    assert.equal(verifiedCount, 9 + 16 + 11 + 11, 'Total verified phase deltas must equal exactly 47 canonical stages');
    fsm.destroy();
  });

  await t.test('4. Interaction Hierarchy Decoupling: State vs Playback vs Inspection', () => {
    const fsm = new MitosisFSM('MEIOSIS');
    fsm.reset('PACHYTENE');

    const snap1 = fsm.getCurrentSnapshot();
    assert.equal(snap1.phase, 'PACHYTENE');
    assert.equal(snap1.bivalents?.length, 23, 'Must have 23 bivalents in pachytene');

    // Step simulation
    fsm.step();
    fsm.step();
    const snap2 = fsm.getCurrentSnapshot();
    assert.equal(snap2.tick, 2, 'Tick should advance');
    assert.equal(snap2.phase, 'PACHYTENE', 'Phase remains pachytene during step');
    assert.equal(snap2.bivalents?.length, 23, 'Bivalent count must remain stable');

    // Change speed
    fsm.setSpeed(2.0);
    assert.equal(fsm.getTimeManager().getTimeScale(), 2.0, 'Speed should update independently');
    assert.equal(fsm.getCurrentSnapshot().tick, 2, 'Speed change must not reset tick count');

    fsm.destroy();
  });

  await t.test('5. Event Feed Generation and Time Synchronization', () => {
    const fsm = new MitosisFSM('MITOSIS');
    fsm.reset('INTERPHASE_G2');

    // Jump across phases to trigger transition events
    fsm.jumpToPhase('PROPHASE');
    fsm.jumpToPhase('PROMETAPHASE');
    fsm.jumpToPhase('METAPHASE');

    const snap = fsm.getCurrentSnapshot();
    assert.ok(snap.recentEvents.length >= 3, 'Must record recent transition events');
    const latest = snap.recentEvents[0];
    assert.equal(latest.phase, 'METAPHASE');
    assert.ok(latest.name.includes('METAPHASE'), 'Event name must reflect current transition');

    fsm.destroy();
  });

});
