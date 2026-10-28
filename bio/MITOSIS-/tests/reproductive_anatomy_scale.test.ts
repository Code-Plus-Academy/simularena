/**
 * MULTI-SCALE REPRODUCTIVE ANATOMY & NAVIGATION SUITE
 * 
 * Verifies:
 * 1. 12-level Conceptual Zoom Hierarchy (L0 Human Body to L11 Molecular)
 * 2. Semantic Zoom State & Breadcrumb Tracking
 * 3. Follicle Hierarchy progression across Oogenesis stages
 * 4. Seminiferous Epithelium niche progression across Spermatogenesis stages
 * 5. Deterministic Snapshot Serialization & Replay across all biological processes
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { BiologicalStateEngine } from '../core/BiologicalStateEngine.ts';
import type { ZoomLevelSemantic } from '../core/types.ts';

test('12-LEVEL CONCEPTUAL ZOOM HIERARCHY & CONTEXT TRACKING', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'FOLLICULAR_RECRUITMENT');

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

  for (const level of ALL_ZOOM_LEVELS) {
    engine.setAnatomicalZoomLevel(level);
    const ctx = engine.getAnatomicalContext();
    assert.strictEqual(ctx.level, level);
    assert.ok(ctx.locationPath.length >= 1, `Zoom level ${level} must have location path`);
    assert.ok(ctx.activeCellType.length > 0, `Zoom level ${level} must describe active cell type`);
    assert.ok(ctx.developmentalAge.length > 0, `Zoom level ${level} must describe developmental age`);
  }
});

test('FOLLICULAR HIERARCHY PROGRESSION IN OOGENESIS', () => {
  const engine = new BiologicalStateEngine('OOGENESIS', 'DICTYATE_ARREST');
  
  // Primordial follicle at dictyate arrest
  let follicle = engine.getFollicleState();
  assert.strictEqual(follicle?.stage, 'PRIMORDIAL');
  assert.strictEqual(follicle?.granulosaLayers, 1);

  // Preovulatory Graafian Follicle stage
  engine.initializeGenomeForPhase('FOLLICULAR_RECRUITMENT');
  follicle = engine.getFollicleState();
  assert.strictEqual(follicle?.stage, 'GRAAFIAN_PREOVULATORY');
  assert.ok(follicle!.diameterMicrons >= 18000, 'Graafian follicle diameter must be 18-24 mm (18000+ um)');
  assert.ok(follicle!.cumulusOophorusFormed);
  assert.ok(follicle!.coronaRadiataAttached);
});

test('SEMINIFEROUS NICHE COMPARTMENTALIZATION IN SPERMATOGENESIS', () => {
  const engine = new BiologicalStateEngine('SPERMATOGENESIS', 'SPERMATOGONIA_STEM_A');

  // Basal compartment
  assert.strictEqual(engine.getSeminiferousTubuleState()?.activeCompartment, 'BASAL');

  // Transit across Blood-Testis Barrier
  engine.initializeGenomeForPhase('PRIMARY_SPERMATOCYTE_PRELEPTOTENE');
  assert.strictEqual(engine.getSeminiferousTubuleState()?.activeCompartment, 'BLOOD_TESTIS_BARRIER');

  // Meiotic entry into adluminal compartment
  engine.initializeGenomeForPhase('PRIMARY_SPERMATOCYTE_PROPHASE_I');
  assert.strictEqual(engine.getSeminiferousTubuleState()?.activeCompartment, 'ADLUMINAL');

  // Spermiogenesis in adluminal compartment
  engine.initializeGenomeForPhase('SPERMIOGENESIS_ELONGATION');
  assert.strictEqual(engine.getSeminiferousTubuleState()?.activeCompartment, 'ADLUMINAL');

  // Spermiation into lumen
  engine.initializeGenomeForPhase('SPERMATOZOON_RELEASE');
  assert.strictEqual(engine.getSeminiferousTubuleState()?.activeCompartment, 'LUMEN');
});

test('DETERMINISTIC SNAPSHOT SERIALIZATION & RESTORATION ACROSS PROCESSES', () => {
  // Test 1: Oogenesis 2PN Snapshot
  const engineOog = new BiologicalStateEngine('OOGENESIS', 'PRONUCLEAR_STAGE_2PN');
  engineOog.setAnatomicalZoomLevel('L6_NUCLEUS_SPINDLE');
  const snapOog = engineOog.getSnapshot();

  // Validate snapshot serialization
  assert.strictEqual(snapOog.process, 'OOGENESIS');
  assert.strictEqual(snapOog.phase, 'PRONUCLEAR_STAGE_2PN');
  assert.strictEqual(snapOog.polarBodies?.length, 2);
  assert.ok(snapOog.pronuclei);
  assert.strictEqual(snapOog.pronuclei?.syngamyComplete, false);
  assert.strictEqual(snapOog.anatomicalContext?.level, 'L6_NUCLEUS_SPINDLE');

  // Create another engine and restore snapshot
  const restoreEngine = new BiologicalStateEngine('MITOSIS', 'INTERPHASE_G2');
  restoreEngine.restoreSnapshot(snapOog);

  assert.strictEqual(restoreEngine.getProcess(), 'OOGENESIS');
  assert.strictEqual(restoreEngine.getCurrentPhase(), 'PRONUCLEAR_STAGE_2PN');
  assert.strictEqual(restoreEngine.getPolarBodies()?.length, 2);
  assert.strictEqual(restoreEngine.getPronuclei()?.syngamyComplete, false);
  assert.strictEqual(restoreEngine.getAnatomicalContext().level, 'L6_NUCLEUS_SPINDLE');

  // Test 2: Spermatogenesis Mature Sperm Snapshot
  const engineSperm = new BiologicalStateEngine('SPERMATOGENESIS', 'SPERMATOZOON_RELEASE');
  engineSperm.setAnatomicalZoomLevel('L7_CHROMOSOME_BIVALENT');
  const snapSperm = engineSperm.getSnapshot();

  assert.strictEqual(snapSperm.process, 'SPERMATOGENESIS');
  assert.strictEqual(snapSperm.phase, 'SPERMATOZOON_RELEASE');
  assert.ok(snapSperm.spermMorphology);
  assert.ok(snapSperm.spermMorphology!.head.protamineRatio >= 0.85);

  // Restore into first engine
  engineOog.restoreSnapshot(snapSperm);
  assert.strictEqual(engineOog.getProcess(), 'SPERMATOGENESIS');
  assert.strictEqual(engineOog.getCurrentPhase(), 'SPERMATOZOON_RELEASE');
  assert.ok(engineOog.getSpermMorphology()!.head.protamineRatio >= 0.85);
  assert.strictEqual(engineOog.getAnatomicalContext().level, 'L7_CHROMOSOME_BIVALENT');
});
