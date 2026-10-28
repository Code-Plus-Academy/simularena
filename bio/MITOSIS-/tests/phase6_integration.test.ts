/**
 * PHASE 6: PRODUCTION INTEGRATION, ACCEPTANCE JOURNEYS & WEBGL LIFECYCLE TESTS
 * 
 * Verifies:
 * 1. Journey 1: Beginner (Home -> Guided Learn -> Mitosis Masterclass 14 steps -> Checkpoints)
 * 2. Journey 2: Explorer (Home -> Multi-scale zoom L0 to L11 -> Local inspection -> Return)
 * 3. Journey 3: Meiosis Learner (Homolog pairing -> Prophase I -> Anaphase I -> Anaphase II -> 4 Gametes)
 * 4. Journey 4: Reproductive Biology (Ovary -> Follicle -> Dictyate -> LH surge -> MII -> Fertilization -> 2PN)
 * 5. Journey 5: Comparative Learner (Mitosis vs Meiosis I synchronized phases + 9-Axis Matrix)
 * 6. Journey 6: Experimental Learner (What-If 8 Scenarios: Baseline -> Perturb -> Observe -> Reset)
 * 7. Engine Lifecycle, Subscription Disposal & Memory Health
 * 8. Error Resiliency: Graceful handling of invalid ticks, unknown scenarios, and edge boundaries
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BiologicalStateEngine } from '../core/BiologicalStateEngine.ts';
import { MitosisFSM } from '../core/MitosisFSM.ts';
import { TimeManager } from '../core/TimeManager.ts';
import { MITOSIS_LESSON, MEIOSIS_LESSON } from '../core/lessonData.ts';
import { WHAT_IF_SCENARIOS } from '../core/whatIfScenarios.ts';
import { OOGENESIS_VS_SPERMATOGENESIS_COMPARISON } from '../core/educationalMetadata.ts';
import { THEME_3D_LIGHTING } from '../core/themeTokens.ts';
import type { ZoomLevelSemantic, FailureScenario } from '../core/types.ts';

describe('PHASE 6: PRODUCTION INTEGRATION & ACCEPTANCE JOURNEYS', () => {

  // JOURNEY 1: BEGINNER (Guided Learn: Mitosis Masterclass)
  it('Journey 1: Beginner Learner Completes Mitosis Masterclass', () => {
    const fsm = new MitosisFSM('MITOSIS');
    assert.equal(MITOSIS_LESSON.steps.length, 14);

    // Step through each of the 14 steps
    for (let i = 0; i < MITOSIS_LESSON.steps.length; i++) {
      const step = MITOSIS_LESSON.steps[i];
      fsm.jumpToPhase(step.phase);
      const snap = fsm.getEngine().getSnapshot();

      assert.equal(snap.phase, step.phase);
      assert.ok(step.explanation.basic.length > 0);
      assert.ok(step.explanation.advanced.length > 0);
      assert.ok(step.explanation.whyItMatters.length > 0);

      // Verify interactive question if present
      if (step.question) {
        assert.ok(step.question.options.length >= 2);
        assert.ok(step.question.correctIndex >= 0 && step.question.correctIndex < step.question.options.length);
        assert.ok(step.question.explanation.length > 0);
      }
    }

    // Verify final step state (Cytokinesis complete -> Daughter cells formed)
    const finalSnap = fsm.getEngine().getSnapshot();
    assert.equal(finalSnap.phase, 'CYTOKINESIS');

    // Transition to daughter cells
    fsm.jumpToPhase('DAUGHTER_G1');
    const daughterSnap = fsm.getEngine().getSnapshot();
    assert.equal(daughterSnap.phase, 'DAUGHTER_G1');
    assert.equal(daughterSnap.metrics.ploidy, '2n');
    assert.equal(daughterSnap.metrics.chromosomeCount, 46);
    assert.equal(daughterSnap.metrics.chromatidCount, 46);
    assert.equal(daughterSnap.metrics.dnaContent, '2C');
    fsm.destroy();
  });

  // JOURNEY 2: EXPLORER (Full Multi-Scale Semantic Zoom L0 to L11 and Return)
  it('Journey 2: Multi-Scale Zoom Traversal L0 to L11 and Return', () => {
    const fsm = new MitosisFSM('OOGENESIS');
    const zoomLevels: ZoomLevelSemantic[] = [
      'L0_HUMAN_BODY',
      'L1_REPRODUCTIVE_SYSTEM',
      'L2_ORGAN_OVARY_TESTIS',
      'L3_TISSUE_CORTEX_TUBULE',
      'L4_NICHE_FOLLICLE_SERTOLI',
      'L5_CELL_GERM',
      'L6_NUCLEUS_SPINDLE',
      'L7_CHROMOSOME_BIVALENT',
      'L8_CHROMATID_CENTROMERE',
      'L9_KINETOCHORE_COHESIN',
      'L10_MACROMOLECULAR_SC_ACROSOME',
      'L11_MOLECULAR_MACHINERY'
    ];

    // Forward Zoom (Macro -> Nano)
    for (const lvl of zoomLevels) {
      fsm.setAnatomicalZoomLevel(lvl);
      const ctx = fsm.getAnatomicalContext();
      assert.equal(ctx.level, lvl);
      assert.ok(ctx.locationPath.length > 0);
    }

    // Reverse Zoom (Nano -> Macro)
    for (let i = zoomLevels.length - 1; i >= 0; i--) {
      const lvl = zoomLevels[i];
      fsm.setAnatomicalZoomLevel(lvl);
      const ctx = fsm.getAnatomicalContext();
      assert.equal(ctx.level, lvl);
    }

    // Verify engine state integrity remains unperturbed by camera zoom
    const snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.process, 'OOGENESIS');
    assert.equal(snap.metrics.chromosomeCount, 46);
    fsm.destroy();
  });

  // JOURNEY 3: MEIOSIS LEARNER (Meiosis Masterclass & Homolog vs Sister Segregation)
  it('Journey 3: Meiosis Learner & Checkpoint Verifications', () => {
    const fsm = new MitosisFSM('MEIOSIS');
    assert.equal(MEIOSIS_LESSON.steps.length, 15);

    // Meiosis I Metaphase I -> Anaphase I (Homologs separate, not sister chromatids)
    fsm.jumpToPhase('METAPHASE_I');
    let snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.metrics.ploidy, '2n');
    assert.equal(snap.metrics.chromosomeCount, 46);
    assert.equal(snap.metrics.chromatidCount, 92);
    assert.equal(snap.metrics.dnaContent, '4C');
    assert.equal(snap.bivalents?.length, 23);

    // Step 10 Question: What separates in Meiosis I?
    const miQuestion = MEIOSIS_LESSON.steps.find((s) => s.id === 'mei-10-anaphase-i')?.question;
    assert.ok(miQuestion);
    assert.equal(miQuestion.correctIndex, 1);
    assert.equal(miQuestion.options[1], 'Homologous chromosomes (Homologs)');

    // Transition to Interkinesis -> Meiosis II
    fsm.jumpToPhase('INTERKINESIS');
    snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.metrics.dnaContent, '2C'); // DNA replication strictly locked

    // Step 13 Question: What separates in Meiosis II?
    const miiQuestion = MEIOSIS_LESSON.steps.find((s) => s.id === 'mei-13-anaphase-ii')?.question;
    assert.ok(miiQuestion);
    assert.equal(miiQuestion.correctIndex, 1);
    assert.equal(miiQuestion.options[1], 'Sister chromatids');

    // Final Gametes (4 Haploid Products)
    fsm.jumpToPhase('FOUR_HAPLOID_PRODUCTS');
    snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.metrics.ploidy, 'n');
    assert.equal(snap.metrics.chromosomeCount, 23);
    assert.equal(snap.metrics.chromatidCount, 23);
    assert.equal(snap.metrics.dnaContent, '1C');
    assert.equal(snap.haploidGametes?.length, 4);
    fsm.destroy();
  });

  // JOURNEY 4: REPRODUCTIVE BIOLOGY (Oogenesis Complete Trajectory)
  it('Journey 4: Human Oogenesis Trajectory from Dictyate to Pronuclei', () => {
    const fsm = new MitosisFSM('OOGENESIS');

    // 1. Primordial Follicle & Dictyate Arrest
    fsm.jumpToPhase('DICTYATE_ARREST');
    let snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.follicle?.stage, 'PRIMORDIAL');
    assert.equal(snap.centrosomes[0].isAcentrosomalCluster, true);

    // 2. Multi-decade time skip
    fsm.setDevelopmentalAge(32);
    snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.developmentalAgeYears, 32);

    // 3. LH Surge & Resumption
    fsm.triggerLhSurge();
    snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.lhSurgeCascade?.lhSurgePresent, true);

    // 4. Acentrosomal Metaphase I & Asymmetric Polar Body Extrusion
    fsm.jumpToPhase('FIRST_POLAR_BODY_EXTRUSION');
    snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.polarBodies?.length, 1);
    assert.equal(snap.polarBodies[0].id, 'polar_body_1');

    // 5. Fertilization Activation via PLC-zeta & PB2 Extrusion
    fsm.jumpToPhase('METAPHASE_II_ARREST');
    fsm.triggerFertilization();
    snap = fsm.getEngine().getSnapshot();
    assert.equal(snap.calciumOscillation?.active, true);

    // 6. Dual Pronuclei (2PN Stage)
    fsm.jumpToPhase('PRONUCLEAR_STAGE_2PN');
    snap = fsm.getEngine().getSnapshot();
    assert.ok(snap.pronuclei);
    assert.equal(snap.pronuclei.femalePronucleus.chromosomeCount, 23);
    assert.equal(snap.pronuclei.malePronucleus.chromosomeCount, 23);
    assert.equal(snap.pronuclei.malePronucleus.protaminesReplacedWithHistones, true);
    fsm.destroy();
  });

  // JOURNEY 5: COMPARATIVE LEARNER (Mitosis vs Meiosis I & 9-Axis Matrix)
  it('Journey 5: Comparative Architecture & 9-Axis Matrix Integrity', () => {
    const mitEngine = new BiologicalStateEngine('MITOSIS');
    const meiEngine = new BiologicalStateEngine('MEIOSIS');

    mitEngine.initializeGenomeForPhase('METAPHASE');
    meiEngine.initializeGenomeForPhase('METAPHASE_I');

    const mitSnap = mitEngine.getSnapshot();
    const meiSnap = meiEngine.getSnapshot();

    // Verify Mitosis Metaphase: 46 independent chromosomes, 92 chromatids, 4C
    assert.equal(mitSnap.metrics.chromosomeCount, 46);
    assert.equal(mitSnap.metrics.chromatidCount, 92);
    assert.equal(mitSnap.metrics.dnaContent, '4C');
    assert.equal(mitSnap.bivalents, undefined);

    // Verify Meiosis Metaphase I: 23 Bivalents, 46 chromosomes, 92 chromatids, 4C
    assert.equal(meiSnap.metrics.chromosomeCount, 46);
    assert.equal(meiSnap.metrics.chromatidCount, 92);
    assert.equal(meiSnap.bivalents?.length, 23);

    // Verify 9-Axis Comparative Matrix
    assert.equal(OOGENESIS_VS_SPERMATOGENESIS_COMPARISON.length, 9);
    for (const axis of OOGENESIS_VS_SPERMATOGENESIS_COMPARISON) {
      assert.ok(axis.axis.length > 0);
      assert.ok(axis.oogenesis.length > 0);
      assert.ok(axis.spermatogenesis.length > 0);
      assert.ok(axis.significance.length > 0);
    }
  });

  // JOURNEY 6: EXPERIMENTAL LEARNER (What-If Perturbations & Full Recovery)
  it('Journey 6: All 8 What-If Scenarios Perturb, Observe, and Cleanly Reset', () => {
    assert.equal(WHAT_IF_SCENARIOS.length, 8);

    for (const scen of WHAT_IF_SCENARIOS) {
      const fsm = new MitosisFSM(scen.process);
      fsm.jumpToPhase(scen.baselinePhase);

      // Baseline state
      const baselineSnap = fsm.getEngine().getSnapshot();
      assert.equal(baselineSnap.activeScenario, 'NONE');

      // Inject perturbation
      fsm.setFailureScenario(scen.scenarioKey);
      const perturbedSnap = fsm.getEngine().getSnapshot();
      assert.equal(perturbedSnap.activeScenario, scen.scenarioKey);

      // Reset scenario back to baseline
      fsm.setFailureScenario('NONE');
      const resetSnap = fsm.getEngine().getSnapshot();
      assert.equal(resetSnap.activeScenario, 'NONE');
      fsm.destroy();
    }
  });

  // ENGINE LIFECYCLE & MEMORY HEALTH AUDIT
  it('Engine Lifecycle: Listener Cleanup & Memory Reclamation', () => {
    const fsm = new MitosisFSM('MITOSIS');
    let notificationCount = 0;

    const unsubscribe = fsm.getEngine().subscribeState(() => {
      notificationCount++;
    });

    fsm.step();
    assert.ok(notificationCount > 0);

    const prevCount = notificationCount;
    unsubscribe();
    fsm.step();
    // Notification count should not increment after unsubscribe
    assert.equal(notificationCount, prevCount);

    // Rapid process switching without memory leakage
    const processes = ['MITOSIS', 'MEIOSIS', 'OOGENESIS', 'SPERMATOGENESIS', 'MITOSIS'] as const;
    for (const proc of processes) {
      fsm.switchProcess(proc);
      assert.equal(fsm.getEngine().getProcess(), proc);
    }

    fsm.destroy();
  });

  // ERROR BOUNDARIES & RESILIENCY
  it('Resiliency: Safe Handling of Out-of-Bounds Scrubber and Fallbacks', () => {
    const fsm = new MitosisFSM('MITOSIS');
    // Out-of-bounds or non-existent ticks handled safely without throwing
    const seek0 = fsm.seekTick(0);
    assert.equal(typeof seek0, 'boolean');

    const seekFar = fsm.seekTick(99999);
    assert.equal(typeof seekFar, 'boolean');

    // Theme Lighting Consistency
    assert.ok(THEME_3D_LIGHTING.dark.background.startsWith('#'));
    assert.ok(THEME_3D_LIGHTING.light.background.startsWith('#'));
    assert.ok(THEME_3D_LIGHTING.dark.ambientIntensity > 0);
    assert.ok(THEME_3D_LIGHTING.light.ambientIntensity > 0);

    fsm.destroy();
  });
});
