/**
 * CANONICAL BIOLOGY ENGINE: UNIFIED DOMAIN TYPES & DATA MODELS
 * 
 * Shared platform data models for:
 * 1. MITOSIS (Human Somatic Cells)
 * 2. MEIOSIS (General Eukaryotic Meiosis)
 * 3. OOGENESIS (Human Female Gametogenesis & Reproductive Anatomy)
 * 4. SPERMATOGENESIS (Human Male Gametogenesis & Reproductive Anatomy)
 * 
 * Adheres strictly to CANONICAL_BIOLOGY_SPECIFICATION.md and Phase 4 charter.
 * Zero dependencies on DOM, WebGL, or Three.js.
 */

export type BiologicalProcess = 
  | 'MITOSIS'
  | 'MEIOSIS'
  | 'OOGENESIS'
  | 'SPERMATOGENESIS';

export type MitosisPhase =
  | 'INTERPHASE_G2'
  | 'PROPHASE'
  | 'PROMETAPHASE'
  | 'METAPHASE'
  | 'ANAPHASE_A'
  | 'ANAPHASE_B'
  | 'TELOPHASE'
  | 'CYTOKINESIS'
  | 'DAUGHTER_G1';

export type MeiosisPhase =
  | 'PREMEIOTIC_G1'
  | 'PREMEIOTIC_S'
  | 'LEPTOTENE'
  | 'ZYGOTENE'
  | 'PACHYTENE'
  | 'DIPLOTENE'
  | 'DIAKINESIS'
  | 'METAPHASE_I'
  | 'ANAPHASE_I'
  | 'TELOPHASE_I_CYTOKINESIS_I'
  | 'INTERKINESIS'
  | 'PROPHASE_II'
  | 'METAPHASE_II'
  | 'ANAPHASE_II'
  | 'TELOPHASE_II_CYTOKINESIS_II'
  | 'FOUR_HAPLOID_PRODUCTS';

export type OogenesisPhase =
  | 'OOGONIA_EXPANSION'
  | 'DICTYATE_ARREST'
  | 'FOLLICULAR_RECRUITMENT'
  | 'LH_SURGE_RESUMPTION'
  | 'GERMINAL_VESICLE_BREAKDOWN'
  | 'METAPHASE_I_ACENTROSOMAL'
  | 'FIRST_POLAR_BODY_EXTRUSION'
  | 'METAPHASE_II_ARREST'
  | 'FERTILIZATION_ACTIVATION'
  | 'SECOND_POLAR_BODY_EXTRUSION'
  | 'PRONUCLEAR_STAGE_2PN';

export type SpermatogenesisPhase =
  | 'SPERMATOGONIA_STEM_A'
  | 'SPERMATOGONIA_COMMITTED_B'
  | 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE'
  | 'PRIMARY_SPERMATOCYTE_PROPHASE_I'
  | 'MEIOSIS_I_SPERMATOCYTE'
  | 'SECONDARY_SPERMATOCYTE'
  | 'MEIOSIS_II_SPERMATOCYTE'
  | 'ROUND_SPERMATID'
  | 'SPERMIOGENESIS_ELONGATION'
  | 'PROTAMINATION_TRANSITION'
  | 'SPERMATOZOON_RELEASE';

export type SimulationPhase = 
  | MitosisPhase 
  | MeiosisPhase 
  | OogenesisPhase 
  | SpermatogenesisPhase;

export type KinetochoreAttachmentType =
  | 'UNATTACHED'
  | 'MONOTELIC'
  | 'SYNTELIC'
  | 'MEROTELIC'
  | 'AMPHOTELIC';

export type CohesinState =
  | 'INTACT'
  | 'ARMS_CLEAVED'
  | 'CLEAVED_BY_SEPARASE';

export type FailureScenario =
  | 'NONE'
  | 'SAC_INHIBITED_NOCODAZOLE'
  | 'MONOPOLAR_SPINDLE_MONASTROL'
  | 'NON_DEGRADABLE_SECURIN'
  | 'PREMATURE_COHESIN_CLEAVAGE'
  | 'SGO1_DEPLETION_PREMATURE_SEPARATION'
  | 'RECOMBINATION_DEFICIENT_SPO11'
  | 'NON_DISJUNCTION_ANAPHASE_I'
  | 'DICTYATE_ARREST_DISRUPTION'
  | 'BLOCKED_OOCYTE_ACTIVATION_PLCZ_DEFICIENCY'
  | 'PLCZ_DEFICIENCY_FERTILIZATION_FAILURE'
  | 'BLOCKED_PROTAMINATION'
  | 'BLOOD_TESTIS_BARRIER_DISRUPTION';

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface BiologicalMetrics {
  /** Ploidy notation: '2n' (diploid), '1n' or 'n' (haploid) */
  readonly ploidy: string;
  /** Physical chromosome count (e.g. 46 in somatic cell, 23 in meiosis I/II products) */
  readonly chromosomeCount: number;
  /** Sister chromatid count (92 after S phase, 46 after MI, 23 after MII) */
  readonly chromatidCount: number;
  /** DNA content notation: '4C' (replicated diploid), '2C' (replicated haploid or unreplicated diploid), '1C' (gamete) */
  readonly dnaContent: string;
}

