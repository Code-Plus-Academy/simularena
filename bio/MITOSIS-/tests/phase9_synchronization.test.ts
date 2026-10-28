/**
 * PHASE 9: BIOLOGICAL CONTINUITY, STATE SYNCHRONIZATION & CAUSAL 3D CHOREOGRAPHY TEST SUITE
 *
 * Verifies the fundamental Phase 9 Invariant:
 * "What the timeline says, what the event system says, what the text explains,
 *  and what the learner sees in 3D must describe the same biological moment."
 *
 * Requirements:
 * 1. Single authoritative presentation state & micro-event identity across all 4 processes.
 * 2. Invariant consistency: activeTimelineStage === engineStage === eventStage === deltaStage === renderStage.
 * 3. Continuous 3D state interpolation: Smooth forward & backward parameterization without snapping.
 * 4. Meiosis continuity: Zygotene SC zippering, Pachytene crossover resolution, Diplotene desynapsis with chiasmata,
 *    and Anaphase I homolog separation while sister chromatids remain physically united (Sgo1-PP2A).
 * 5. Semantic zoom synchronization: L0 to L11 context tracking and representation integrity.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert';
import { BiologicalStateEngine } from '../core/BiologicalStateEngine.ts';
import {
  CANONICAL_MICRO_EVENTS,
  getActiveMicroEvent,
  getPresentationSimulationState
} from '../core/presentationState.ts';
import type {
  BiologicalProcess,
  SimulationPhase,
  MitosisPhase,
  MeiosisPhase,
  OogenesisPhase,
  SpermatogenesisPhase,
  ZoomLevelSemantic
} from '../core/types.ts';

describe('PHASE 9: BIOLOGICAL CONTINUITY & STATE SYNCHRONIZATION', () => {

  test('1. Authoritative Micro-Event Registry Completeness & Structure', () => {
    const processes: BiologicalProcess[] = ['MITOSIS', 'MEIOSIS', 'OOGENESIS', 'SPERMATOGENESIS'];
    
    for (const process of processes) {
      const engine = new BiologicalStateEngine(process);
      const phases = engine.getPhaseSequence();

      for (const phase of phases) {
        const key = `${process}:${phase}`;
        const microEvents = CANONICAL_MICRO_EVENTS[key];
        assert.ok(microEvents, `Micro-events registry must have entries for ${key}`);
        assert.ok(microEvents.length >= 1, `Must have at least 1 micro-event for ${key}`);

        // Verify micro-event progression spans 0.0 to 1.0 without gaps
        assert.strictEqual(microEvents[0].startProgress, 0.0, `${key}: First micro-event must start at 0.0`);
        assert.strictEqual(microEvents[microEvents.length - 1].endProgress, 1.0, `${key}: Last micro-event must end at 1.0`);

        for (let i = 0; i < microEvents.length; i++) {
          const event = microEvents[i];
          assert.strictEqual(event.process, process);
          assert.strictEqual(event.stage, phase);
          assert.ok(event.eventId.length > 0, 'Event ID must be non-empty');
          assert.ok(event.title.length > 0, 'Event title must be non-empty');
          assert.ok(event.biologicalCause.length > 0, 'Biological cause must be specified');
          assert.ok(event.biologicalEffect.length > 0, 'Biological effect must be specified');
          assert.ok(event.previousState.length > 0, 'Previous state must be specified');
          assert.ok(event.currentState.length > 0, 'Current state must be specified');
          assert.ok(event.nextState.length > 0, 'Next state must be specified');
          assert.ok(event.commentary.length > 0, 'Commentary must be specified');
          assert.ok(event.highlightTargets, 'Highlight targets must be defined');

          if (i > 0) {
            assert.strictEqual(
              event.startProgress,
              microEvents[i - 1].endProgress,
              `${key}: Event ${i} start must equal previous event end`
            );
          }
        }
      }
    }
  });

  test('2. State Consistency Invariant: activeTimelineStage === engineStage === eventStage === deltaStage', () => {
    const engine = new BiologicalStateEngine('MITOSIS');
    const phases = engine.getPhaseSequence();

    for (const phase of phases) {
      // Seek to various progress points within the phase: 0.1, 0.5, 0.9
      for (const p of [0.1, 0.5, 0.9]) {
        engine.seekPhaseProgress(phase, p);
        const snapshot = engine.getSnapshot();
        const presentationState = getPresentationSimulationState(snapshot);

        // Core Invariant Check:
        assert.strictEqual(
          snapshot.phase,
          phase,
          `Engine snapshot phase (${snapshot.phase}) must equal target phase (${phase})`
        );
        assert.strictEqual(
          presentationState.stage,
          snapshot.phase,
          `Presentation stage must equal Engine snapshot phase`
        );
        assert.strictEqual(
          presentationState.currentEvent.stage,
          snapshot.phase,
          `Active micro-event stage must equal Engine snapshot phase`
        );
        assert.strictEqual(
          presentationState.process,
          snapshot.process,
          `Presentation process must equal Engine snapshot process`
        );

        // Recent event in engine must align with the active micro-event title
        const latestEvent = snapshot.recentEvents[0];
        assert.ok(latestEvent, 'Recent events must contain current micro-event');
        assert.ok(
          latestEvent.name.includes(phase),
          `Recent event name '${latestEvent.name}' must contain stage name '${phase}'`
        );
        assert.ok(
          latestEvent.name.includes(presentationState.currentEvent.title),
          `Recent event name '${latestEvent.name}' must include micro-event title '${presentationState.currentEvent.title}'`
        );

        // Delta card fields must match micro-event states
        assert.strictEqual(presentationState.biologicalDelta.before, presentationState.currentEvent.previousState);
        assert.strictEqual(presentationState.biologicalDelta.now, presentationState.currentEvent.currentState);
        assert.strictEqual(presentationState.biologicalDelta.next, presentationState.currentEvent.nextState);
        assert.strictEqual(presentationState.biologicalDelta.keyChange, presentationState.currentEvent.title);
        assert.strictEqual(presentationState.biologicalDelta.molecularTrigger, presentationState.currentEvent.biologicalCause);
      }
    }
  });

  test('3. Continuous Mitosis 3D State Interpolation & Reversibility', () => {
    const engine = new BiologicalStateEngine('MITOSIS');

    // Test Prophase: Centrosome pole separation from 8.2 -> 8.5 (cytoplasmic polar position outside nucleus)
    engine.seekPhaseProgress('PROPHASE', 0.0);
    const snapP0 = engine.getSnapshot();
    assert.strictEqual(snapP0.centrosomes[0].position.y, 8.2);
    assert.strictEqual(snapP0.centrosomes[1].position.y, -8.2);
    assert.strictEqual(snapP0.centrosomes[0].separationProgress, 0.0);

    engine.seekPhaseProgress('PROPHASE', 0.5);
    const snapP50 = engine.getSnapshot();
    assert.strictEqual(snapP50.centrosomes[0].position.y, 8.2 + 0.5 * 0.3);
    assert.strictEqual(snapP50.centrosomes[1].position.y, -8.2 - 0.5 * 0.3);
    assert.strictEqual(snapP50.centrosomes[0].separationProgress, 0.5);

    engine.seekPhaseProgress('PROPHASE', 1.0);
    const snapP100 = engine.getSnapshot();
    assert.strictEqual(snapP100.centrosomes[0].position.y, 8.5);
    assert.strictEqual(snapP100.centrosomes[1].position.y, -8.5);
    assert.strictEqual(snapP100.centrosomes[0].separationProgress, 1.0);

    // Reversibility check: Scrub backward to 0.5 and verify exact equality
    engine.seekPhaseProgress('PROPHASE', 0.5);
    const snapP50Rev = engine.getSnapshot();
    assert.strictEqual(snapP50Rev.centrosomes[0].position.y, snapP50.centrosomes[0].position.y);
    assert.strictEqual(snapP50Rev.centrosomes[1].position.y, snapP50.centrosomes[1].position.y);

    // Test Anaphase A: Poleward transit of chromatids (0.35 -> 6.20)
    engine.seekPhaseProgress('ANAPHASE_A', 0.0);
    const snapA0 = engine.getSnapshot();
    const chrA0 = Array.from(snapA0.chromosomes.values()).find(c => c.id.endsWith('_dA'));
    assert.ok(chrA0, 'Must have daughter chromosome dA');
    assert.strictEqual(chrA0.position.y, 0.35);

    engine.seekPhaseProgress('ANAPHASE_A', 1.0);
    const snapA100 = engine.getSnapshot();
    const chrA100 = Array.from(snapA100.chromosomes.values()).find(c => c.id.endsWith('_dA'));
    assert.ok(chrA100, 'Must have daughter chromosome dA');
    assert.ok(
      Math.abs(chrA100!.position.y - 6.20) < 1e-4,
      `Position should be approximately 6.20, got ${chrA100!.position.y}`
    );

    // Test Anaphase B: Spindle pole elongation (8.5 -> 13.0) and furrow initiation (0.0 -> 0.35)
    engine.seekPhaseProgress('ANAPHASE_B', 0.0);
    const snapB0 = engine.getSnapshot();
    assert.strictEqual(snapB0.centrosomes[0].position.y, 8.5);
    assert.strictEqual(snapB0.centrosomes[1].position.y, -8.5);
    assert.strictEqual(snapB0.contractileRing.furrowDepth, 0.0);

    engine.seekPhaseProgress('ANAPHASE_B', 1.0);
    const snapB100 = engine.getSnapshot();
    assert.strictEqual(snapB100.centrosomes[0].position.y, 13.0);
    assert.strictEqual(snapB100.centrosomes[1].position.y, -13.0);
    assert.strictEqual(snapB100.contractileRing.furrowDepth, 0.35);

    // Test Telophase & Cytokinesis: Nuclear envelope reformation (0.0 -> 1.0) and furrow completion (0.80 -> 1.0)
    engine.seekPhaseProgress('TELOPHASE', 0.5);
    const snapT50 = engine.getSnapshot();
    assert.strictEqual(snapT50.nuclearEnvelopeIntegrity, 0.5);
    assert.strictEqual(snapT50.contractileRing.furrowDepth, 0.35 + 0.5 * 0.45);

    engine.seekPhaseProgress('CYTOKINESIS', 1.0);
    const snapC100 = engine.getSnapshot();
    assert.strictEqual(snapC100.nuclearEnvelopeIntegrity, 1.0);
    assert.strictEqual(snapC100.contractileRing.furrowDepth, 1.0);
  });

  test('4. Meiosis Continuous Synapsis Zippering & Homolog Segregation Invariant', () => {
    const engine = new BiologicalStateEngine('MEIOSIS');

    // Zygotene: Continuous zippering of the synaptonemal complex (0.0 -> 1.0)
    engine.seekPhaseProgress('ZYGOTENE', 0.25);
    const snapZ25 = engine.getSnapshot();
    const bivalentZ25 = snapZ25.bivalents![0];
    assert.strictEqual(bivalentZ25.synaptonemalComplex.state, 'ZIPPERING');
    assert.strictEqual(bivalentZ25.synaptonemalComplex.zipperingProgress, 0.25);
    assert.strictEqual(bivalentZ25.synaptonemalComplex.centralElementIntegrity, 0.25);

    engine.seekPhaseProgress('ZYGOTENE', 0.85);
    const snapZ85 = engine.getSnapshot();
    const bivalentZ85 = snapZ85.bivalents![0];
    assert.strictEqual(bivalentZ85.synaptonemalComplex.zipperingProgress, 0.85);

    // Pachytene: Fully assembled SC and resolved crossovers
    engine.seekPhaseProgress('PACHYTENE', 0.5);
    const snapPach = engine.getSnapshot();
    const bivalentPach = snapPach.bivalents![0];
    assert.strictEqual(bivalentPach.synaptonemalComplex.state, 'FULLY_ASSEMBLED');
    assert.strictEqual(bivalentPach.synaptonemalComplex.zipperingProgress, 1.0);
    assert.strictEqual(bivalentPach.crossovers[0].exchangeState, 'RESOLVED_CROSSOVER');
    assert.strictEqual(bivalentPach.crossovers[0].chiasmaVisible, true);

    // Diplotene: Desynapsis disassembly while retaining chiasmata
    engine.seekPhaseProgress('DIPLOTENE', 0.5);
    const snapDip = engine.getSnapshot();
    const bivalentDip = snapDip.bivalents![0];
    assert.strictEqual(bivalentDip.synaptonemalComplex.state, 'DISASSEMBLING');
    assert.ok(bivalentDip.synaptonemalComplex.zipperingProgress < 1.0, 'SC zippering progress must diminish in Diplotene');

    // Anaphase I: Homologs disjoin while sister chromatids remain physically united (Sgo1-PP2A)
    engine.seekPhaseProgress('ANAPHASE_I', 0.5);
    const snapAnaI = engine.getSnapshot();
    const bivalentAnaI = snapAnaI.bivalents![0];
    const matChr = bivalentAnaI.maternalChromosome;
    const patChr = bivalentAnaI.paternalChromosome;

    // Verify reductional disjunction along spindle axis
    assert.notStrictEqual(matChr.position.y, patChr.position.y, 'Homologs must be positioned at opposing poles');
    assert.strictEqual(matChr.cohesinBound, true, 'Sister chromatid cohesin must remain bound in Anaphase I');
    assert.strictEqual(patChr.cohesinBound, true, 'Sister chromatid cohesin must remain bound in Anaphase I');
    assert.strictEqual(matChr.centromere.sgo1Protected, true, 'Centromeric cohesin must be protected by Sgo1-PP2A');
  });

  test('5. Semantic Zoom Level Synchronization L0 through L11', () => {
    const engine = new BiologicalStateEngine('MITOSIS');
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

    for (const level of zoomLevels) {
      engine.setAnatomicalZoomLevel(level);
      const snapshot = engine.getSnapshot();
      const presentationState = getPresentationSimulationState(snapshot);

      assert.ok(snapshot.anatomicalContext);
      assert.strictEqual(snapshot.anatomicalContext!.level, level);
      assert.strictEqual(presentationState.zoomLevel, level);
      assert.ok(snapshot.anatomicalContext!.locationPath.length >= 1);
      assert.ok(snapshot.anatomicalContext!.activeCellType.length >= 1);
    }
  });

});
