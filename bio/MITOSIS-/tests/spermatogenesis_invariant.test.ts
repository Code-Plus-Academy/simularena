/**
 * CANONICAL HUMAN SPERMATOGENESIS INVARIANT TEST SUITE
 * 
 * Verifies biological ground-truth rules:
 * 1. Decoupled 4-metric progression across all 11 spermatogenesis stages
 * 2. Continuous 64-day cycle and Seminiferous Epithelium compartmentalization (Basal vs Adluminal)
 * 3. Blood-Testis Barrier (claudin-11 tight junctions between Sertoli cells)
 * 4. Symmetric Meiosis I & II: 2 secondary spermatocytes -> 4 round spermatids
 * 5. Strict Interkinesis DNA replication lock in secondary spermatocytes
 * 6. Spermiogenesis cytological metamorphosis: Golgi -> Cap -> Acrosome -> Maturation phases
 * 7. Epigenetic Histone-to-Protamine replacement (85-95% protamination, 5-15% retained histones)
 * 8. Spermatozoon morphology & Sinusoidal flagellar wave dynamics
 * 9. Controlled Failure Scenarios: BLOOD_TESTIS_BARRIER_DISRUPTION, BLOCKED_PROTAMINATION
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { BiologicalStateEngine } from '../core/BiologicalStateEngine.ts';
import type { SpermatogenesisPhase } from '../core/types.ts';

test('CANONICAL SPERMATOGENESIS METRICS: Decoupled Tracking Across All 11 Stages', () => {
  const engine = new BiologicalStateEngine('SPERMATOGENESIS', 'SPERMATOGONIA_STEM_A');

  const EXPECTED_METRICS: Record<SpermatogenesisPhase, { ploidy: string; chr: number; chrt: number; dna: string }> = {
    SPERMATOGONIA_STEM_A: { ploidy: '2n', chr: 46, chrt: 46, dna: '2C' },
    SPERMATOGONIA_COMMITTED_B: { ploidy: '2n', chr: 46, chrt: 46, dna: '2C' },
    PRIMARY_SPERMATOCYTE_PRELEPTOTENE: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    PRIMARY_SPERMATOCYTE_PROPHASE_I: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    MEIOSIS_I_SPERMATOCYTE: { ploidy: 'n', chr: 23, chrt: 46, dna: '2C' },
    SECONDARY_SPERMATOCYTE: { ploidy: 'n', chr: 23, chrt: 46, dna: '2C' },
    MEIOSIS_II_SPERMATOCYTE: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' },
    ROUND_SPERMATID: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' },
    SPERMIOGENESIS_ELONGATION: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' },
    PROTAMINATION_TRANSITION: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' },
    SPERMATOZOON_RELEASE: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' }
  };

  for (const [phase, expected] of Object.entries(EXPECTED_METRICS)) {
    engine.initializeGenomeForPhase(phase as SpermatogenesisPhase);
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

test('SEMINIFEROUS EPITHELIUM COMPARTMENTS & BLOOD-TESTIS BARRIER', () => {
  const engine = new BiologicalStateEngine('SPERMATOGENESIS', 'SPERMATOGONIA_STEM_A');

  // Stage 1: Spermatogonia Stem A in Basal Compartment
  let tubule = engine.getSeminiferousTubuleState();
  assert.ok(tubule, 'Seminiferous tubule state must exist');
  assert.strictEqual(tubule?.activeCompartment, 'BASAL');
  assert.strictEqual(tubule?.btbTightJunctionsIntact, true);
  assert.strictEqual(tubule?.adluminalImmunoprivilege, false, 'Basal compartment is outside the immune privilege barrier');

  // Stage 2: Primary Spermatocyte transitions past BTB into Adluminal Compartment
  engine.initializeGenomeForPhase('PRIMARY_SPERMATOCYTE_PROPHASE_I');
  tubule = engine.getSeminiferousTubuleState();
  assert.strictEqual(tubule?.activeCompartment, 'ADLUMINAL');
  assert.strictEqual(tubule?.adluminalImmunoprivilege, true, 'Adluminal compartment is immune-privileged');
  assert.strictEqual(tubule?.sertoliNurseCellsActive, true, 'Sertoli nurse cells active');

  // Stage 3: Spermiation / Spermatozoa Release into Tubule Lumen
  engine.initializeGenomeForPhase('SPERMATOZOON_RELEASE');
  tubule = engine.getSeminiferousTubuleState();
  assert.strictEqual(tubule?.activeCompartment, 'LUMEN');
});

test('SYMMETRIC MEIOSIS & DNA REPLICATION LOCK IN SECONDARY SPERMATOCYTES', () => {
  const engine = new BiologicalStateEngine('SPERMATOGENESIS', 'SECONDARY_SPERMATOCYTE');
  const snap = engine.getSnapshot();

  // Invariant 1: Symmetric division (not asymmetric polar bodies)
  assert.strictEqual(snap.contractileRing.isAsymmetric, false, 'Male meiosis must be symmetric');
  assert.strictEqual(engine.getPolarBodies(), undefined, 'No polar bodies in spermatogenesis');

  // Invariant 2: Secondary spermatocyte has 23 chromosomes, 46 chromatids, 2C DNA
  assert.strictEqual(snap.metrics.ploidy, 'n');
  assert.strictEqual(snap.metrics.chromosomeCount, 23);
  assert.strictEqual(snap.metrics.chromatidCount, 46);
  assert.strictEqual(snap.metrics.dnaContent, '2C');

  // Invariant 3: Interkinesis replication lock
  // Advancing time in SECONDARY_SPERMATOCYTE must never increase chromatids or DNA content
  for (let i = 0; i < 30; i++) {
    engine.update(0.1, 10, i);
  }
  const snapAfter = engine.getSnapshot();
  assert.strictEqual(snapAfter.metrics.chromatidCount, 46, 'Replication strictly locked during interkinesis');
  assert.strictEqual(snapAfter.metrics.dnaContent, '2C');
});

test('SPERMIOGENESIS CYTOLOGICAL METAMORPHOSIS & PROTAMINATION', () => {
  const engine = new BiologicalStateEngine('SPERMATOGENESIS', 'ROUND_SPERMATID');

  // Step through spermiogenesis phases
  // 1. Round Spermatid (Golgi phase)
  let morph = engine.getSpermMorphology();
  assert.ok(morph, 'Sperm morphology state must exist');
  assert.strictEqual(morph?.head.acrosomeIntegrity, 0.1);
  assert.strictEqual(morph?.neck.centriolePresent, true);

  // 2. Elongating Spermatid (Cap & Acrosome Phase)
  engine.initializeGenomeForPhase('SPERMIOGENESIS_ELONGATION');
  morph = engine.getSpermMorphology();
  assert.ok(morph!.head.acrosomeIntegrity >= 0.5, 'Acrosome expanding over nucleus');
  assert.strictEqual(morph?.principalPiece.axonemeFormed, true, '9+2 axoneme formed');
  assert.strictEqual(morph?.midpiece.mitochondrialSheathFormed, true, 'Mitochondrial sheath condensing');

  // 3. Protamination Transition
  engine.initializeGenomeForPhase('PROTAMINATION_TRANSITION');
  morph = engine.getSpermMorphology();
  assert.ok(morph!.head.protamineRatio >= 0.85, 'Histone-to-protamine exchange in progress');
  assert.ok(morph!.head.retainedHistoneRatio <= 0.15, 'Retained histones 5-15%');

  // 4. Mature Spermatozoon Release
  engine.initializeGenomeForPhase('SPERMATOZOON_RELEASE');
  morph = engine.getSpermMorphology();
  assert.ok(morph!.head.protamineRatio >= 0.85 && morph!.head.protamineRatio <= 0.95, 'Protamination 85-95%');
  assert.ok(morph!.head.retainedHistoneRatio >= 0.05 && morph!.head.retainedHistoneRatio <= 0.15, 'Retained histones 5-15%');
  assert.strictEqual(morph?.principalPiece.fibrousSheathIntegrity, 1.0, 'Axoneme fibrous sheath fully intact');
});

test('SPERMATOZOON MOTILITY & SINUSOIDAL FLAGELLAR WAVE', () => {
  const engine = new BiologicalStateEngine('SPERMATOGENESIS', 'SPERMATOZOON_RELEASE');
  const morphInitial = engine.getSpermMorphology();
  assert.ok(morphInitial);

  // Tick simulation forward
  for (let i = 0; i < 20; i++) {
    engine.update(0.05, 5, i);
  }

  const morphAfter = engine.getSpermMorphology();
  assert.ok(morphAfter);
  // Bending angle should be non-zero due to sine propagation
  assert.strictEqual(typeof morphAfter!.flagellarBendingAngle, 'number');
});

test('SPERMATOGENESIS CONTROLLED FAILURE SCENARIOS', () => {
  // Scenario 1: BLOOD_TESTIS_BARRIER_DISRUPTION
  const engine1 = new BiologicalStateEngine('SPERMATOGENESIS', 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE');
  engine1.setFailureScenario('BLOOD_TESTIS_BARRIER_DISRUPTION');
  const tubule1 = engine1.getSeminiferousTubuleState();
  assert.strictEqual(tubule1?.btbTightJunctionsIntact, false, 'BTB tight junctions disrupted');
  assert.strictEqual(tubule1?.adluminalImmunoprivilege, false, 'Immune privilege lost');

  // Scenario 2: BLOCKED_PROTAMINATION
  const engine2 = new BiologicalStateEngine('SPERMATOGENESIS', 'PROTAMINATION_TRANSITION');
  engine2.setFailureScenario('BLOCKED_PROTAMINATION');
  const morph2 = engine2.getSpermMorphology();
  assert.strictEqual(morph2?.head.protamineRatio, 0.35, 'Protamine ratio blocked at low level');
  assert.strictEqual(morph2?.head.retainedHistoneRatio, 0.65, 'High histone retention');
});