export interface KinetochoreState {
  readonly id: string;
  readonly parentChromatidId: string;
  attachmentStatus: KinetochoreAttachmentType;
  attachedMicrotubuleIds: string[];
  /** Mechanical tension ratio: 0.0 to 1.0. Threshold >= 0.85 */
  tensionRatio: number;
  /** Mad2 checkpoint protein: RECRUITED generates Wait-Anaphase signal; DEPLETED allows APC/C activation */
  mad2Status: 'RECRUITED' | 'DEPLETED';
  localNormal: Vector3D;
  targetPoleIndex?: 0 | 1;
  /** In Meiosis I, sister kinetochores co-orient toward the same spindle pole */
  coOrientedWithSister?: boolean;
}

export interface ChromatidState {
  readonly id: string;
  readonly chromosomeId: string;
  readonly chromatidIndex: 0 | 1; // 0 = Chromatid A, 1 = Chromatid B
  kinetochore: KinetochoreState;
  colorHex: string;
  relativeOffset: Vector3D;
  /** True if this chromatid has exchanged a segment during crossing-over */
  isRecombinant?: boolean;
  recombinantColorHex?: string;
  recombinationBreakpoint?: number; // 0.0 to 1.0 along arm
}

export interface CentromereState {
  readonly id: string;
  position: Vector3D;
  cohesinRingsIntact: boolean;
  /** Shugoshin-1 (Sgo1) and PP2A shield centromeric REC8 cohesin during Anaphase I */
  sgo1Protected?: boolean;
}

export interface ChromosomeState {
  readonly id: string;
  readonly pairIndex: number; // 1 to 23
  readonly maternalPaternal: 'MATERNAL' | 'PATERNAL';
  isDuplicated: boolean;
  position: Vector3D;
  rotation: Vector3D;
  condensationLevel: number; // 0.0 (interphase euchromatin) to 1.0 (metaphase heterochromatin)
  cohesinBound: boolean;
  congressionProgress: number; // 0.0 to 1.0
  centromere: CentromereState;
  chromatids: [ChromatidState, ChromatidState] | [ChromatidState]; // Replicated pair vs separated single chromatid
  /** True if this chromosome is currently organized along a meiotic lateral axis */
  axisFormed?: boolean;
  /** Homolog partner ID when paired into a bivalent during Meiosis I */
  homologPartnerId?: string;
}

export interface SynaptonemalComplexState {
  state: 'ABSENT' | 'ZIPPERING' | 'FULLY_ASSEMBLED' | 'DISASSEMBLING';
  zipperingProgress: number; // 0.0 to 1.0
  transverseFilamentDensity: number; // SYCP1
  lateralElementIntegrity: number; // SYCP2, SYCP3
  centralElementIntegrity: number; // SYCE1, SYCE2, TEX12
}

export interface CrossoverState {
  readonly id: string;
  readonly pairIndex: number;
  readonly maternalChromatidId: string;
  readonly paternalChromatidId: string;
  genomicPosition: number; // 0.0 to 1.0 along chromosome arm
  exchangeState: 'DSB_FORMED' | 'STRAND_INVASION' | 'RESOLVED_CROSSOVER';
  chiasmaVisible: boolean;
}

export interface BivalentState {
  readonly id: string;
  readonly pairIndex: number; // 1 to 23
  maternalChromosome: ChromosomeState;
  paternalChromosome: ChromosomeState;
  synaptonemalComplex: SynaptonemalComplexState;
  crossovers: CrossoverState[];
  chiasmataCount: number;
  /** In Meiosis I, sister kinetochores co-orient toward the same pole (Monopolar/Syntelic) */
  coOrientation: 'MONOPOLAR' | 'BIPOLAR';
  position: Vector3D;
  rotation: Vector3D;
  alignedAtPlate: boolean;
}

export interface CentrosomeState {
  readonly id: string;
  readonly poleIndex: 0 | 1;
  position: Vector3D;
  centrioleDuplicated: boolean;
  pericentriolarMaterialDensity: number;
  nucleatedMicrotubuleCount: number;
  separationProgress: number;
  /** Human oocytes eliminate centrosomes prenatally; spindle is acentrosomal (Ran-GTP/Aurora A) */
  isAcentrosomalCluster?: boolean;
}

