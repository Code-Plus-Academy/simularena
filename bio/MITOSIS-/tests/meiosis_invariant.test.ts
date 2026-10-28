/**
 * CANONICAL MEIOSIS INVARIANT TEST SUITE
 * 
 * Verifies biological ground-truth rules:
 * 1. Decoupled 4-metric progression across all 15 meiotic stages
 * 2. 23 Bivalents / Tetrads structure: 2 Homologs, 4 Chromatids
 * 3. Prophase I Synaptonemal Complex progressive zippering and desynapsis
 * 4. Two-step cohesin cleavage: Arm REC8 cleavage in MI vs Centromeric REC8 cleavage in MII (Sgo1-PP2A protection)
 * 5. Strict Interkinesis Invariant: No S-phase, no DNA replication
 * 6. Deterministic crossover resolution and recombinant gamete products
 * 7. Scrubbing and replay determinism
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { BiologicalStateEngine } from '../core/BiologicalStateEngine.ts';
import { MitosisFSM } from '../core/MitosisFSM.ts';
import type { MeiosisPhase } from '../core/types.ts';

test('CANONICAL MEIOSIS METRICS: Decoupled Tracking Across All 15 Meiotic Stages', () => {
  const engine = new BiologicalStateEngine('MEIOSIS', 'PREMEIOTIC_G1');

  const EXPECTED_METRICS: Record<MeiosisPhase, { ploidy: string; chr: number; chrt: number; dna: string }> = {
    PREMEIOTIC_G1: { ploidy: '2n', chr: 46, chrt: 46, dna: '2C' },
    PREMEIOTIC_S: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    LEPTOTENE: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    ZYGOTENE: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    PACHYTENE: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    DIPLOTENE: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    DIAKINESIS: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    METAPHASE_I: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    ANAPHASE_I: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    TELOPHASE_I_CYTOKINESIS_I: { ploidy: 'n', chr: 23, chrt: 46, dna: '2C' },
    INTERKINESIS: { ploidy: 'n', chr: 23, chrt: 46, dna: '2C' },
    PROPHASE_II: { ploidy: 'n', chr: 23, chrt: 46, dna: '2C' },
    METAPHASE_II: { ploidy: 'n', chr: 23, chrt: 46, dna: '2C' },
    ANAPHASE_II: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' },
    TELOPHASE_II_CYTOKINESIS_II: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' },
    FOUR_HAPLOID_PRODUCTS: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' }
  };

  for (const [phase, expected] of Object.entries(EXPECTED_METRICS)) {
    engine.initializeGenomeForPhase(phase as MeiosisPhase);
    const snap = engine.getSnapshot();
    assert.strictEqual(
      snap.metrics.ploidy,
      expected.ploidy,
      `Ploidy mismatch in ${phase}: expected ${expected.ploidy}, got ${snap.metrics.ploidy}`
    );
    assert.strictEqual(
      snap.metrics.chromosomeCount,
      expected.chr,
      `Chromosome count mismatch in ${phase}: expected ${expected.chr}, got ${snap.metrics.chromosomeCount}`
    );
    assert.strictEqual(
      snap.metrics.chromatidCount,
      expected.chrt,
      `Chromatid count mismatch in ${phase}: expected ${expected.chrt}, got ${snap.metrics.chromatidCount}`
    );
    assert.strictEqual(
      snap.metrics.dnaContent,
      expected.dna,
      `DNA content mismatch in ${phase}: expected ${expected.dna}, got ${snap.metrics.dnaContent}`
    );
  }
});

test('HOMOLOG VS SISTER RELATIONSHIPS & 23 BIVALENTS IN PROPHASE I', () => {
  const engine = new BiologicalStateEngine('MEIOSIS', 'PACHYTENE');
  const bivalents = engine.getBivalents();

  // Invariant 1: Exactly 23 Bivalents (Tetrads)
  assert.strictEqual(bivalents.length, 23, `Must have exactly 23 bivalents in Pachytene, found ${bivalents.length}`);

  for (const bivalent of bivalents) {
    // Invariant 2: Each bivalent contains 2 homologous chromosomes
    assert.ok(bivalent.maternalChromosome, `Bivalent ${bivalent.id} missing maternal homolog`);
    assert.ok(bivalent.paternalChromosome, `Bivalent ${bivalent.id} missing paternal homolog`);
    assert.strictEqual(bivalent.maternalChromosome.maternalPaternal, 'MATERNAL');
    assert.strictEqual(bivalent.paternalChromosome.maternalPaternal, 'PATERNAL');
    assert.strictEqual(bivalent.maternalChromosome.pairIndex, bivalent.pairIndex);
    assert.strictEqual(bivalent.paternalChromosome.pairIndex, bivalent.pairIndex);

    // Invariant 3: Each homolog contains 2 sister chromatids (total 4 chromatids per bivalent)
    assert.strictEqual(bivalent.maternalChromosome.chromatids.length, 2);
    assert.strictEqual(bivalent.paternalChromosome.chromatids.length, 2);

    // Invariant 4: Pachytene Synaptonemal Complex is FULLY_ASSEMBLED
    assert.strictEqual(bivalent.synaptonemalComplex.state, 'FULLY_ASSEMBLED');
    assert.strictEqual(bivalent.synaptonemalComplex.zipperingProgress, 1.0);
    assert.strictEqual(bivalent.synaptonemalComplex.centralElementIntegrity, 1.0);

    // Invariant 5: Crossovers resolved in Pachytene
    assert.ok(bivalent.crossovers.length >= 1, `Bivalent ${bivalent.id} must have at least 1 crossover`);
    for (const co of bivalent.crossovers) {
      assert.strictEqual(co.exchangeState, 'RESOLVED_CROSSOVER');
    }
  }

  // Verify Diplotene Desynapsis & Chiasmata Retention
  engine.initializeGenomeForPhase('DIPLOTENE');
  const diploteneBivalents = engine.getBivalents();
  for (const b of diploteneBivalents) {
    assert.strictEqual(b.synaptonemalComplex.state, 'DISASSEMBLING');
    assert.ok(b.synaptonemalComplex.zipperingProgress <= 0.2);
    for (const co of b.crossovers) {
      assert.strictEqual(co.chiasmaVisible, true, 'Chiasmata must remain visible after SC disassembly');
    }
  }
});

test('TWO-STEP COHESIN CLEAVAGE: Arm REC8 in MI vs Centromeric REC8 in MII (Shugoshin Sgo1-PP2A)', () => {
  const engine = new BiologicalStateEngine('MEIOSIS', 'METAPHASE_I');

  // Trigger Meiosis I Anaphase
  engine.triggerMeiosis1Anaphase();
  const snapMI = engine.getSnapshot();

  // Invariant 1: Arm cohesin is cleaved in Anaphase I
  assert.strictEqual(snapMI.cohesinState, 'ARMS_CLEAVED');

  // Invariant 2: Centromeric cohesin remains protected by Sgo1-PP2A
  for (const b of engine.getBivalents()) {
    assert.strictEqual(
      b.maternalChromosome.centromere.sgo1Protected,
      true,
      'Maternal centromere REC8 must be protected by Sgo1-PP2A during Anaphase I'
    );
    assert.strictEqual(
      b.paternalChromosome.centromere.sgo1Protected,
      true,
      'Paternal centromere REC8 must be protected by Sgo1-PP2A during Anaphase I'
    );
    assert.strictEqual(
      b.maternalChromosome.centromere.cohesinRingsIntact,
      true,
      'Maternal centromeric cohesin rings must remain intact during Anaphase I'
    );
    assert.strictEqual(
      b.paternalChromosome.centromere.cohesinRingsIntact,
      true,
      'Paternal centromeric cohesin rings must remain intact during Anaphase I'
    );
  }

  // Invariant 3: Metaphase II -> Anaphase II triggers centromeric cohesin cleavage
  engine.initializeGenomeForPhase('METAPHASE_II');
  engine.triggerMeiosis2Anaphase();
  const snapMII = engine.getSnapshot();

  assert.strictEqual(snapMII.cohesinState, 'CLEAVED_BY_SEPARASE');
  for (const chr of snapMII.chromosomes) {
    assert.strictEqual(chr.centromere.cohesinRingsIntact, false, 'Centromeric cohesin must be cleaved in Anaphase II');
    assert.strictEqual(chr.cohesinBound, false);
  }
});

test('STRICT INTERKINESIS INVARIANT: DNA Replication Lock', () => {
  const engine = new BiologicalStateEngine('MEIOSIS', 'INTERKINESIS');
  const snap = engine.getSnapshot();

  // Invariant: Interkinesis maintains haploid 2C genome without duplication
  assert.strictEqual(snap.metrics.dnaContent, '2C');
  assert.strictEqual(snap.metrics.chromosomeCount, 23);
  assert.strictEqual(snap.metrics.chromatidCount, 46);

  // Invariant: Attempting to enter S-phase during Interkinesis must throw an error
  assert.throws(
    () => {
      engine.transitionToPhase('PREMEIOTIC_S');
    },
    /BIOLOGICAL INVARIANT VIOLATION: Interkinesis has no DNA replication/
  );
});

test('DETERMINISTIC CROSSOVER RESOLUTION & RANDOM SEED CONSISTENCY', () => {
  const engine1 = new BiologicalStateEngine('MEIOSIS', 'PACHYTENE', 9999);
  const engine2 = new BiologicalStateEngine('MEIOSIS', 'PACHYTENE', 9999);

  const biv1 = engine1.getBivalents();
  const biv2 = engine2.getBivalents();

  assert.strictEqual(biv1.length, biv2.length);
  for (let i = 0; i < biv1.length; i++) {
    assert.strictEqual(biv1[i].crossovers.length, biv2[i].crossovers.length);
    for (let c = 0; c < biv1[i].crossovers.length; c++) {
      assert.strictEqual(biv1[i].crossovers[c].genomicPosition, biv2[i].crossovers[c].genomicPosition);
      assert.strictEqual(biv1[i].crossovers[c].maternalChromatidId, biv2[i].crossovers[c].maternalChromatidId);
    }
  }

  // Verify recombinant chromatid flags
  const bivalent1 = biv1[0];
  const recombinantMat = bivalent1.maternalChromosome.chromatids.find(c => c.isRecombinant);
  const nonRecombinantMat = bivalent1.maternalChromosome.chromatids.find(c => !c.isRecombinant);

  assert.ok(recombinantMat, 'Must have at least one recombinant non-sister chromatid');
  assert.ok(nonRecombinantMat, 'Must have at least one parental non-crossover sister chromatid');
  assert.strictEqual(recombinantMat.recombinantColorHex, '#2563EB', 'Recombinant tip must swap to homolog color');
});

test('DETERMINISTIC SCRUBBING & REPLAY IN MEIOSIS', () => {
  const fsm = new MitosisFSM('MEIOSIS');
  fsm.reset('ZYGOTENE');

  // Step forward 30 ticks
  for (let i = 0; i < 30; i++) {
    fsm.step();
  }
  const snapAtTick30 = fsm.getCurrentSnapshot();
  const tick30 = snapAtTick30.tick;

  // Step forward another 20 ticks
  for (let i = 0; i < 20; i++) {
    fsm.step();
  }

  // Seek back to tick 30
  const seekSuccess = fsm.seekTick(tick30);
  assert.strictEqual(seekSuccess, true, 'Seek to keyframe tick 30 must succeed');

  const restoredSnap = fsm.getCurrentSnapshot();
  assert.strictEqual(restoredSnap.tick, tick30);
  assert.strictEqual(restoredSnap.phase, snapAtTick30.phase);
  assert.strictEqual(restoredSnap.metrics.dnaContent, snapAtTick30.metrics.dnaContent);

  fsm.destroy();
});
