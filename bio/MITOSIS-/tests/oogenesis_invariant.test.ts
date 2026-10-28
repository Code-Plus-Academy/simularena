/**
 * CANONICAL HUMAN OOGENESIS INVARIANT TEST SUITE
 * 
 * Verifies biological ground-truth rules:
 * 1. Decoupled 4-metric progression across all 11 oogenesis stages
 * 2. Dictyate Arrest (GV stage): diffuse chromatin, acentrosomal spindle precursor, 12-50 yr time skips
 * 3. LH surge resumption cascade: LHCGR -> EGF -> NPR2 -> cGMP drop -> PDE3A -> cAMP drop -> CDK1/MPF -> GVBD
 * 4. Acentrosomal spindle assembly & Formin-2/Spire cortical spindle migration
 * 5. Asymmetric cytokinesis I & First Polar Body (PB1) extrusion
 * 6. Metaphase II arrest via CSF / Emi2 / APC/C inhibition
 * 7. Fertilization activation: PLC-zeta, cytosolic Ca2+ oscillations, Emi2 degradation, PB2 extrusion
 * 8. Pronuclear 2PN stage: distinct female & male pronuclei prior to syngamy
 * 9. Controlled Failure Scenarios: DICTYATE_ARREST_DISRUPTION, PLCZ_DEFICIENCY_FERTILIZATION_FAILURE
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { BiologicalStateEngine } from '../core/BiologicalStateEngine.ts';
import type { OogenesisPhase } from '../core/types.ts';

test('CANONICAL OOGENESIS METRICS: Decoupled Tracking Across All 11 Stages', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'OOGONIA_EXPANSION');

  const EXPECTED_METRICS: Record<OogenesisPhase, { ploidy: string; chr: number; chrt: number; dna: string }> = {
    OOGONIA_EXPANSION: { ploidy: '2n', chr: 46, chrt: 46, dna: '2C' },
    DICTYATE_ARREST: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    FOLLICULAR_RECRUITMENT: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    LH_SURGE_RESUMPTION: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    GERMINAL_VESICLE_BREAKDOWN: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    METAPHASE_I_ACENTROSOMAL: { ploidy: '2n', chr: 46, chrt: 92, dna: '4C' },
    FIRST_POLAR_BODY_EXTRUSION: { ploidy: 'n', chr: 23, chrt: 46, dna: '2C' },
    METAPHASE_II_ARREST: { ploidy: 'n', chr: 23, chrt: 46, dna: '2C' },
    FERTILIZATION_ACTIVATION: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' },
    SECOND_POLAR_BODY_EXTRUSION: { ploidy: 'n', chr: 23, chrt: 23, dna: '1C' },
    PRONUCLEAR_STAGE_2PN: { ploidy: '2n', chr: 46, chrt: 46, dna: '2C' }
  };

  for (const [phase, expected] of Object.entries(EXPECTED_METRICS)) {
    engine.initializeGenomeForPhase(phase as OogenesisPhase);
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

test('DICTYATE ARREST: Germinal Vesicle, Acentrosomal State, and Multi-Decade Time Skips', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'DICTYATE_ARREST');
  const snap = engine.getSnapshot();

  // Invariant 1: Intact Germinal Vesicle
  assert.strictEqual(snap.nuclearEnvelopeIntegrity, 1.0, 'Germinal vesicle envelope must be fully intact');

  // Invariant 2: Low chromosome condensation (diffuse lampbrush-like transcriptionally active chromatin)
  assert.ok(snap.chromatinCondensation < 0.25, `Condensation should be diffuse (<0.25), got ${snap.chromatinCondensation}`);

  // Invariant 3: Acentrosomal state (prenatal centriole degradation in mammalian oocytes)
  assert.strictEqual(snap.centrosomes[0].isAcentrosomalCluster, true, 'Oocyte spindle must form via acentrosomal MTOC clusters');

  // Invariant 4: Follicle status
  const follicle = engine.getFollicleState();
  assert.ok(follicle, 'Follicle state must exist in oogenesis');
  assert.strictEqual(follicle?.stage, 'PRIMORDIAL');
  assert.strictEqual(follicle?.granulosaLayers, 1);

  // Invariant 5: Multi-decade time skip stability (e.g. 12 -> 40 years)
  engine.setDevelopmentalAge(40);
  assert.strictEqual(engine.getDevelopmentalAgeYears(), 40);
  const snapAge40 = engine.getSnapshot();
  assert.strictEqual(snapAge40.metrics.ploidy, '2n');
  assert.strictEqual(snapAge40.metrics.chromosomeCount, 46);
  assert.strictEqual(snapAge40.metrics.chromatidCount, 92);
  assert.strictEqual(snapAge40.nuclearEnvelopeIntegrity, 1.0);
});

test('LH SURGE RESUMPTION CASCADE & GVBD', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'LH_SURGE_RESUMPTION');
  
  // Initial pre-surge state
  let cascade = engine.getLhSurgeCascade();
  assert.ok(cascade, 'LH surge cascade must be tracked');
  assert.strictEqual(cascade?.lhSurgePresent, false);

  // Trigger LH Surge
  engine.triggerLhSurge('NATURAL');
  cascade = engine.getLhSurgeCascade();
  assert.strictEqual(cascade?.lhSurgePresent, true);

  // Step simulation through cascade
  for (let i = 0; i < 60; i++) {
    engine.update(0.1, 60, i);
  }

  cascade = engine.getLhSurgeCascade();
  assert.ok(cascade!.cgmpConcentration < 0.5, 'cGMP must drop upon LH surge');
  assert.ok(cascade!.campConcentration < 0.5, 'cAMP must drop upon PDE3A activation');
  assert.ok(cascade!.mpfActive, 'CDK1/MPF must activate following cAMP drop');
  assert.ok(cascade!.gvbdOccurred, 'GVBD must occur following CDK1 activation');

  // Transition to GERMINAL_VESICLE_BREAKDOWN phase
  engine.initializeGenomeForPhase('GERMINAL_VESICLE_BREAKDOWN');
  const snapGVBD = engine.getSnapshot();
  assert.strictEqual(snapGVBD.nuclearEnvelopeIntegrity, 0.0, 'Nuclear envelope must break down at GVBD');
  assert.ok(snapGVBD.chromatinCondensation > 0.6, 'Chromosomes must condense upon CDK1 activation');
});

test('ACENTROSOMAL SPINDLE & FORMIN-2/SPIRE CORTICAL MIGRATION', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'METAPHASE_I_ACENTROSOMAL');
  const snap = engine.getSnapshot();

  // Spindle must be acentrosomal
  assert.strictEqual(snap.centrosomes[0].isAcentrosomalCluster, true);

  // Spindle must be cortically positioned near the cell cortex
  const offset = engine.getOocyteSpindleCorticalOffset();
  assert.ok(offset, 'Cortical offset must be defined in oocyte meiosis');
  assert.ok(offset!.y > 5.0, `Spindle must be cortically displaced (>5.0 um), got ${offset!.y}`);
});

test('ASYMMETRIC CYTOKINESIS & FIRST POLAR BODY (PB1) EXTRUSION', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'FIRST_POLAR_BODY_EXTRUSION');
  const snap = engine.getSnapshot();

  // Cytokinesis furrow must be asymmetric
  assert.strictEqual(snap.contractileRing.isAsymmetric, true, 'Oocyte cytokinesis must be highly asymmetric');

  // Polar Bodies check
  const pbs = engine.getPolarBodies();
  assert.ok(pbs && pbs.length >= 1, 'Must have extruded first polar body (PB1)');
  const pb1 = pbs![0];
  assert.strictEqual(pb1.id, 'polar_body_1');
  assert.strictEqual(pb1.chromosomeCount, 23);
  assert.strictEqual(pb1.chromatidCount, 46);
  assert.strictEqual(pb1.dnaContent, '2C');

  // Remaining secondary oocyte metrics
  assert.strictEqual(snap.metrics.ploidy, 'n');
  assert.strictEqual(snap.metrics.chromosomeCount, 23);
  assert.strictEqual(snap.metrics.chromatidCount, 46);
  assert.strictEqual(snap.metrics.dnaContent, '2C');
});

test('METAPHASE II ARREST: CSF / Emi2 / APC/C Inhibition', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'METAPHASE_II_ARREST');
  const snap = engine.getSnapshot();

  assert.strictEqual(snap.phase, 'METAPHASE_II_ARREST');
  assert.strictEqual(snap.metrics.ploidy, 'n');
  assert.strictEqual(snap.metrics.chromosomeCount, 23);
  assert.strictEqual(snap.metrics.chromatidCount, 46);

  // Centromeric cohesin must be protected; APC/C inhibited by CSF / Emi2
  assert.strictEqual(snap.spindleAssemblyCheckpoint.apcActivated, false, 'CSF/Emi2 must inhibit APC/C activation');
  
  // Advance simulation time: arrest must hold
  for (let i = 0; i < 30; i++) {
    engine.update(0.1, 10, i);
  }
  assert.strictEqual(engine.getCurrentPhase(), 'METAPHASE_II_ARREST', 'Oocyte must remain arrested in MII');
});

test('FERTILIZATION ACTIVATION & SECOND POLAR BODY (PB2) EXTRUSION', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'METAPHASE_II_ARREST');

  // Trigger Fertilization
  engine.triggerFertilization();
  const caOsc = engine.getCalciumOscillation();
  assert.ok(caOsc, 'Calcium oscillation state must exist');
  assert.strictEqual(caOsc!.active, true);
  assert.ok(caOsc!.oscillationCount >= 1, 'At least 1 Ca2+ spike triggered');

  // Transition to PB2 extrusion
  engine.initializeGenomeForPhase('SECOND_POLAR_BODY_EXTRUSION');
  const pbs = engine.getPolarBodies();
  assert.strictEqual(pbs?.length, 2, 'Must have extruded both PB1 and PB2');

  const pb2 = pbs?.find(p => p.id === 'polar_body_2');
  assert.ok(pb2, 'PB2 must be present');
  assert.strictEqual(pb2?.chromosomeCount, 23);
  assert.strictEqual(pb2?.chromatidCount, 23);
  assert.strictEqual(pb2?.dnaContent, '1C');

  const snapPB2 = engine.getSnapshot();
  assert.strictEqual(snapPB2.metrics.ploidy, 'n');
  assert.strictEqual(snapPB2.metrics.chromosomeCount, 23);
  assert.strictEqual(snapPB2.metrics.chromatidCount, 23);
  assert.strictEqual(snapPB2.metrics.dnaContent, '1C');
});

test('PRONUCLEAR 2PN STAGE: Distinct Female and Male Pronuclei Prior to Syngamy', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'PRONUCLEAR_STAGE_2PN');
  const pronuclei = engine.getPronuclei();

  assert.ok(pronuclei, 'Pronuclear state must exist at PRONUCLEAR_STAGE_2PN');
  assert.strictEqual(pronuclei?.syngamyComplete, false, 'Syngamy must NOT be complete at 2PN stage');

  // Maternal pronucleus
  assert.ok(pronuclei?.femalePronucleus);
  assert.strictEqual(pronuclei?.femalePronucleus.chromosomeCount, 23);

  // Paternal pronucleus
  assert.ok(pronuclei?.malePronucleus);
  assert.strictEqual(pronuclei?.malePronucleus.chromosomeCount, 23);
  assert.strictEqual(pronuclei?.malePronucleus.protaminesReplacedWithHistones, true);

  // Combined diploid zygote metric
  const snap2PN = engine.getSnapshot();
  assert.strictEqual(snap2PN.metrics.ploidy, '2n');
  assert.strictEqual(snap2PN.metrics.chromosomeCount, 46);
  assert.strictEqual(snap2PN.metrics.chromatidCount, 46);
  assert.strictEqual(snap2PN.metrics.dnaContent, '2C');
});

test('OOGENESIS CONTROLLED FAILURE SCENARIOS', () => {
  // Scenario 1: DICTYATE_ARREST_DISRUPTION
  const engine1 = new BiologicalStateEngine('OOGENESIS', 'DICTYATE_ARREST');
  engine1.setFailureScenario('DICTYATE_ARREST_DISRUPTION');
  const snap1 = engine1.getSnapshot();
  assert.strictEqual(snap1.activeScenario, 'DICTYATE_ARREST_DISRUPTION');
  assert.strictEqual(snap1.cohesinState, 'ARMS_CLEAVED');

  // Scenario 2: PLCZ_DEFICIENCY_FERTILIZATION_FAILURE
  const engine2 = new BiologicalStateEngine('OOGENESIS', 'METAPHASE_II_ARREST');
  engine2.setFailureScenario('PLCZ_DEFICIENCY_FERTILIZATION_FAILURE');
  engine2.triggerFertilization();
  const caOsc2 = engine2.getCalciumOscillation();
  assert.strictEqual(caOsc2?.active, false, 'Ca2+ oscillations must fail without functional PLC-zeta');
});