export interface SpindleAssemblyCheckpointState {
  satisfied: boolean;
  unattachedKinetochores: number;
  tenseKinetochores: number;
  lowTensionKinetochores: number;
  totalKinetochores: number;
  mad2ActiveSignaling: boolean;
  mccActive: boolean;
  apcActivated: boolean;
}

export interface ContractileRingState {
  active: boolean;
  furrowDepth: number; // 0.0 to 1.0
  diameter: number;
  rhoAIntensity: number;
  abscissionComplete: boolean;
  /** Male meiosis produces symmetric division; Female oocyte produces asymmetric polar bodies */
  isAsymmetric?: boolean;
}

export interface DaughterCellState {
  readonly id: string;
  readonly cellIndex: number;
  centerPosition: Vector3D;
  metrics: BiologicalMetrics;
  nuclearEnvelopeIntegrity: number;
  chromatinDecondensation: number;
  chromosomeCount: number;
}

export interface HaploidGameteProduct {
  readonly id: string;
  readonly gameteIndex: 0 | 1 | 2 | 3;
  centerPosition: Vector3D;
  metrics: BiologicalMetrics; // n, 23 chr, 23 chrt, 1C
  chromosomeCount: number;
  chromatidCount: number;
  isRecombinant: boolean;
  crossoverSummary: string;
}

// --- PHASE 4: REPRODUCTIVE BIOLOGY DATA STRUCTURES ---

export type FollicleStage = 
  | 'PRIMORDIAL'
  | 'PRIMARY'
  | 'SECONDARY'
  | 'EARLY_ANTRAL'
  | 'GRAAFIAN_PREOVULATORY';

export interface FollicleHierarchyState {
  stage: FollicleStage;
  diameterMicrons: number;
  thecaInternaLayers: number;
  thecaExternaCondensed: boolean;
  granulosaLayers: number;
  antrumVolumeMicrons3: number;
  cumulusOophorusFormed: boolean;
  coronaRadiataAttached: boolean;
  zonaPellucidaThicknessMicrons: number;
  oocyteDiameterMicrons: number;
}

export type SeminiferousCompartment = 
  | 'BASAL' 
  | 'BLOOD_TESTIS_BARRIER' 
  | 'ADLUMINAL' 
  | 'LUMEN';

export interface SeminiferousTubuleState {
  activeCompartment: SeminiferousCompartment;
  btbTightJunctionsIntact: boolean;
  sertoliNurseCellsActive: boolean;
  adluminalImmunoprivilege: boolean;
  leydigTestosteroneLevel: number; // 0.0 to 1.0
}

export interface PolarBodyState {
  readonly id: 'polar_body_1' | 'polar_body_2';
  parentCellId: string;
  metrics: BiologicalMetrics;
  chromosomeCount: number;
  chromatidCount: number;
  dnaContent: string;
  extruded: boolean;
  degenerating: boolean;
  position: Vector3D;
}

export interface PronuclearState {
  femalePronucleus: {
    id: string;
    position: Vector3D;
    chromosomeCount: 23;
    decondensed: boolean;
    envelopeFormed: boolean;
  };
  malePronucleus: {
    id: string;
    position: Vector3D;
    chromosomeCount: 23;
    protaminesReplacedWithHistones: boolean;
    decondensed: boolean;
    envelopeFormed: boolean;
  };
  syngamyComplete: boolean;
}

export interface SpermMorphologyState {
  head: {
    acrosomeIntegrity: number; // 0.0 to 1.0
    nuclearCondensation: number; // 0.0 to 1.0
    protamineRatio: number; // 0.85 to 0.95
    retainedHistoneRatio: number; // 0.05 to 0.15
  };
  neck: {
    centriolePresent: boolean;
  };
  midpiece: {
    mitochondrialSheathFormed: boolean;
    atpProductionActive: boolean;
  };
  principalPiece: {
    axonemeFormed: boolean; // 9+2 arrangement
    fibrousSheathIntegrity: number;
  };
  endPiece: {
    formed: boolean;
  };
  flagellarBendingAngle: number; // Animated sinusoidal angle
}

export interface LhSurgeCascadeState {
  lhSurgePresent: boolean;
  muralGranulosaEgfSignaling: boolean;
  npr2Dephosphorylated: boolean;
  gapJunctionsClosed: boolean;
  cgmpConcentration: number; // 1.0 (high/dormant) -> 0.0 (resumption)
  pde3aActive: boolean;
  campConcentration: number; // 1.0 (high/arrest) -> 0.0 (resumption)
  mpfActive: boolean;
  gvbdOccurred: boolean;
}

export interface CalciumOscillationState {
  active: boolean;
  plczDelivered: boolean;
  oscillationCount: number;
  currentCytosolicCaLevel: number; // 0.0 (baseline) to 1.0 (peak spike)
  emi2Degraded: boolean;
  apcActivated: boolean;
}

