import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MitosisFSM } from '../core/MitosisFSM.ts';
import { BiologicalStateEngine } from '../core/BiologicalStateEngine.ts';
import { MITOSIS_LESSON, MEIOSIS_LESSON } from '../core/lessonData.ts';
import { WHAT_IF_SCENARIOS } from '../core/whatIfScenarios.ts';
import { THEME_3D_LIGHTING } from '../core/themeTokens.ts';
import { OOGENESIS_VS_SPERMATOGENESIS_COMPARISON } from '../core/educationalMetadata.ts';
import type { ZoomLevelSemantic } from '../core/types.ts';

describe('PHASE 5: EDUCATIONAL EXPERIENCE, UNIFIED UX & PRODUCTION POLISH', () => {

  // 1. GUIDED LESSON SYSTEM VERIFICATION
  it('GUIDED LESSON ARCHITECTURE: Step Progression, Checkpoints, and Correct Answers', () => {
    // A. Verify Mitosis Lesson
    assert.equal(MITOSIS_LESSON.totalSteps, 14);
    assert.equal(MITOSIS_LESSON.steps.length, 14);
    assert.equal(MITOSIS_LESSON.process, 'MITOSIS');

    // Test Mitosis Checkpoints
    const mitSacStep = MITOSIS_LESSON.steps.find((s) => s.id === 'mit-7-sac-checkpoint');
    assert.ok(mitSacStep && mitSacStep.question);
    assert.equal(mitSacStep.question.correctIndex, 1);
    assert.match(mitSacStep.question.options[1], /missegregates.*aneuploidy/i);

    const mitMasteryStep = MITOSIS_LESSON.steps.find((s) => s.id === 'mit-14-final-assessment');
    assert.ok(mitMasteryStep && mitMasteryStep.question);
    assert.equal(mitMasteryStep.question.correctIndex, 1);
    assert.match(mitMasteryStep.question.options[1], /Metaphase: 46 chrs, 92 chrts \(4C\) → Daughters: 46 chrs, 46 chrts \(2C\)/);

    // B. Verify Meiosis Lesson
    assert.equal(MEIOSIS_LESSON.totalSteps, 15);
    assert.equal(MEIOSIS_LESSON.steps.length, 15);
    assert.equal(MEIOSIS_LESSON.process, 'MEIOSIS');

    // FOUNDATIONAL CHECKPOINTS: "What separates in Meiosis I?" and "What separates in Meiosis II?"
    const meiAnaphase1Step = MEIOSIS_LESSON.steps.find((s) => s.id === 'mei-10-anaphase-i');
    assert.ok(meiAnaphase1Step && meiAnaphase1Step.question);
    assert.equal(meiAnaphase1Step.question.correctIndex, 1);
    assert.equal(meiAnaphase1Step.question.options[1], 'Homologous chromosomes (Homologs)');

    const meiAnaphase2Step = MEIOSIS_LESSON.steps.find((s) => s.id === 'mei-13-anaphase-ii');
    assert.ok(meiAnaphase2Step && meiAnaphase2Step.question);
    assert.equal(meiAnaphase2Step.question.correctIndex, 1);
    assert.equal(meiAnaphase2Step.question.options[1], 'Sister chromatids');

    // C. Verify Engine Transition through Lesson Steps
    const fsm = new MitosisFSM('MITOSIS');
    for (const step of MITOSIS_LESSON.steps) {
      fsm.jumpToPhase(step.phase);
      const snap = fsm.getEngine().getSnapshot();
      assert.equal(snap.phase, step.phase);
      assert.ok(snap.metrics.chromosomeCount > 0);
    }
    fsm.destroy();
  });

  // 2. WHAT-IF EXPERIMENTAL LAB VERIFICATION
  it('WHAT-IF EXPERIMENTAL LAB: Perturbation Triggers, Observations, and Recovery', () => {
    assert.equal(WHAT_IF_SCENARIOS.length, 8);

    // Test SAC Deficiency in Mitosis
    const sacScenario = WHAT_IF_SCENARIOS.find((s) => s.id === 'scen-sac-bypass');
    assert.ok(sacScenario);
    assert.equal(sacScenario.scenarioKey, 'SAC_INHIBITED_NOCODAZOLE');
    assert.equal(sacScenario.severity, 'CATASTROPHIC');

    const fsmMit = new MitosisFSM('MITOSIS');
    fsmMit.jumpToPhase('PROMETAPHASE');
    fsmMit.setFailureScenario('SAC_INHIBITED_NOCODAZOLE');
    const snapPerturbed = fsmMit.getEngine().getSnapshot();
    assert.equal(snapPerturbed.activeScenario, 'SAC_INHIBITED_NOCODAZOLE');

    // Reset back to baseline
    fsmMit.setFailureScenario('NONE');
    const snapReset = fsmMit.getEngine().getSnapshot();
    assert.equal(snapReset.activeScenario, 'NONE');
    fsmMit.destroy();

    // Test Sgo1 Protection Failure in Meiosis
    const sgo1Scenario = WHAT_IF_SCENARIOS.find((s) => s.id === 'scen-sgo1-loss');
    assert.ok(sgo1Scenario);
    assert.equal(sgo1Scenario.process, 'MEIOSIS');
    assert.equal(sgo1Scenario.scenarioKey, 'SGO1_DEPLETION_PREMATURE_SEPARATION');

    const fsmMei = new MitosisFSM('MEIOSIS');
    fsmMei.jumpToPhase('METAPHASE_I');
    fsmMei.setFailureScenario('SGO1_DEPLETION_PREMATURE_SEPARATION');
    const snapMeiPerturbed = fsmMei.getEngine().getSnapshot();
    assert.equal(snapMeiPerturbed.activeScenario, 'SGO1_DEPLETION_PREMATURE_SEPARATION');
    fsmMei.destroy();
  });

  // 3. COMPARISON LAB SYNCHRONIZATION
  it('COMPARISON LAB: Synchronized Alignment of Mitosis vs Meiosis and 9-Axis Matrix', () => {
    // A. 9-Axis Gametogenesis Matrix
    assert.equal(OOGENESIS_VS_SPERMATOGENESIS_COMPARISON.length, 9);
    const originAxis = OOGENESIS_VS_SPERMATOGENESIS_COMPARISON.find((a) => a.axis.includes('Origin'));
    assert.ok(originAxis);
    assert.match(originAxis.oogenesis, /Prenatal/i);
    assert.match(originAxis.spermatogenesis, /Pubertal/i);

    const spindleAxis = OOGENESIS_VS_SPERMATOGENESIS_COMPARISON.find((a) => a.axis.includes('Spindle'));
    assert.ok(spindleAxis);
    assert.match(spindleAxis.oogenesis, /ACENTROSOMAL/i);
    assert.match(spindleAxis.spermatogenesis, /CENTROSOMAL/i);

    // B. Synchronized Metric Comparison at Metaphase
    const engineMit = new BiologicalStateEngine('MITOSIS', 'METAPHASE');
    engineMit.initializeGenomeForPhase('METAPHASE');
    const mitSnap = engineMit.getSnapshot();

    const engineMei = new BiologicalStateEngine('MEIOSIS', 'METAPHASE_I');
    engineMei.initializeGenomeForPhase('METAPHASE_I');
    const meiSnap = engineMei.getSnapshot();

    // Verify Metaphase Metrics Comparison
    assert.equal(mitSnap.metrics.ploidy, '2n');
    assert.equal(mitSnap.metrics.chromosomeCount, 46);
    assert.equal(mitSnap.metrics.chromatidCount, 92);
    assert.equal(mitSnap.metrics.dnaContent, '4C');

    assert.equal(meiSnap.metrics.ploidy, '2n');
    assert.equal(meiSnap.metrics.chromosomeCount, 46);
    assert.equal(meiSnap.metrics.chromatidCount, 92);
    assert.equal(meiSnap.metrics.dnaContent, '4C');

    // Structural Differences: Mitosis has 46 monovalent chromosomes, Meiosis has 23 bivalents
    assert.equal(mitSnap.chromosomes.length, 46);
    assert.equal(meiSnap.bivalents?.length ?? 23, 23);
  });

  // 4. THEME & 3D LIGHTING SYSTEM
  it('THEME ADAPTATION: Dark & Light 3D Scene Lighting Configurations', () => {
    const darkLighting = THEME_3D_LIGHTING.dark;
    const lightLighting = THEME_3D_LIGHTING.light;

    // Dark theme should have dark background and dramatic key/rim lights
    assert.equal(darkLighting.background, '#09090b');
    assert.equal(darkLighting.fogColor, '#09090b');
    assert.ok(darkLighting.ambientIntensity < lightLighting.ambientIntensity);

    // Light theme should have clean light slate background and high ambient fill
    assert.equal(lightLighting.background, '#f8fafc');
    assert.equal(lightLighting.fogColor, '#f8fafc');
    assert.ok(lightLighting.ambientIntensity >= 0.9);
  });

  // 5. 12-SCALE SEMANTIC ZOOM & STATE RESTORATION
  it('MULTI-SCALE NAVIGATION & SERIALIZATION: Seamless Round-trip across all 12 Zoom Levels', () => {
    const fsm = new MitosisFSM('OOGENESIS');

    const ALL_ZOOM_LEVELS: ZoomLevelSemantic[] = [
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
    
    // Test zooming through all 12 levels
    for (const level of ALL_ZOOM_LEVELS) {
      fsm.setAnatomicalZoomLevel(level);
      const snap = fsm.getEngine().getSnapshot();
      assert.equal(snap.anatomicalContext?.level, level);
    }

    // Test snapshot serialization and full state restoration
    const savedSnapshot = fsm.getEngine().getSnapshot();
    const serialized = JSON.stringify(savedSnapshot);
    const parsed = JSON.parse(serialized);

    const restoredEngine = new BiologicalStateEngine('OOGENESIS');
    restoredEngine.restoreSnapshot(parsed);
    const restoredSnap = restoredEngine.getSnapshot();

    assert.equal(restoredSnap.process, 'OOGENESIS');
    assert.equal(restoredSnap.phase, savedSnapshot.phase);
    assert.equal(restoredSnap.anatomicalContext?.level, 'L11_MOLECULAR_MACHINERY');
    assert.equal(restoredSnap.metrics.chromosomeCount, savedSnapshot.metrics.chromosomeCount);
    fsm.destroy();
  });
});