export type ZoomLevelSemantic = 
  | 'L0_HUMAN_BODY'
  | 'L1_REPRODUCTIVE_SYSTEM'
  | 'L2_ORGAN_OVARY_TESTIS'
  | 'L3_TISSUE_CORTEX_TUBULE'
  | 'L4_NICHE_FOLLICLE_SERTOLI'
  | 'L5_CELL_GERM'
  | 'L6_NUCLEUS_SPINDLE'
  | 'L7_CHROMOSOME_BIVALENT'
  | 'L8_CHROMATID_CENTROMERE'
  | 'L9_KINETOCHORE_COHESIN'
  | 'L10_MACROMOLECULAR_SC_ACROSOME'
  | 'L11_MOLECULAR_MACHINERY';

export interface AnatomicalScaleContext {
  level: ZoomLevelSemantic;
  organSystem: 'FEMALE_REPRODUCTIVE' | 'MALE_REPRODUCTIVE' | 'SOMATIC';
  locationPath: string[];
  activeCellType: string;
  developmentalAge: string;
  humanTimeScaleDescription: string;
}

export type EvidenceConfidence = 
  | 'CONFIRMED'
  | 'STRONGLY_SUPPORTED'
  | 'ACTIVE_RESEARCH_AREA'
  | 'SIMPLIFIED_MODEL'
  | 'UNKNOWN';

export type SpeciesDerivation = 
  | 'HUMAN_DIRECT'
  | 'MOUSE_DERIVED'
  | 'OTHER_MODEL_ORGANISM'
  | 'GENERALIZED_EUKARYOTIC';

export interface EvidenceProvenanceRecord {
  claimId: string;
  topic: string;
  confidence: EvidenceConfidence;
  species: SpeciesDerivation;
  description: string;
  citation: string;
}

export interface BiologicalEvent {
  readonly id: string;
  readonly eventCode: string;
  readonly name: string;
  readonly simTimeSeconds: number;
  readonly phase: SimulationPhase;
  readonly description: string;
  readonly affectedEntityIds: string[];
}

export interface EducationalPhaseMetadata {
  readonly stage: SimulationPhase;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly keyStructures: string[];
  readonly whyItMatters: string;
  readonly molecularMilestone: string;
  readonly comparisonWithMitosis?: string;
  readonly anatomicalLocation?: string;
  readonly humanAgeTimeframe?: string;
}

export interface VisualizationLayerConfig {
  cellCortex: boolean;
  nuclearEnvelope: boolean;
  chromatin: boolean;
  chromosomes: boolean;
  bivalents: boolean;
  synaptonemalComplex: boolean;
  crossovers: boolean;
  spindleApparatus: boolean;
  astralMicrotubules: boolean;
  interpolarMicrotubules: boolean;
  kinetochoreMicrotubules: boolean;
  kinetochores: boolean;
  cohesinRings: boolean;
  checkpointSignals: boolean;
  contractileRing: boolean;
  // Phase 4 layers
  follicleStructure: boolean;
  bloodTestisBarrier: boolean;
  polarBodies: boolean;
  calciumWaves: boolean;
  spermAxoneme: boolean;
}

export interface CellStateSnapshot {
  readonly tick: number;
  readonly biologicalTimeSeconds: number;
  readonly process: BiologicalProcess;
  readonly phase: SimulationPhase;
  readonly phaseProgress: number;
  readonly metrics: BiologicalMetrics;
  readonly cohesinState: CohesinState;
  readonly nuclearEnvelopeIntegrity: number;
  readonly nucleolusIntegrity: number;
  readonly chromatinCondensation: number;
  readonly centrosomes: [CentrosomeState, CentrosomeState];
  readonly chromosomes: ChromosomeState[];
  /** 23 Bivalents present during Meiosis I Prophase I & Metaphase I */
  readonly bivalents?: BivalentState[];
  readonly spindleAssemblyCheckpoint: SpindleAssemblyCheckpointState;
  readonly contractileRing: ContractileRingState;
  readonly daughterCells?: DaughterCellState[];
  readonly haploidGametes?: HaploidGameteProduct[];
  readonly activeScenario: FailureScenario;
  readonly recentEvents: BiologicalEvent[];

  // Phase 4: Reproductive biology & anatomical state
  readonly anatomicalContext?: AnatomicalScaleContext;
  readonly follicle?: FollicleHierarchyState;
  readonly seminiferousTubule?: SeminiferousTubuleState;
  readonly polarBodies?: PolarBodyState[];
  readonly pronuclei?: PronuclearState;
  readonly spermMorphology?: SpermMorphologyState;
  readonly lhSurgeCascade?: LhSurgeCascadeState;
  readonly calciumOscillation?: CalciumOscillationState;
  readonly oocyteSpindleCorticalOffset?: Vector3D;
  readonly developmentalAgeYears?: number;
}
