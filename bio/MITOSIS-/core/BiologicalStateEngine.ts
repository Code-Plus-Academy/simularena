/**
 * CANONICAL BIOLOGICAL STATE ENGINE (UNIFIED MITOSIS & MEIOSIS PLATFORM)
 * 
 * Central deterministic simulation platform supporting:
 * 1. Mitosis (8 stages: G2 -> Daughter G1)
 * 2. Meiosis (15 stages: Premeiotic G1 -> 4 Haploid Products)
 * 
 * Enforces biological invariants, distinguishes Homolog vs Sister relationships,
 * models Prophase I (Leptotene, Zygotene, Pachytene, Diplotene, Diakinesis),
 * synaptonemal complex progressive zippering, deterministic crossover resolution,
 * two-step cohesin cleavage (arm REC8 vs centromeric REC8), reductional vs equational division,
 * interkinesis replication lock, and memory-optimized keyframe snapshotting.
 */

import type {
  BiologicalProcess,
  SimulationPhase,
  MitosisPhase,
  MeiosisPhase,
  OogenesisPhase,
  SpermatogenesisPhase,
  BiologicalMetrics,
  CohesinState,
  ChromosomeState,
  ChromatidState,
  CentrosomeState,
  SpindleAssemblyCheckpointState,
  ContractileRingState,
  DaughterCellState,
  HaploidGameteProduct,
  BivalentState,
  SynaptonemalComplexState,
  CrossoverState,
  BiologicalEvent,
  CellStateSnapshot,
  FailureScenario,
  Vector3D,
  FollicleHierarchyState,
  SeminiferousTubuleState,
  PolarBodyState,
  PronuclearState,
  SpermMorphologyState,
  LhSurgeCascadeState,
  CalciumOscillationState,
  AnatomicalScaleContext,
  ZoomLevelSemantic
} from './types.ts';
import { getActiveMicroEvent } from './presentationState.ts';

export type StateChangeListener = (snapshot: CellStateSnapshot) => void;
export type BiologicalEventListener = (event: BiologicalEvent) => void;

export class BiologicalStateEngine {
  private currentProcess: BiologicalProcess = 'MITOSIS';
  private currentPhase: SimulationPhase = 'INTERPHASE_G2';
  private phaseProgress: number = 0.0;
  private tickCount: number = 0;
  private biologicalTimeSeconds: number = 0;

  // Invariant-tracked metrics (Strictly decoupled)
  private metrics: BiologicalMetrics = {
    ploidy: '2n',
    chromosomeCount: 46,
    chromatidCount: 92,
    dnaContent: '4C'
  };

  private cohesinState: CohesinState = 'INTACT';
  private armCohesinCleaved: boolean = false;
  private centromericCohesinProtected: boolean = true;
  private centromericCohesinCleaved: boolean = false;

  private nuclearEnvelopeIntegrity: number = 1.0;
  private nucleolusIntegrity: number = 1.0;
  private chromatinCondensation: number = 0.05;

  private contractileRing: ContractileRingState = {
    active: false,
    furrowDepth: 0.0,
    diameter: 18.0,
    rhoAIntensity: 0.0,
    abscissionComplete: false,
    isAsymmetric: false
  };

  private centrosomes: [CentrosomeState, CentrosomeState] = [
    {
      id: 'centrosome_pole_north',
      poleIndex: 0,
      position: { x: 0, y: 8.5, z: 0 },
      centrioleDuplicated: true,
      pericentriolarMaterialDensity: 0.5,
      nucleatedMicrotubuleCount: 40,
      separationProgress: 0.0
    },
    {
      id: 'centrosome_pole_south',
      poleIndex: 1,
      position: { x: 0, y: -8.5, z: 0 },
      centrioleDuplicated: true,
      pericentriolarMaterialDensity: 0.5,
      nucleatedMicrotubuleCount: 40,
      separationProgress: 0.0
    }
  ];

  // 46 Chromosomes Map (23 Maternal + 23 Paternal)
  private chromosomes: Map<string, ChromosomeState> = new Map();

  // 23 Bivalents Map (Meiosis Prophase I & Metaphase I)
  private bivalents: Map<string, BivalentState> = new Map();

  // Cellular division products
  private daughterCells?: DaughterCellState[];
  private haploidGametes?: HaploidGameteProduct[];

  // Phase 4: Reproductive biology & anatomical state
  private anatomicalContext: AnatomicalScaleContext = {
    level: 'L5_CELL_GERM',
    organSystem: 'SOMATIC',
    locationPath: ['Human Body', 'Cellular Space'],
    activeCellType: 'Somatic Cell',
    developmentalAge: 'Adult',
    humanTimeScaleDescription: 'Standard Mitotic Cycle (~24 hours)'
  };
  private follicleState?: FollicleHierarchyState;
  private seminiferousTubuleState?: SeminiferousTubuleState;
  private polarBodies?: PolarBodyState[];
  private pronuclei?: PronuclearState;
  private spermMorphology?: SpermMorphologyState;
  private lhSurgeCascade?: LhSurgeCascadeState;
  private calciumOscillation?: CalciumOscillationState;
  private oocyteSpindleCorticalOffset?: Vector3D;
  private developmentalAgeYears?: number;

  private spindleAssemblyCheckpoint: SpindleAssemblyCheckpointState = {
    satisfied: false,
    unattachedKinetochores: 92,
    tenseKinetochores: 0,
    lowTensionKinetochores: 92,
    totalKinetochores: 92,
    mad2ActiveSignaling: true,
    mccActive: true,
    apcActivated: false
  };

  private activeScenario: FailureScenario = 'NONE';
  private randomSeed: number = 12345;
  private recentEvents: BiologicalEvent[] = [];
  private stateListeners: Set<StateChangeListener> = new Set();
  private eventListeners: Set<BiologicalEventListener> = new Set();

  // Optimized Snapshot Buffer: Keyframes + Sparse History
  private keyframeSnapshots: Map<number, CellStateSnapshot> = new Map();
  private keyframeInterval: number = 10;

  constructor(processOrPhase?: BiologicalProcess | SimulationPhase, initialPhase?: SimulationPhase, seed: number = 12345) {
    this.randomSeed = seed;

    const meioticPhases: string[] = [
      'PREMEIOTIC_G1', 'PREMEIOTIC_S', 'LEPTOTENE', 'ZYGOTENE', 'PACHYTENE',
      'DIPLOTENE', 'DIAKINESIS', 'METAPHASE_I', 'ANAPHASE_I',
      'TELOPHASE_I_CYTOKINESIS_I', 'INTERKINESIS', 'PROPHASE_II',
      'METAPHASE_II', 'ANAPHASE_II', 'TELOPHASE_II_CYTOKINESIS_II',
      'FOUR_HAPLOID_PRODUCTS'
    ];
    const oogenesisPhases: string[] = [
      'OOGONIA_EXPANSION', 'DICTYATE_ARREST', 'FOLLICULAR_RECRUITMENT',
      'LH_SURGE_RESUMPTION', 'GERMINAL_VESICLE_BREAKDOWN',
      'METAPHASE_I_ACENTROSOMAL', 'FIRST_POLAR_BODY_EXTRUSION',
      'METAPHASE_II_ARREST', 'FERTILIZATION_ACTIVATION',
      'SECOND_POLAR_BODY_EXTRUSION', 'PRONUCLEAR_STAGE_2PN'
    ];
    const spermatogenesisPhases: string[] = [
      'SPERMATOGONIA_STEM_A', 'SPERMATOGONIA_COMMITTED_B',
      'PRIMARY_SPERMATOCYTE_PRELEPTOTENE', 'PRIMARY_SPERMATOCYTE_PROPHASE_I',
      'MEIOSIS_I_SPERMATOCYTE', 'SECONDARY_SPERMATOCYTE',
      'MEIOSIS_II_SPERMATOCYTE', 'ROUND_SPERMATID',
      'SPERMIOGENESIS_ELONGATION', 'PROTAMINATION_TRANSITION',
      'SPERMATOZOON_RELEASE'
    ];

    if (processOrPhase === 'OOGENESIS' || (typeof processOrPhase === 'string' && oogenesisPhases.includes(processOrPhase))) {
      this.currentProcess = 'OOGENESIS';
      this.initializeGenomeForPhase(initialPhase || (oogenesisPhases.includes(processOrPhase) ? processOrPhase as SimulationPhase : 'DICTYATE_ARREST'));
    } else if (processOrPhase === 'SPERMATOGENESIS' || (typeof processOrPhase === 'string' && spermatogenesisPhases.includes(processOrPhase))) {
      this.currentProcess = 'SPERMATOGENESIS';
      this.initializeGenomeForPhase(initialPhase || (spermatogenesisPhases.includes(processOrPhase) ? processOrPhase as SimulationPhase : 'SPERMATOGONIA_STEM_A'));
    } else if (processOrPhase === 'MEIOSIS' || (typeof processOrPhase === 'string' && meioticPhases.includes(processOrPhase))) {
      this.currentProcess = 'MEIOSIS';
      this.initializeGenomeForPhase(initialPhase || (meioticPhases.includes(processOrPhase) ? processOrPhase as SimulationPhase : 'PREMEIOTIC_G1'));
    } else if (processOrPhase === 'MITOSIS') {
      this.currentProcess = 'MITOSIS';
      this.initializeGenomeForPhase(initialPhase || 'INTERPHASE_G2');
    } else if (typeof processOrPhase === 'string') {
      this.currentProcess = 'MITOSIS';
      this.initializeGenomeForPhase(processOrPhase as SimulationPhase);
    } else {
      this.currentProcess = 'MITOSIS';
      this.initializeGenomeForPhase('INTERPHASE_G2');
    }

    this.saveSnapshot(true);
  }

  // Pseudo-random number generator for deterministic recombination
  private seededRandom(): number {
    const x = Math.sin(this.randomSeed++) * 10000;
    return x - Math.floor(x);
  }

  public setRandomSeed(seed: number): void {
    this.randomSeed = seed;
  }

  public getProcess(): BiologicalProcess {
    return this.currentProcess;
  }

  public setProcess(process: BiologicalProcess, phase?: SimulationPhase): void {
    this.currentProcess = process;
    let defaultPhase: SimulationPhase = 'INTERPHASE_G2';
    if (process === 'MEIOSIS') defaultPhase = 'PREMEIOTIC_G1';
    else if (process === 'OOGENESIS') defaultPhase = 'DICTYATE_ARREST';
    else if (process === 'SPERMATOGENESIS') defaultPhase = 'SPERMATOGONIA_STEM_A';
    this.initializeGenomeForPhase(phase || defaultPhase);
  }

  public resetTimeline(): void {
    this.tickCount = 0;
    this.biologicalTimeSeconds = 0;
    this.keyframeSnapshots.clear();
  }

  /**
   * Initializes genome and metrics for either Mitosis or Meiosis phases
   */
  public initializeGenomeForPhase(phase: SimulationPhase): void {
    const oogenesisPhases: string[] = [
      'OOGONIA_EXPANSION', 'DICTYATE_ARREST', 'FOLLICULAR_RECRUITMENT',
      'LH_SURGE_RESUMPTION', 'GERMINAL_VESICLE_BREAKDOWN',
      'METAPHASE_I_ACENTROSOMAL', 'FIRST_POLAR_BODY_EXTRUSION',
      'METAPHASE_II_ARREST', 'FERTILIZATION_ACTIVATION',
      'SECOND_POLAR_BODY_EXTRUSION', 'PRONUCLEAR_STAGE_2PN'
    ];
    const spermatogenesisPhases: string[] = [
      'SPERMATOGONIA_STEM_A', 'SPERMATOGONIA_COMMITTED_B',
      'PRIMARY_SPERMATOCYTE_PRELEPTOTENE', 'PRIMARY_SPERMATOCYTE_PROPHASE_I',
      'MEIOSIS_I_SPERMATOCYTE', 'SECONDARY_SPERMATOCYTE',
      'MEIOSIS_II_SPERMATOCYTE', 'ROUND_SPERMATID',
      'SPERMIOGENESIS_ELONGATION', 'PROTAMINATION_TRANSITION',
      'SPERMATOZOON_RELEASE'
    ];
    const meioticPhases: string[] = [
      'PREMEIOTIC_G1', 'PREMEIOTIC_S', 'LEPTOTENE', 'ZYGOTENE', 'PACHYTENE',
      'DIPLOTENE', 'DIAKINESIS', 'METAPHASE_I', 'ANAPHASE_I',
      'TELOPHASE_I_CYTOKINESIS_I', 'INTERKINESIS', 'PROPHASE_II',
      'METAPHASE_II', 'ANAPHASE_II', 'TELOPHASE_II_CYTOKINESIS_II',
      'FOUR_HAPLOID_PRODUCTS'
    ];

    if (oogenesisPhases.includes(phase)) {
      this.currentProcess = 'OOGENESIS';
    } else if (spermatogenesisPhases.includes(phase)) {
      this.currentProcess = 'SPERMATOGENESIS';
    } else if (meioticPhases.includes(phase)) {
      this.currentProcess = 'MEIOSIS';
    } else {
      this.currentProcess = 'MITOSIS';
    }

    this.currentPhase = phase;
    this.phaseProgress = 0.0;
    this.chromosomes.clear();
    this.bivalents.clear();
    this.daughterCells = undefined;
    this.haploidGametes = undefined;
    this.polarBodies = undefined;
    this.pronuclei = undefined;
    this.spermMorphology = undefined;
    this.follicleState = undefined;
    this.seminiferousTubuleState = undefined;
    this.lhSurgeCascade = undefined;
    this.calciumOscillation = undefined;
    this.oocyteSpindleCorticalOffset = undefined;

    if (this.currentProcess === 'OOGENESIS') {
      this.initOogenesisPhase(phase as OogenesisPhase);
    } else if (this.currentProcess === 'SPERMATOGENESIS') {
      this.initSpermatogenesisPhase(phase as SpermatogenesisPhase);
    } else if (this.currentProcess === 'MITOSIS') {
      this.initMitosisPhase(phase as MitosisPhase);
    } else {
      this.initMeiosisPhase(phase as MeiosisPhase);
    }

    this.evaluateSAC();
    this.saveSnapshot(true);
    this.emitStateChange();
  }

  // --- MITOSIS INITIALIZATION ---
  private initMitosisPhase(phase: MitosisPhase): void {
    let chromatidCounter = 1;

    if (phase === 'DAUGHTER_G1') {
      this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 46, dnaContent: '2C' };
      this.nuclearEnvelopeIntegrity = 1.0;
      this.nucleolusIntegrity = 1.0;
      this.chromatinCondensation = 0.1;
      this.cohesinState = 'CLEAVED_BY_SEPARASE';
      this.daughterCells = [
        {
          id: 'daughter_cell_north',
          cellIndex: 0,
          centerPosition: { x: 0, y: 14.0, z: 0 },
          metrics: { ploidy: '2n', chromosomeCount: 46, chromatidCount: 46, dnaContent: '2C' },
          nuclearEnvelopeIntegrity: 1.0,
          chromatinDecondensation: 0.9,
          chromosomeCount: 46
        },
        {
          id: 'daughter_cell_south',
          cellIndex: 1,
          centerPosition: { x: 0, y: -14.0, z: 0 },
          metrics: { ploidy: '2n', chromosomeCount: 46, chromatidCount: 46, dnaContent: '2C' },
          nuclearEnvelopeIntegrity: 1.0,
          chromatinDecondensation: 0.9,
          chromosomeCount: 46
        }
      ];
      return;
    }

    const isPostCleavage = (phase === 'ANAPHASE_A' || phase === 'ANAPHASE_B' || phase === 'TELOPHASE' || phase === 'CYTOKINESIS');

    this.metrics = isPostCleavage
      ? { ploidy: '2n', chromosomeCount: 92, chromatidCount: 0, dnaContent: '4C' }
      : { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };

    this.cohesinState = isPostCleavage ? 'CLEAVED_BY_SEPARASE' : 'INTACT';

    for (let pair = 1; pair <= 23; pair++) {
      for (const origin of ['MATERNAL', 'PATERNAL'] as const) {
        const chrId = `chr_${pair}_${origin.toLowerCase()}`;
        const angle = ((pair - 1) / 23) * Math.PI * 2 + (origin === 'PATERNAL' ? 0.15 : 0);
        const radius = 2.0 + (pair % 5) * 1.5;
        let posX = Math.cos(angle) * radius;
        let posZ = Math.sin(angle) * radius;
        let posY = 0;

        if (phase === 'INTERPHASE_G2' || phase === 'PROPHASE') {
          // Strictly confine chromosomes inside the nuclear envelope (radius 7.2)
          const rNuc = 1.0 + (pair % 5) * 0.75; // Max radius 4.0
          posX = Math.cos(angle) * rNuc;
          posZ = Math.sin(angle) * rNuc;
          posY = Math.sin(pair * 2.8) * 2.5; // Max Y +/- 2.5
        }

        const chromatidAId = `chromatid_${chromatidCounter++}`;
        const chromatidBId = `chromatid_${chromatidCounter++}`;

        if (isPostCleavage) {
          const daughterAId = `${chrId}_dA`;
          const daughterBId = `${chrId}_dB`;
          const daughterY = (phase === 'TELOPHASE' || phase === 'CYTOKINESIS') ? 14.0 : 6.0;

          this.chromosomes.set(daughterAId, {
            id: daughterAId,
            pairIndex: pair,
            maternalPaternal: origin,
            isDuplicated: false,
            position: { x: posX, y: daughterY, z: posZ },
            rotation: { x: 0, y: angle, z: 0 },
            condensationLevel: 1.0,
            cohesinBound: false,
            congressionProgress: 1.0,
            centromere: { id: `centromere_${daughterAId}`, position: { x: posX, y: daughterY, z: posZ }, cohesinRingsIntact: false },
            chromatids: [{
              id: chromatidAId,
              chromosomeId: daughterAId,
              chromatidIndex: 0,
              colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB',
              relativeOffset: { x: 0, y: 0, z: 0 },
              kinetochore: {
                id: `kt_${chromatidAId}`,
                parentChromatidId: chromatidAId,
                attachmentStatus: 'AMPHOTELIC',
                attachedMicrotubuleIds: [`kmt_north_${chromatidAId}`],
                tensionRatio: 0.95,
                mad2Status: 'DEPLETED',
                localNormal: { x: 0, y: 1.0, z: 0 }
              }
            }]
          });

          this.chromosomes.set(daughterBId, {
            id: daughterBId,
            pairIndex: pair,
            maternalPaternal: origin,
            isDuplicated: false,
            position: { x: posX, y: -daughterY, z: posZ },
            rotation: { x: 0, y: angle, z: 0 },
            condensationLevel: 1.0,
            cohesinBound: false,
            congressionProgress: 1.0,
            centromere: { id: `centromere_${daughterBId}`, position: { x: posX, y: -daughterY, z: posZ }, cohesinRingsIntact: false },
            chromatids: [{
              id: chromatidBId,
              chromosomeId: daughterBId,
              chromatidIndex: 1,
              colorHex: origin === 'MATERNAL' ? '#FB7185' : '#60A5FA',
              relativeOffset: { x: 0, y: 0, z: 0 },
              kinetochore: {
                id: `kt_${chromatidBId}`,
                parentChromatidId: chromatidBId,
                attachmentStatus: 'AMPHOTELIC',
                attachedMicrotubuleIds: [`kmt_south_${chromatidBId}`],
                tensionRatio: 0.95,
                mad2Status: 'DEPLETED',
                localNormal: { x: 0, y: -1.0, z: 0 }
              }
            }]
          });
        } else {
          this.chromosomes.set(chrId, {
            id: chrId,
            pairIndex: pair,
            maternalPaternal: origin,
            isDuplicated: true,
            position: { x: posX, y: posY, z: posZ },
            rotation: { x: 0, y: angle, z: 0 },
            condensationLevel: phase === 'METAPHASE' ? 1.0 : 0.6,
            cohesinBound: true,
            congressionProgress: phase === 'METAPHASE' ? 1.0 : 0.0,
            centromere: { id: `centromere_${chrId}`, position: { x: posX, y: posY, z: posZ }, cohesinRingsIntact: true },
            chromatids: [
              {
                id: chromatidAId,
                chromosomeId: chrId,
                chromatidIndex: 0,
                colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB',
                relativeOffset: { x: 0, y: 0.35, z: 0 },
                kinetochore: {
                  id: `kt_${chromatidAId}`,
                  parentChromatidId: chromatidAId,
                  attachmentStatus: phase === 'METAPHASE' ? 'AMPHOTELIC' : 'UNATTACHED',
                  attachedMicrotubuleIds: phase === 'METAPHASE' ? [`kmt_north_${chromatidAId}`] : [],
                  tensionRatio: phase === 'METAPHASE' ? 0.95 : 0.0,
                  mad2Status: phase === 'METAPHASE' ? 'DEPLETED' : 'RECRUITED',
                  localNormal: { x: 0, y: 1.0, z: 0 }
                }
              },
              {
                id: chromatidBId,
                chromosomeId: chrId,
                chromatidIndex: 1,
                colorHex: origin === 'MATERNAL' ? '#FB7185' : '#60A5FA',
                relativeOffset: { x: 0, y: -0.35, z: 0 },
                kinetochore: {
                  id: `kt_${chromatidBId}`,
                  parentChromatidId: chromatidBId,
                  attachmentStatus: phase === 'METAPHASE' ? 'AMPHOTELIC' : 'UNATTACHED',
                  attachedMicrotubuleIds: phase === 'METAPHASE' ? [`kmt_south_${chromatidBId}`] : [],
                  tensionRatio: phase === 'METAPHASE' ? 0.95 : 0.0,
                  mad2Status: phase === 'METAPHASE' ? 'DEPLETED' : 'RECRUITED',
                  localNormal: { x: 0, y: -1.0, z: 0 }
                }
              }
            ]
          });
        }
      }
    }
  }

  // --- MEIOSIS INITIALIZATION ---
  private initMeiosisPhase(phase: MeiosisPhase): void {
    // 1. Establish Canonical Biological Metrics
    switch (phase) {
      case 'PREMEIOTIC_G1':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 46, dnaContent: '2C' };
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 1.0;
        this.chromatinCondensation = 0.05;
        this.cohesinState = 'INTACT';
        this.armCohesinCleaved = false;
        this.centromericCohesinProtected = true;
        this.centromericCohesinCleaved = false;
        break;

      case 'PREMEIOTIC_S':
      case 'LEPTOTENE':
      case 'ZYGOTENE':
      case 'PACHYTENE':
      case 'DIPLOTENE':
      case 'DIAKINESIS':
      case 'METAPHASE_I':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.armCohesinCleaved = false;
        this.centromericCohesinProtected = true;
        this.centromericCohesinCleaved = false;
        this.cohesinState = 'INTACT';
        break;

      case 'ANAPHASE_I':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.armCohesinCleaved = true; // Arm REC8 cleaved
        this.centromericCohesinProtected = true; // Protected by Sgo1-PP2A
        this.centromericCohesinCleaved = false;
        this.cohesinState = 'ARMS_CLEAVED';
        break;

      case 'TELOPHASE_I_CYTOKINESIS_I':
      case 'INTERKINESIS':
      case 'PROPHASE_II':
      case 'METAPHASE_II':
        // Per daughter cell: haploid n, 23 chromosomes, 46 chromatids, 2C
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' };
        this.armCohesinCleaved = true;
        this.centromericCohesinProtected = (phase !== 'METAPHASE_II');
        this.centromericCohesinCleaved = false;
        this.cohesinState = 'ARMS_CLEAVED';
        this.daughterCells = [
          {
            id: 'meiosis1_daughter_north',
            cellIndex: 0,
            centerPosition: { x: 0, y: 13.0, z: 0 },
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            nuclearEnvelopeIntegrity: 0.8,
            chromatinDecondensation: 0.4,
            chromosomeCount: 23
          },
          {
            id: 'meiosis1_daughter_south',
            cellIndex: 1,
            centerPosition: { x: 0, y: -13.0, z: 0 },
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            nuclearEnvelopeIntegrity: 0.8,
            chromatinDecondensation: 0.4,
            chromosomeCount: 23
          }
        ];
        break;

      case 'ANAPHASE_II':
      case 'TELOPHASE_II_CYTOKINESIS_II':
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.armCohesinCleaved = true;
        this.centromericCohesinProtected = false;
        this.centromericCohesinCleaved = true;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        break;

      case 'FOUR_HAPLOID_PRODUCTS':
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.armCohesinCleaved = true;
        this.centromericCohesinProtected = false;
        this.centromericCohesinCleaved = true;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.haploidGametes = [
          { id: 'gamete_1', gameteIndex: 0, centerPosition: { x: -10, y: 12, z: 0 }, metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' }, chromosomeCount: 23, chromatidCount: 23, isRecombinant: true, crossoverSummary: 'Chr 1, 3, 7 recombinant' },
          { id: 'gamete_2', gameteIndex: 1, centerPosition: { x: 10, y: 12, z: 0 }, metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' }, chromosomeCount: 23, chromatidCount: 23, isRecombinant: true, crossoverSummary: 'Chr 2, 4, 9 recombinant' },
          { id: 'gamete_3', gameteIndex: 2, centerPosition: { x: -10, y: -12, z: 0 }, metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' }, chromosomeCount: 23, chromatidCount: 23, isRecombinant: false, crossoverSummary: 'Parental non-crossover chromatids' },
          { id: 'gamete_4', gameteIndex: 3, centerPosition: { x: 10, y: -12, z: 0 }, metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' }, chromosomeCount: 23, chromatidCount: 23, isRecombinant: true, crossoverSummary: 'Chr 5, 11 recombinant' }
        ];
        return;
    }

    // 2. Build 23 Bivalents / 46 Chromosomes
    let chromatidCounter = 1;
    const isProphaseIorMetI = (
      phase === 'LEPTOTENE' || phase === 'ZYGOTENE' || phase === 'PACHYTENE' || 
      phase === 'DIPLOTENE' || phase === 'DIAKINESIS' || phase === 'METAPHASE_I' ||
      phase === 'ANAPHASE_I'
    );

    for (let pair = 1; pair <= 23; pair++) {
      const matChrId = `chr_${pair}_maternal`;
      const patChrId = `chr_${pair}_paternal`;
      const bivalentId = `bivalent_${pair}`;

      const angle = ((pair - 1) / 23) * Math.PI * 2;
      const radius = 2.5 + (pair % 5) * 1.5;
      const posX = Math.cos(angle) * radius;
      const posZ = Math.sin(angle) * radius;
      const posY = (phase === 'METAPHASE_I') ? 0 : Math.sin(pair * 2.8) * 3.0;

      // Deterministic Crossover generation (1 to 2 crossovers per pair)
      const numCrossovers = (pair % 3 === 0) ? 2 : 1;
      const crossovers: CrossoverState[] = [];
      const matChrtA = `chromatid_${chromatidCounter++}`;
      const matChrtB = `chromatid_${chromatidCounter++}`;
      const patChrtA = `chromatid_${chromatidCounter++}`;
      const patChrtB = `chromatid_${chromatidCounter++}`;

      for (let c = 0; c < numCrossovers; c++) {
        crossovers.push({
          id: `crossover_${pair}_${c}`,
          pairIndex: pair,
          maternalChromatidId: matChrtB,
          paternalChromatidId: patChrtA,
          genomicPosition: 0.45 + c * 0.3,
          exchangeState: (phase === 'PACHYTENE' || phase === 'DIPLOTENE' || phase === 'DIAKINESIS' || phase === 'METAPHASE_I')
            ? 'RESOLVED_CROSSOVER'
            : (phase === 'ZYGOTENE' ? 'STRAND_INVASION' : 'DSB_FORMED'),
          chiasmaVisible: (phase === 'DIPLOTENE' || phase === 'DIAKINESIS' || phase === 'METAPHASE_I')
        });
      }

      // Synaptonemal Complex state based on Prophase I sub-stage
      let scState: SynaptonemalComplexState['state'] = 'ABSENT';
      let zippering = 0.0;
      if (phase === 'ZYGOTENE') {
        scState = 'ZIPPERING';
        zippering = 0.6;
      } else if (phase === 'PACHYTENE') {
        scState = 'FULLY_ASSEMBLED';
        zippering = 1.0;
      } else if (phase === 'DIPLOTENE' || phase === 'DIAKINESIS') {
        scState = 'DISASSEMBLING';
        zippering = 0.1;
      }

      const sc: SynaptonemalComplexState = {
        state: scState,
        zipperingProgress: zippering,
        transverseFilamentDensity: zippering,
        lateralElementIntegrity: (phase === 'LEPTOTENE' || isProphaseIorMetI) ? 1.0 : 0.0,
        centralElementIntegrity: zippering
      };

      // In Meiosis I, sister kinetochores co-orient toward the same pole (Monopolar)
      const isMetI = (phase === 'METAPHASE_I');
      const matPole: 0 | 1 = (pair % 2 === 0) ? 0 : 1; // Independent assortment
      const patPole: 0 | 1 = (matPole === 0) ? 1 : 0;

      const matChr: ChromosomeState = {
        id: matChrId,
        pairIndex: pair,
        maternalPaternal: 'MATERNAL',
        isDuplicated: phase !== 'PREMEIOTIC_G1',
        position: { x: posX, y: isMetI ? 0.45 : posY + 0.35, z: posZ },
        rotation: { x: 0, y: angle, z: 0 },
        condensationLevel: isMetI ? 1.0 : 0.7,
        cohesinBound: !this.armCohesinCleaved,
        congressionProgress: isMetI ? 1.0 : 0.0,
        axisFormed: isProphaseIorMetI,
        homologPartnerId: patChrId,
        centromere: {
          id: `centromere_${matChrId}`,
          position: { x: posX, y: isMetI ? 0.45 : posY + 0.35, z: posZ },
          cohesinRingsIntact: !this.centromericCohesinCleaved,
          sgo1Protected: this.centromericCohesinProtected
        },
        chromatids: [
          {
            id: matChrtA,
            chromosomeId: matChrId,
            chromatidIndex: 0,
            colorHex: '#E11D48',
            relativeOffset: { x: 0, y: 0.3, z: 0 },
            isRecombinant: false,
            kinetochore: {
              id: `kt_${matChrtA}`,
              parentChromatidId: matChrtA,
              attachmentStatus: isMetI ? 'AMPHOTELIC' : 'UNATTACHED',
              attachedMicrotubuleIds: isMetI ? [`kmt_${matPole}_${matChrtA}`] : [],
              tensionRatio: isMetI ? 0.95 : 0.0,
              mad2Status: isMetI ? 'DEPLETED' : 'RECRUITED',
              localNormal: { x: 0, y: matPole === 0 ? 1.0 : -1.0, z: 0 },
              targetPoleIndex: matPole,
              coOrientedWithSister: true
            }
          },
          {
            id: matChrtB,
            chromosomeId: matChrId,
            chromatidIndex: 1,
            colorHex: '#E11D48',
            relativeOffset: { x: 0, y: -0.3, z: 0 },
            isRecombinant: (phase === 'PACHYTENE' || phase === 'DIPLOTENE' || phase === 'DIAKINESIS' || isMetI),
            recombinantColorHex: '#2563EB',
            recombinationBreakpoint: 0.65,
            kinetochore: {
              id: `kt_${matChrtB}`,
              parentChromatidId: matChrtB,
              attachmentStatus: isMetI ? 'AMPHOTELIC' : 'UNATTACHED',
              attachedMicrotubuleIds: isMetI ? [`kmt_${matPole}_${matChrtB}`] : [],
              tensionRatio: isMetI ? 0.95 : 0.0,
              mad2Status: isMetI ? 'DEPLETED' : 'RECRUITED',
              localNormal: { x: 0, y: matPole === 0 ? 1.0 : -1.0, z: 0 },
              targetPoleIndex: matPole,
              coOrientedWithSister: true
            }
          }
        ]
      };

      const patChr: ChromosomeState = {
        id: patChrId,
        pairIndex: pair,
        maternalPaternal: 'PATERNAL',
        isDuplicated: phase !== 'PREMEIOTIC_G1',
        position: { x: posX, y: isMetI ? -0.45 : posY - 0.35, z: posZ },
        rotation: { x: 0, y: angle, z: 0 },
        condensationLevel: isMetI ? 1.0 : 0.7,
        cohesinBound: !this.armCohesinCleaved,
        congressionProgress: isMetI ? 1.0 : 0.0,
        axisFormed: isProphaseIorMetI,
        homologPartnerId: matChrId,
        centromere: {
          id: `centromere_${patChrId}`,
          position: { x: posX, y: isMetI ? -0.45 : posY - 0.35, z: posZ },
          cohesinRingsIntact: !this.centromericCohesinCleaved,
          sgo1Protected: this.centromericCohesinProtected
        },
        chromatids: [
          {
            id: patChrtA,
            chromosomeId: patChrId,
            chromatidIndex: 0,
            colorHex: '#2563EB',
            relativeOffset: { x: 0, y: 0.3, z: 0 },
            isRecombinant: (phase === 'PACHYTENE' || phase === 'DIPLOTENE' || phase === 'DIAKINESIS' || isMetI),
            recombinantColorHex: '#E11D48',
            recombinationBreakpoint: 0.65,
            kinetochore: {
              id: `kt_${patChrtA}`,
              parentChromatidId: patChrtA,
              attachmentStatus: isMetI ? 'AMPHOTELIC' : 'UNATTACHED',
              attachedMicrotubuleIds: isMetI ? [`kmt_${patPole}_${patChrtA}`] : [],
              tensionRatio: isMetI ? 0.95 : 0.0,
              mad2Status: isMetI ? 'DEPLETED' : 'RECRUITED',
              localNormal: { x: 0, y: patPole === 0 ? 1.0 : -1.0, z: 0 },
              targetPoleIndex: patPole,
              coOrientedWithSister: true
            }
          },
          {
            id: patChrtB,
            chromosomeId: patChrId,
            chromatidIndex: 1,
            colorHex: '#2563EB',
            relativeOffset: { x: 0, y: -0.3, z: 0 },
            isRecombinant: false,
            kinetochore: {
              id: `kt_${patChrtB}`,
              parentChromatidId: patChrtB,
              attachmentStatus: isMetI ? 'AMPHOTELIC' : 'UNATTACHED',
              attachedMicrotubuleIds: isMetI ? [`kmt_${patPole}_${patChrtB}`] : [],
              tensionRatio: isMetI ? 0.95 : 0.0,
              mad2Status: isMetI ? 'DEPLETED' : 'RECRUITED',
              localNormal: { x: 0, y: patPole === 0 ? 1.0 : -1.0, z: 0 },
              targetPoleIndex: patPole,
              coOrientedWithSister: true
            }
          }
        ]
      };

      this.chromosomes.set(matChrId, matChr);
      this.chromosomes.set(patChrId, patChr);

      if (isProphaseIorMetI) {
        this.bivalents.set(bivalentId, {
          id: bivalentId,
          pairIndex: pair,
          maternalChromosome: matChr,
          paternalChromosome: patChr,
          synaptonemalComplex: sc,
          crossovers,
          chiasmataCount: numCrossovers,
          coOrientation: 'MONOPOLAR',
          position: { x: posX, y: posY, z: posZ },
          rotation: { x: 0, y: angle, z: 0 },
          alignedAtPlate: isMetI
        });
      }
    }
  }

  // --- OOGENESIS INITIALIZATION ---
  private initOogenesisPhase(phase: OogenesisPhase): void {
    // 1. Centrosome setup: prenatal elimination of centrioles in oocytes
    const isPrenatal = (phase === 'OOGONIA_EXPANSION');
    if (isPrenatal) {
      this.centrosomes = [
        {
          id: 'centrosome_pole_north',
          poleIndex: 0,
          position: { x: 0, y: 8.5, z: 0 },
          centrioleDuplicated: true,
          pericentriolarMaterialDensity: 0.5,
          nucleatedMicrotubuleCount: 40,
          separationProgress: 0.0,
          isAcentrosomalCluster: false
        },
        {
          id: 'centrosome_pole_south',
          poleIndex: 1,
          position: { x: 0, y: -8.5, z: 0 },
          centrioleDuplicated: true,
          pericentriolarMaterialDensity: 0.5,
          nucleatedMicrotubuleCount: 40,
          separationProgress: 0.0,
          isAcentrosomalCluster: false
        }
      ];
    } else {
      // Post-fetal human oocyte: acentrosomal microtubule organizing centers (aMTOCs) driven by Ran-GTP/Aurora A
      this.centrosomes = [
        {
          id: 'oocyte_mtoc_north',
          poleIndex: 0,
          position: { x: 0, y: 2.5, z: 0 },
          centrioleDuplicated: false,
          pericentriolarMaterialDensity: 0.8,
          nucleatedMicrotubuleCount: 50,
          separationProgress: 1.0,
          isAcentrosomalCluster: true
        },
        {
          id: 'oocyte_mtoc_south',
          poleIndex: 1,
          position: { x: 0, y: -2.5, z: 0 },
          centrioleDuplicated: false,
          pericentriolarMaterialDensity: 0.8,
          nucleatedMicrotubuleCount: 50,
          separationProgress: 1.0,
          isAcentrosomalCluster: true
        }
      ];
    }

    // Cortical spindle offset (Formin-2/Spire actin migration toward cortex)
    const isCorticalSpindle = (
      phase === 'METAPHASE_I_ACENTROSOMAL' ||
      phase === 'FIRST_POLAR_BODY_EXTRUSION' ||
      phase === 'METAPHASE_II_ARREST' ||
      phase === 'FERTILIZATION_ACTIVATION' ||
      phase === 'SECOND_POLAR_BODY_EXTRUSION'
    );
    this.oocyteSpindleCorticalOffset = isCorticalSpindle ? { x: 0, y: 7.2, z: 0 } : undefined;

    // 2. Metrics & Specialized Structures
    switch (phase) {
      case 'OOGONIA_EXPANSION':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 46, dnaContent: '2C' };
        this.developmentalAgeYears = -0.5; // Fetal 4 months
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 1.0;
        this.chromatinCondensation = 0.15;
        this.cohesinState = 'INTACT';
        this.anatomicalContext = {
          level: 'L3_TISSUE_CORTEX_TUBULE',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Pelvic Cavity', 'Fetal Ovary', 'Ovarian Cortex'],
          activeCellType: 'Oogonium',
          developmentalAge: 'Fetal 4 Months',
          humanTimeScaleDescription: 'Mitotic Proliferation (2-5 Months Gestation, ~7M germ cells)'
        };
        break;

      case 'DICTYATE_ARREST':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.developmentalAgeYears = this.developmentalAgeYears ?? 25.0; // 12-50 year duration
        this.nuclearEnvelopeIntegrity = 1.0; // Germinal Vesicle (GV) intact
        this.nucleolusIntegrity = 1.0; // Dense GV nucleolus
        this.chromatinCondensation = 0.05; // Decondensed for maternal RNA accumulation
        this.cohesinState = 'INTACT';
        this.follicleState = {
          stage: 'PRIMORDIAL',
          diameterMicrons: 35,
          thecaInternaLayers: 0,
          thecaExternaCondensed: false,
          granulosaLayers: 1,
          antrumVolumeMicrons3: 0,
          cumulusOophorusFormed: false,
          coronaRadiataAttached: false,
          zonaPellucidaThicknessMicrons: 0,
          oocyteDiameterMicrons: 35
        };
        this.lhSurgeCascade = {
          lhSurgePresent: false,
          muralGranulosaEgfSignaling: false,
          npr2Dephosphorylated: false,
          gapJunctionsClosed: false,
          cgmpConcentration: 1.0,
          pde3aActive: false,
          campConcentration: 1.0,
          mpfActive: false,
          gvbdOccurred: false
        };
        this.anatomicalContext = {
          level: 'L4_NICHE_FOLLICLE_SERTOLI',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Pelvic Cavity', 'Adult Ovary', 'Ovarian Cortex', 'Primordial Follicle'],
          activeCellType: 'Primary Oocyte in Dictyate Arrest',
          developmentalAge: `${this.developmentalAgeYears.toFixed(0)} Years`,
          humanTimeScaleDescription: `Dormant in Dictyate Arrest for ${this.developmentalAgeYears.toFixed(0)} Years (GV intact)`
        };
        break;

      case 'FOLLICULAR_RECRUITMENT':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.developmentalAgeYears = this.developmentalAgeYears ?? 25.0;
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 1.0;
        this.chromatinCondensation = 0.1;
        this.cohesinState = 'INTACT';
        this.follicleState = {
          stage: 'GRAAFIAN_PREOVULATORY',
          diameterMicrons: 18000,
          thecaInternaLayers: 4,
          thecaExternaCondensed: true,
          granulosaLayers: 8,
          antrumVolumeMicrons3: 3500000,
          cumulusOophorusFormed: true,
          coronaRadiataAttached: true,
          zonaPellucidaThicknessMicrons: 15,
          oocyteDiameterMicrons: 120
        };
        this.lhSurgeCascade = {
          lhSurgePresent: false,
          muralGranulosaEgfSignaling: false,
          npr2Dephosphorylated: false,
          gapJunctionsClosed: false,
          cgmpConcentration: 1.0,
          pde3aActive: false,
          campConcentration: 1.0,
          mpfActive: false,
          gvbdOccurred: false
        };
        this.anatomicalContext = {
          level: 'L4_NICHE_FOLLICLE_SERTOLI',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Pelvic Cavity', 'Adult Ovary', 'Graafian Follicle', 'Cumulus Oophorus'],
          activeCellType: 'Fully Grown Primary Oocyte',
          developmentalAge: `${this.developmentalAgeYears.toFixed(0)} Years`,
          humanTimeScaleDescription: 'Follicular Growth (~85 Days Recruitment to Preovulatory)'
        };
        break;

      case 'LH_SURGE_RESUMPTION':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.developmentalAgeYears = this.developmentalAgeYears ?? 25.0;
        this.nuclearEnvelopeIntegrity = 0.7;
        this.nucleolusIntegrity = 0.5;
        this.chromatinCondensation = 0.4;
        this.cohesinState = 'INTACT';
        this.follicleState = {
          stage: 'GRAAFIAN_PREOVULATORY',
          diameterMicrons: 20000,
          thecaInternaLayers: 4,
          thecaExternaCondensed: true,
          granulosaLayers: 8,
          antrumVolumeMicrons3: 4000000,
          cumulusOophorusFormed: true,
          coronaRadiataAttached: true,
          zonaPellucidaThicknessMicrons: 15,
          oocyteDiameterMicrons: 120
        };
        this.lhSurgeCascade = {
          lhSurgePresent: false,
          muralGranulosaEgfSignaling: false,
          npr2Dephosphorylated: false,
          gapJunctionsClosed: false,
          cgmpConcentration: 1.0,
          pde3aActive: false,
          campConcentration: 1.0,
          mpfActive: false,
          gvbdOccurred: false
        };
        this.anatomicalContext = {
          level: 'L4_NICHE_FOLLICLE_SERTOLI',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Pelvic Cavity', 'Adult Ovary', 'Preovulatory Follicle'],
          activeCellType: 'Primary Oocyte Resuming Meiosis',
          developmentalAge: `${this.developmentalAgeYears.toFixed(0)} Years`,
          humanTimeScaleDescription: 'Mid-Cycle LH Surge Paracrine Signaling (~36 Hours to Ovulation)'
        };
        break;

      case 'GERMINAL_VESICLE_BREAKDOWN':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.developmentalAgeYears = this.developmentalAgeYears ?? 25.0;
        this.nuclearEnvelopeIntegrity = 0.0; // GVBD complete
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.85;
        this.cohesinState = 'INTACT';
        this.lhSurgeCascade = {
          lhSurgePresent: true,
          muralGranulosaEgfSignaling: true,
          npr2Dephosphorylated: true,
          gapJunctionsClosed: true,
          cgmpConcentration: 0.05,
          pde3aActive: true,
          campConcentration: 0.05,
          mpfActive: true,
          gvbdOccurred: true
        };
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Pelvic Cavity', 'Adult Ovary', 'Follicle Antrum', 'Germinal Oocyte'],
          activeCellType: 'Maturing Primary Oocyte (GVBD)',
          developmentalAge: `${this.developmentalAgeYears.toFixed(0)} Years`,
          humanTimeScaleDescription: 'Germinal Vesicle Breakdown (GVBD)'
        };
        break;

      case 'METAPHASE_I_ACENTROSOMAL':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.nuclearEnvelopeIntegrity = 0.0;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 1.0;
        this.cohesinState = 'INTACT';
        this.armCohesinCleaved = false;
        this.centromericCohesinProtected = true;
        this.centromericCohesinCleaved = false;
        this.anatomicalContext = {
          level: 'L6_NUCLEUS_SPINDLE',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Pelvic Cavity', 'Adult Ovary', 'Preovulatory Follicle', 'Cortical Spindle'],
          activeCellType: 'Primary Oocyte in Metaphase I',
          developmentalAge: `${(this.developmentalAgeYears ?? 25).toFixed(0)} Years`,
          humanTimeScaleDescription: 'Acentrosomal Spindle Aligned at Cortex'
        };
        break;

      case 'FIRST_POLAR_BODY_EXTRUSION':
        // Secondary oocyte retains >95% cytoplasm, extrudes First Polar Body (PB1)
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' };
        this.nuclearEnvelopeIntegrity = 0.0;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.9;
        this.armCohesinCleaved = true;
        this.centromericCohesinProtected = true;
        this.centromericCohesinCleaved = false;
        this.cohesinState = 'ARMS_CLEAVED';
        this.contractileRing = {
          active: true,
          furrowDepth: 1.0,
          diameter: 4.0,
          rhoAIntensity: 0.95,
          abscissionComplete: true,
          isAsymmetric: true
        };
        this.polarBodies = [
          {
            id: 'polar_body_1',
            parentCellId: 'secondary_oocyte',
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            chromosomeCount: 23,
            chromatidCount: 46,
            dnaContent: '2C',
            extruded: true,
            degenerating: false,
            position: { x: 0, y: 9.5, z: 0 }
          }
        ];
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Pelvic Cavity', 'Adult Ovary', 'Preovulatory Follicle', 'Perivitelline Space'],
          activeCellType: 'Secondary Oocyte & First Polar Body',
          developmentalAge: `${(this.developmentalAgeYears ?? 25).toFixed(0)} Years`,
          humanTimeScaleDescription: 'Asymmetric Cytokinesis I Extruding PB1'
        };
        break;

      case 'METAPHASE_II_ARREST':
        // Secondary oocyte arrested at Metaphase II by Cytostatic Factor (CSF / Emi2 / APC/C inhibition)
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' };
        this.nuclearEnvelopeIntegrity = 0.0;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 1.0;
        this.armCohesinCleaved = true;
        this.centromericCohesinProtected = true;
        this.centromericCohesinCleaved = false;
        this.cohesinState = 'ARMS_CLEAVED';
        this.polarBodies = [
          {
            id: 'polar_body_1',
            parentCellId: 'secondary_oocyte',
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            chromosomeCount: 23,
            chromatidCount: 46,
            dnaContent: '2C',
            extruded: true,
            degenerating: true,
            position: { x: 0, y: 9.5, z: 0 }
          }
        ];
        this.spindleAssemblyCheckpoint = {
          satisfied: true,
          unattachedKinetochores: 0,
          tenseKinetochores: 46,
          lowTensionKinetochores: 0,
          totalKinetochores: 46,
          mad2ActiveSignaling: false,
          mccActive: false,
          apcActivated: false // CSF / Emi2 inhibits APC/C
        };
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Fallopian Tube', 'Ampulla'],
          activeCellType: 'Ovulated Secondary Oocyte Arrested at Metaphase II',
          developmentalAge: `${(this.developmentalAgeYears ?? 25).toFixed(0)} Years`,
          humanTimeScaleDescription: 'Ovulated Oocyte Arrested at MII via CSF (~12-24 Hours Viability)'
        };
        break;

      case 'FERTILIZATION_ACTIVATION':
        // Sperm delivers PLC-zeta, Ca2+ oscillations trigger Emi2 degradation & centromeric cohesin cleavage
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.nuclearEnvelopeIntegrity = 0.0;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.85;
        this.armCohesinCleaved = true;
        this.centromericCohesinProtected = false;
        this.centromericCohesinCleaved = true;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.calciumOscillation = {
          active: true,
          plczDelivered: true,
          oscillationCount: 4,
          currentCytosolicCaLevel: 0.9,
          emi2Degraded: true,
          apcActivated: true
        };
        this.polarBodies = [
          {
            id: 'polar_body_1',
            parentCellId: 'activated_oocyte',
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            chromosomeCount: 23,
            chromatidCount: 46,
            dnaContent: '2C',
            extruded: true,
            degenerating: true,
            position: { x: -2.0, y: 9.5, z: 0 }
          }
        ];
        this.anatomicalContext = {
          level: 'L11_MOLECULAR_MACHINERY',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Fallopian Tube', 'Ampulla', 'Oocyte Cytoplasm'],
          activeCellType: 'Fertilized Oocyte (Egg Activation)',
          developmentalAge: `${(this.developmentalAgeYears ?? 25).toFixed(0)} Years`,
          humanTimeScaleDescription: 'Sperm Entry & PLC-zeta Repetitive Ca2+ Oscillations'
        };
        break;

      case 'SECOND_POLAR_BODY_EXTRUSION':
        // Asymmetric cytokinesis II extruding Second Polar Body (PB2)
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.nuclearEnvelopeIntegrity = 0.2;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.5;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.contractileRing = {
          active: true,
          furrowDepth: 1.0,
          diameter: 3.5,
          rhoAIntensity: 0.9,
          abscissionComplete: true,
          isAsymmetric: true
        };
        this.polarBodies = [
          {
            id: 'polar_body_1',
            parentCellId: 'ovum',
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            chromosomeCount: 23,
            chromatidCount: 46,
            dnaContent: '2C',
            extruded: true,
            degenerating: true,
            position: { x: -2.0, y: 9.5, z: 0 }
          },
          {
            id: 'polar_body_2',
            parentCellId: 'ovum',
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' },
            chromosomeCount: 23,
            chromatidCount: 23,
            dnaContent: '1C',
            extruded: true,
            degenerating: false,
            position: { x: 2.0, y: 9.5, z: 0 }
          }
        ];
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Fallopian Tube', 'Ampulla', 'Perivitelline Space'],
          activeCellType: 'Activated Ovum & Second Polar Body',
          developmentalAge: `${(this.developmentalAgeYears ?? 25).toFixed(0)} Years`,
          humanTimeScaleDescription: 'Asymmetric Cytokinesis II Extruding PB2'
        };
        break;

      case 'PRONUCLEAR_STAGE_2PN':
        // Zygote with distinct Female Pronucleus & Male Pronucleus before syngamy
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 46, dnaContent: '2C' };
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 0.9;
        this.chromatinCondensation = 0.1;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.polarBodies = [
          {
            id: 'polar_body_1',
            parentCellId: 'zygote_2pn',
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            chromosomeCount: 23,
            chromatidCount: 46,
            dnaContent: '2C',
            extruded: true,
            degenerating: true,
            position: { x: -2.0, y: 9.5, z: 0 }
          },
          {
            id: 'polar_body_2',
            parentCellId: 'zygote_2pn',
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' },
            chromosomeCount: 23,
            chromatidCount: 23,
            dnaContent: '1C',
            extruded: true,
            degenerating: true,
            position: { x: 2.0, y: 9.5, z: 0 }
          }
        ];
        this.pronuclei = {
          femalePronucleus: {
            id: 'female_pn',
            position: { x: -3.0, y: 0, z: 0 },
            chromosomeCount: 23,
            decondensed: true,
            envelopeFormed: true
          },
          malePronucleus: {
            id: 'male_pn',
            position: { x: 3.0, y: 0, z: 0 },
            chromosomeCount: 23,
            protaminesReplacedWithHistones: true,
            decondensed: true,
            envelopeFormed: true
          },
          syngamyComplete: false
        };
        this.anatomicalContext = {
          level: 'L6_NUCLEUS_SPINDLE',
          organSystem: 'FEMALE_REPRODUCTIVE',
          locationPath: ['Female Body', 'Fallopian Tube', 'Ampulla', 'Zygote 2PN'],
          activeCellType: 'Human Zygote (Pronuclear Stage 2PN)',
          developmentalAge: `${(this.developmentalAgeYears ?? 25).toFixed(0)} Years`,
          humanTimeScaleDescription: '2PN Stage (Female + Male Pronuclei Decondensed Prior to Syngamy)'
        };
        break;
    }

    // 3. Build Chromosomes & Bivalents for Oogenesis
    this.buildOogenesisChromosomes(phase);
  }

  private buildOogenesisChromosomes(phase: OogenesisPhase): void {
    const hasBivalents = (
      phase === 'DICTYATE_ARREST' ||
      phase === 'FOLLICULAR_RECRUITMENT' ||
      phase === 'LH_SURGE_RESUMPTION' ||
      phase === 'GERMINAL_VESICLE_BREAKDOWN' ||
      phase === 'METAPHASE_I_ACENTROSOMAL'
    );

    let chromatidCounter = 1;

    if (hasBivalents) {
      const isMetI = (phase === 'METAPHASE_I_ACENTROSOMAL');
      for (let pair = 1; pair <= 23; pair++) {
        const matChrId = `chr_${pair}_maternal`;
        const patChrId = `chr_${pair}_paternal`;
        const bivalentId = `bivalent_${pair}`;

        const angle = ((pair - 1) / 23) * Math.PI * 2;
        const radius = 2.0 + (pair % 5) * 1.2;
        const posX = Math.cos(angle) * radius;
        const posZ = Math.sin(angle) * radius;
        // If Metaphase I, offset toward cortex (y ~ 7.2)
        const baseY = isMetI ? 7.2 : 0;
        const posY = isMetI ? baseY : Math.sin(pair * 2.8) * 2.5;

        const numCrossovers = (pair % 3 === 0) ? 2 : 1;
        const crossovers: CrossoverState[] = [];
        const matChrtA = `chromatid_${chromatidCounter++}`;
        const matChrtB = `chromatid_${chromatidCounter++}`;
        const patChrtA = `chromatid_${chromatidCounter++}`;
        const patChrtB = `chromatid_${chromatidCounter++}`;

        for (let c = 0; c < numCrossovers; c++) {
          crossovers.push({
            id: `crossover_${pair}_${c}`,
            pairIndex: pair,
            maternalChromatidId: matChrtB,
            paternalChromatidId: patChrtA,
            genomicPosition: 0.45 + c * 0.3,
            exchangeState: 'RESOLVED_CROSSOVER',
            chiasmaVisible: true
          });
        }

        const sc: SynaptonemalComplexState = {
          state: 'DISASSEMBLING',
          zipperingProgress: 0.0,
          transverseFilamentDensity: 0.0,
          lateralElementIntegrity: 0.2,
          centralElementIntegrity: 0.0
        };

        const matPole: 0 | 1 = (pair % 2 === 0) ? 0 : 1;
        const patPole: 0 | 1 = (matPole === 0) ? 1 : 0;

        const matChr: ChromosomeState = {
          id: matChrId,
          pairIndex: pair,
          maternalPaternal: 'MATERNAL',
          isDuplicated: true,
          position: { x: posX, y: isMetI ? baseY + 0.45 : posY + 0.35, z: posZ },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: isMetI ? 1.0 : (phase === 'GERMINAL_VESICLE_BREAKDOWN' ? 0.85 : 0.05),
          cohesinBound: true,
          congressionProgress: isMetI ? 1.0 : 0.0,
          axisFormed: true,
          homologPartnerId: patChrId,
          centromere: {
            id: `centromere_${matChrId}`,
            position: { x: posX, y: isMetI ? baseY + 0.45 : posY + 0.35, z: posZ },
            cohesinRingsIntact: true,
            sgo1Protected: true
          },
          chromatids: [
            {
              id: matChrtA,
              chromosomeId: matChrId,
              chromatidIndex: 0,
              colorHex: '#E11D48',
              relativeOffset: { x: 0, y: 0.3, z: 0 },
              isRecombinant: false,
              kinetochore: {
                id: `kt_${matChrtA}`,
                parentChromatidId: matChrtA,
                attachmentStatus: isMetI ? 'AMPHOTELIC' : 'UNATTACHED',
                attachedMicrotubuleIds: isMetI ? [`kmt_${matPole}_${matChrtA}`] : [],
                tensionRatio: isMetI ? 0.95 : 0.0,
                mad2Status: isMetI ? 'DEPLETED' : 'RECRUITED',
                localNormal: { x: 0, y: matPole === 0 ? 1.0 : -1.0, z: 0 },
                targetPoleIndex: matPole,
                coOrientedWithSister: true
              }
            },
            {
              id: matChrtB,
              chromosomeId: matChrId,
              chromatidIndex: 1,
              colorHex: '#E11D48',
              relativeOffset: { x: 0, y: -0.3, z: 0 },
              isRecombinant: true,
              recombinantColorHex: '#2563EB',
              recombinationBreakpoint: 0.65,
              kinetochore: {
                id: `kt_${matChrtB}`,
                parentChromatidId: matChrtB,
                attachmentStatus: isMetI ? 'AMPHOTELIC' : 'UNATTACHED',
                attachedMicrotubuleIds: isMetI ? [`kmt_${matPole}_${matChrtB}`] : [],
                tensionRatio: isMetI ? 0.95 : 0.0,
                mad2Status: isMetI ? 'DEPLETED' : 'RECRUITED',
                localNormal: { x: 0, y: matPole === 0 ? 1.0 : -1.0, z: 0 },
                targetPoleIndex: matPole,
                coOrientedWithSister: true
              }
            }
          ]
        };

        const patChr: ChromosomeState = {
          id: patChrId,
          pairIndex: pair,
          maternalPaternal: 'PATERNAL',
          isDuplicated: true,
          position: { x: posX, y: isMetI ? baseY - 0.45 : posY - 0.35, z: posZ },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: isMetI ? 1.0 : (phase === 'GERMINAL_VESICLE_BREAKDOWN' ? 0.85 : 0.05),
          cohesinBound: true,
          congressionProgress: isMetI ? 1.0 : 0.0,
          axisFormed: true,
          homologPartnerId: matChrId,
          centromere: {
            id: `centromere_${patChrId}`,
            position: { x: posX, y: isMetI ? baseY - 0.45 : posY - 0.35, z: posZ },
            cohesinRingsIntact: true,
            sgo1Protected: true
          },
          chromatids: [
            {
              id: patChrtA,
              chromosomeId: patChrId,
              chromatidIndex: 0,
              colorHex: '#2563EB',
              relativeOffset: { x: 0, y: 0.3, z: 0 },
              isRecombinant: true,
              recombinantColorHex: '#E11D48',
              recombinationBreakpoint: 0.65,
              kinetochore: {
                id: `kt_${patChrtA}`,
                parentChromatidId: patChrtA,
                attachmentStatus: isMetI ? 'AMPHOTELIC' : 'UNATTACHED',
                attachedMicrotubuleIds: isMetI ? [`kmt_${patPole}_${patChrtA}`] : [],
                tensionRatio: isMetI ? 0.95 : 0.0,
                mad2Status: isMetI ? 'DEPLETED' : 'RECRUITED',
                localNormal: { x: 0, y: patPole === 0 ? 1.0 : -1.0, z: 0 },
                targetPoleIndex: patPole,
                coOrientedWithSister: true
              }
            },
            {
              id: patChrtB,
              chromosomeId: patChrId,
              chromatidIndex: 1,
              colorHex: '#2563EB',
              relativeOffset: { x: 0, y: -0.3, z: 0 },
              isRecombinant: false,
              kinetochore: {
                id: `kt_${patChrtB}`,
                parentChromatidId: patChrtB,
                attachmentStatus: isMetI ? 'AMPHOTELIC' : 'UNATTACHED',
                attachedMicrotubuleIds: isMetI ? [`kmt_${patPole}_${patChrtB}`] : [],
                tensionRatio: isMetI ? 0.95 : 0.0,
                mad2Status: isMetI ? 'DEPLETED' : 'RECRUITED',
                localNormal: { x: 0, y: patPole === 0 ? 1.0 : -1.0, z: 0 },
                targetPoleIndex: patPole,
                coOrientedWithSister: true
              }
            }
          ]
        };

        this.chromosomes.set(matChrId, matChr);
        this.chromosomes.set(patChrId, patChr);

        this.bivalents.set(bivalentId, {
          id: bivalentId,
          pairIndex: pair,
          maternalChromosome: matChr,
          paternalChromosome: patChr,
          synaptonemalComplex: sc,
          crossovers,
          chiasmataCount: numCrossovers,
          coOrientation: 'MONOPOLAR',
          position: { x: posX, y: posY, z: posZ },
          rotation: { x: 0, y: angle, z: 0 },
          alignedAtPlate: isMetI
        });
      }
      return;
    }

    if (phase === 'OOGONIA_EXPANSION') {
      // 46 unreplicated mitotic chromosomes (23 pairs)
      for (let pair = 1; pair <= 23; pair++) {
        for (const origin of ['MATERNAL', 'PATERNAL'] as const) {
          const chrId = `chr_${pair}_${origin.toLowerCase()}`;
          const angle = ((pair - 1) / 23) * Math.PI * 2;
          const radius = 2.0 + (pair % 5) * 1.2;
          const cA = `chromatid_${chromatidCounter++}`;
          this.chromosomes.set(chrId, {
            id: chrId,
            pairIndex: pair,
            maternalPaternal: origin,
            isDuplicated: false,
            position: { x: Math.cos(angle) * radius, y: Math.sin(pair * 3.1) * 2.5, z: Math.sin(angle) * radius },
            rotation: { x: 0, y: angle, z: 0 },
            condensationLevel: 0.15,
            cohesinBound: false,
            congressionProgress: 0.0,
            centromere: { id: `centromere_${chrId}`, position: { x: Math.cos(angle) * radius, y: Math.sin(pair * 3.1) * 2.5, z: Math.sin(angle) * radius }, cohesinRingsIntact: true },
            chromatids: [
              { id: cA, chromosomeId: chrId, chromatidIndex: 0, colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB', relativeOffset: { x: 0, y: 0, z: 0 }, kinetochore: { id: `kt_${cA}`, parentChromatidId: cA, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'RECRUITED', localNormal: { x: 0, y: 1.0, z: 0 } } }
            ]
          });
        }
      }
      return;
    }

    if (phase === 'FIRST_POLAR_BODY_EXTRUSION' || phase === 'METAPHASE_II_ARREST') {
      // 23 replicated chromosomes in secondary oocyte (n=23, 46 chrt, 2C)
      for (let pair = 1; pair <= 23; pair++) {
        const origin = (pair % 2 === 0) ? 'MATERNAL' : 'PATERNAL';
        const chrId = `oocyte_chr_${pair}`;
        const angle = ((pair - 1) / 23) * Math.PI * 2;
        const radius = 1.8 + (pair % 4) * 1.0;
        const cA = `chromatid_${chromatidCounter++}`;
        const cB = `chromatid_${chromatidCounter++}`;
        this.chromosomes.set(chrId, {
          id: chrId,
          pairIndex: pair,
          maternalPaternal: origin,
          isDuplicated: true,
          position: { x: Math.cos(angle) * radius, y: 7.2, z: Math.sin(angle) * radius },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: 1.0,
          cohesinBound: true,
          congressionProgress: 1.0,
          centromere: { id: `centromere_${chrId}`, position: { x: Math.cos(angle) * radius, y: 7.2, z: Math.sin(angle) * radius }, cohesinRingsIntact: true, sgo1Protected: true },
          chromatids: [
            { id: cA, chromosomeId: chrId, chromatidIndex: 0, colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB', relativeOffset: { x: 0, y: 0.3, z: 0 }, kinetochore: { id: `kt_${cA}`, parentChromatidId: cA, attachmentStatus: 'AMPHOTELIC', attachedMicrotubuleIds: [`kmt_north_${cA}`], tensionRatio: 0.95, mad2Status: 'DEPLETED', localNormal: { x: 0, y: 1.0, z: 0 } } },
            { id: cB, chromosomeId: chrId, chromatidIndex: 1, colorHex: origin === 'MATERNAL' ? '#FB7185' : '#60A5FA', relativeOffset: { x: 0, y: -0.3, z: 0 }, kinetochore: { id: `kt_${cB}`, parentChromatidId: cB, attachmentStatus: 'AMPHOTELIC', attachedMicrotubuleIds: [`kmt_south_${cB}`], tensionRatio: 0.95, mad2Status: 'DEPLETED', localNormal: { x: 0, y: -1.0, z: 0 } } }
          ]
        });
      }
      return;
    }

    if (phase === 'FERTILIZATION_ACTIVATION' || phase === 'SECOND_POLAR_BODY_EXTRUSION') {
      // 23 single chromatids in ovum (n=23, 23 chrt, 1C)
      for (let pair = 1; pair <= 23; pair++) {
        const origin = (pair % 2 === 0) ? 'MATERNAL' : 'PATERNAL';
        const chrId = `ovum_chr_${pair}`;
        const angle = ((pair - 1) / 23) * Math.PI * 2;
        const radius = 1.5 + (pair % 4) * 0.9;
        const cA = `chromatid_${chromatidCounter++}`;
        this.chromosomes.set(chrId, {
          id: chrId,
          pairIndex: pair,
          maternalPaternal: origin,
          isDuplicated: false,
          position: { x: Math.cos(angle) * radius, y: 5.5, z: Math.sin(angle) * radius },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: phase === 'SECOND_POLAR_BODY_EXTRUSION' ? 0.5 : 0.85,
          cohesinBound: false,
          congressionProgress: 1.0,
          centromere: { id: `centromere_${chrId}`, position: { x: Math.cos(angle) * radius, y: 5.5, z: Math.sin(angle) * radius }, cohesinRingsIntact: false },
          chromatids: [
            { id: cA, chromosomeId: chrId, chromatidIndex: 0, colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB', relativeOffset: { x: 0, y: 0, z: 0 }, kinetochore: { id: `kt_${cA}`, parentChromatidId: cA, attachmentStatus: 'AMPHOTELIC', attachedMicrotubuleIds: [], tensionRatio: 0.95, mad2Status: 'DEPLETED', localNormal: { x: 0, y: -1.0, z: 0 } } }
          ]
        });
      }
      return;
    }

    if (phase === 'PRONUCLEAR_STAGE_2PN') {
      // 46 chromosomes: 23 maternal in Female PN (centered at x: -3) + 23 paternal in Male PN (centered at x: +3)
      for (let pair = 1; pair <= 23; pair++) {
        const angle = ((pair - 1) / 23) * Math.PI * 2;
        const r = 1.0 + (pair % 4) * 0.4;
        const matId = `pn_mat_chr_${pair}`;
        const patId = `pn_pat_chr_${pair}`;
        const matChrt = `chromatid_${chromatidCounter++}`;
        const patChrt = `chromatid_${chromatidCounter++}`;

        // Maternal chromosome in Female Pronucleus
        this.chromosomes.set(matId, {
          id: matId,
          pairIndex: pair,
          maternalPaternal: 'MATERNAL',
          isDuplicated: false,
          position: { x: -3.0 + Math.cos(angle) * r, y: Math.sin(pair * 2.5) * 1.0, z: Math.sin(angle) * r },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: 0.1,
          cohesinBound: false,
          congressionProgress: 0.0,
          centromere: { id: `centromere_${matId}`, position: { x: -3.0 + Math.cos(angle) * r, y: 0, z: Math.sin(angle) * r }, cohesinRingsIntact: false },
          chromatids: [
            { id: matChrt, chromosomeId: matId, chromatidIndex: 0, colorHex: '#E11D48', relativeOffset: { x: 0, y: 0, z: 0 }, kinetochore: { id: `kt_${matChrt}`, parentChromatidId: matChrt, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'DEPLETED', localNormal: { x: 0, y: 1.0, z: 0 } } }
          ]
        });

        // Paternal chromosome in Male Pronucleus (protamines replaced with histones)
        this.chromosomes.set(patId, {
          id: patId,
          pairIndex: pair,
          maternalPaternal: 'PATERNAL',
          isDuplicated: false,
          position: { x: 3.0 + Math.cos(angle) * r, y: Math.sin(pair * 2.5) * 1.0, z: Math.sin(angle) * r },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: 0.1,
          cohesinBound: false,
          congressionProgress: 0.0,
          centromere: { id: `centromere_${patId}`, position: { x: 3.0 + Math.cos(angle) * r, y: 0, z: Math.sin(angle) * r }, cohesinRingsIntact: false },
          chromatids: [
            { id: patChrt, chromosomeId: patId, chromatidIndex: 0, colorHex: '#2563EB', relativeOffset: { x: 0, y: 0, z: 0 }, kinetochore: { id: `kt_${patChrt}`, parentChromatidId: patChrt, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'DEPLETED', localNormal: { x: 0, y: 1.0, z: 0 } } }
          ]
        });
      }
    }
  }

  // --- SPERMATOGENESIS INITIALIZATION ---
  private initSpermatogenesisPhase(phase: SpermatogenesisPhase): void {
    // 1. Centrosomes: Male centrioles preserved (will form sperm basal body / proximal centriole)
    this.centrosomes = [
      {
        id: 'centrosome_pole_north',
        poleIndex: 0,
        position: { x: 0, y: 8.5, z: 0 },
        centrioleDuplicated: true,
        pericentriolarMaterialDensity: 0.6,
        nucleatedMicrotubuleCount: 40,
        separationProgress: 1.0,
        isAcentrosomalCluster: false
      },
      {
        id: 'centrosome_pole_south',
        poleIndex: 1,
        position: { x: 0, y: -8.5, z: 0 },
        centrioleDuplicated: true,
        pericentriolarMaterialDensity: 0.6,
        nucleatedMicrotubuleCount: 40,
        separationProgress: 1.0,
        isAcentrosomalCluster: false
      }
    ];

    // 2. Metrics & Specialized Structures
    switch (phase) {
      case 'SPERMATOGONIA_STEM_A':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 46, dnaContent: '2C' };
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 1.0;
        this.chromatinCondensation = 0.15;
        this.cohesinState = 'INTACT';
        this.seminiferousTubuleState = {
          activeCompartment: 'BASAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: false,
          leydigTestosteroneLevel: 0.85
        };
        this.anatomicalContext = {
          level: 'L3_TISSUE_CORTEX_TUBULE',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Tubule', 'Basal Compartment'],
          activeCellType: 'A-Dark Spermatogonium (Stem Cell)',
          developmentalAge: 'Adult (Continuous Post-Pubertal)',
          humanTimeScaleDescription: 'Quiescent Reserve Stem Niche'
        };
        break;

      case 'SPERMATOGONIA_COMMITTED_B':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 46, dnaContent: '2C' };
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 1.0;
        this.chromatinCondensation = 0.2;
        this.cohesinState = 'INTACT';
        this.seminiferousTubuleState = {
          activeCompartment: 'BASAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: false,
          leydigTestosteroneLevel: 0.85
        };
        this.anatomicalContext = {
          level: 'L4_NICHE_FOLLICLE_SERTOLI',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Tubule', 'Basal Compartment', 'Sertoli Niche'],
          activeCellType: 'B Spermatogonium (Mitotic Amplification)',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Clonal Proliferative Division (Basal Compartment)'
        };
        break;

      case 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 0.9;
        this.chromatinCondensation = 0.25;
        this.cohesinState = 'INTACT';
        this.seminiferousTubuleState = {
          activeCompartment: 'BLOOD_TESTIS_BARRIER',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: false,
          leydigTestosteroneLevel: 0.85
        };
        this.anatomicalContext = {
          level: 'L4_NICHE_FOLLICLE_SERTOLI',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Epithelium', 'Blood-Testis Barrier'],
          activeCellType: 'Preleptotene Primary Spermatocyte',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Transit Across Claudin-11 Tight Junctions into Adluminal Niche'
        };
        break;

      case 'PRIMARY_SPERMATOCYTE_PROPHASE_I':
        this.metrics = { ploidy: '2n', chromosomeCount: 46, chromatidCount: 92, dnaContent: '4C' };
        this.nuclearEnvelopeIntegrity = 0.8;
        this.nucleolusIntegrity = 0.5;
        this.chromatinCondensation = 0.7;
        this.cohesinState = 'INTACT';
        this.seminiferousTubuleState = {
          activeCompartment: 'ADLUMINAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: true,
          leydigTestosteroneLevel: 0.85
        };
        this.anatomicalContext = {
          level: 'L4_NICHE_FOLLICLE_SERTOLI',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Tubule', 'Adluminal Compartment'],
          activeCellType: 'Pachytene Primary Spermatocyte (XY Body)',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Meiotic Prophase I Synapsis & MSCI (~16 Days)'
        };
        break;

      case 'MEIOSIS_I_SPERMATOCYTE':
        // Symmetric division producing 2 secondary spermatocytes
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' };
        this.nuclearEnvelopeIntegrity = 0.5;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.9;
        this.armCohesinCleaved = true;
        this.centromericCohesinProtected = true;
        this.cohesinState = 'ARMS_CLEAVED';
        this.seminiferousTubuleState = {
          activeCompartment: 'ADLUMINAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: true,
          leydigTestosteroneLevel: 0.85
        };
        this.daughterCells = [
          {
            id: 'secondary_spermatocyte_1',
            cellIndex: 0,
            centerPosition: { x: -6.0, y: 0, z: 0 },
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            nuclearEnvelopeIntegrity: 0.7,
            chromatinDecondensation: 0.3,
            chromosomeCount: 23
          },
          {
            id: 'secondary_spermatocyte_2',
            cellIndex: 1,
            centerPosition: { x: 6.0, y: 0, z: 0 },
            metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' },
            nuclearEnvelopeIntegrity: 0.7,
            chromatinDecondensation: 0.3,
            chromosomeCount: 23
          }
        ];
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Tubule', 'Adluminal Compartment'],
          activeCellType: 'Secondary Spermatocytes (Meiosis I Products)',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Symmetric Meiosis I Division'
        };
        break;

      case 'SECONDARY_SPERMATOCYTE':
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 46, dnaContent: '2C' };
        this.nuclearEnvelopeIntegrity = 0.6;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.7;
        this.cohesinState = 'ARMS_CLEAVED';
        this.seminiferousTubuleState = {
          activeCompartment: 'ADLUMINAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: true,
          leydigTestosteroneLevel: 0.85
        };
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Tubule', 'Adluminal Compartment'],
          activeCellType: 'Secondary Spermatocyte (Rapid Interkinesis)',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Rapid Meiotic Transition (~8 Hours, No DNA Replication)'
        };
        break;

      case 'MEIOSIS_II_SPERMATOCYTE':
        // Equational division producing 4 round spermatids
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.nuclearEnvelopeIntegrity = 0.4;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.85;
        this.armCohesinCleaved = true;
        this.centromericCohesinCleaved = true;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.seminiferousTubuleState = {
          activeCompartment: 'ADLUMINAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: true,
          leydigTestosteroneLevel: 0.85
        };
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Tubule', 'Adluminal Compartment'],
          activeCellType: 'Spermatocytes Undergoing Meiosis II',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Equational Meiosis II Sister Chromatid Segregation'
        };
        break;

      case 'ROUND_SPERMATID':
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 0.8;
        this.chromatinCondensation = 0.3;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.seminiferousTubuleState = {
          activeCompartment: 'ADLUMINAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: true,
          leydigTestosteroneLevel: 0.85
        };
        this.haploidGametes = [
          { id: 'spermatid_1', gameteIndex: 0, centerPosition: { x: -8, y: 8, z: 0 }, metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' }, chromosomeCount: 23, chromatidCount: 23, isRecombinant: true, crossoverSummary: 'Chr 1, 4 recombinant' },
          { id: 'spermatid_2', gameteIndex: 1, centerPosition: { x: 8, y: 8, z: 0 }, metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' }, chromosomeCount: 23, chromatidCount: 23, isRecombinant: true, crossoverSummary: 'Chr 2, 7 recombinant' },
          { id: 'spermatid_3', gameteIndex: 2, centerPosition: { x: -8, y: -8, z: 0 }, metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' }, chromosomeCount: 23, chromatidCount: 23, isRecombinant: false, crossoverSummary: 'Parental' },
          { id: 'spermatid_4', gameteIndex: 3, centerPosition: { x: 8, y: -8, z: 0 }, metrics: { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' }, chromosomeCount: 23, chromatidCount: 23, isRecombinant: true, crossoverSummary: 'Chr 3, 5 recombinant' }
        ];
        this.spermMorphology = {
          head: { acrosomeIntegrity: 0.1, nuclearCondensation: 0.1, protamineRatio: 0.0, retainedHistoneRatio: 1.0 },
          neck: { centriolePresent: true },
          midpiece: { mitochondrialSheathFormed: false, atpProductionActive: false },
          principalPiece: { axonemeFormed: false, fibrousSheathIntegrity: 0.0 },
          endPiece: { formed: false },
          flagellarBendingAngle: 0.0
        };
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Epithelium', 'Adluminal Layer'],
          activeCellType: 'Round Spermatid (Golgi Phase)',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Early Spermiogenesis (Proacrosomal Granule Formation)'
        };
        break;

      case 'SPERMIOGENESIS_ELONGATION':
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.nuclearEnvelopeIntegrity = 0.9;
        this.nucleolusIntegrity = 0.2;
        this.chromatinCondensation = 0.7;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.seminiferousTubuleState = {
          activeCompartment: 'ADLUMINAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: true,
          leydigTestosteroneLevel: 0.85
        };
        this.spermMorphology = {
          head: { acrosomeIntegrity: 0.6, nuclearCondensation: 0.6, protamineRatio: 0.4, retainedHistoneRatio: 0.6 },
          neck: { centriolePresent: true },
          midpiece: { mitochondrialSheathFormed: true, atpProductionActive: true },
          principalPiece: { axonemeFormed: true, fibrousSheathIntegrity: 0.5 },
          endPiece: { formed: true },
          flagellarBendingAngle: 0.0
        };
        this.anatomicalContext = {
          level: 'L10_MACROMOLECULAR_SC_ACROSOME',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Tubule', 'Sertoli Crypt'],
          activeCellType: 'Elongating Spermatid (Cap & Acrosome Phase)',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Spermiogenesis (Manchette & 9+2 Axoneme Assembly)'
        };
        break;

      case 'PROTAMINATION_TRANSITION':
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.nuclearEnvelopeIntegrity = 0.9;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.95;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.seminiferousTubuleState = {
          activeCompartment: 'ADLUMINAL',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: true,
          leydigTestosteroneLevel: 0.85
        };
        this.spermMorphology = {
          head: {
            acrosomeIntegrity: 0.9,
            nuclearCondensation: 0.95,
            protamineRatio: this.activeScenario === 'BLOCKED_PROTAMINATION' ? 0.35 : 0.90,
            retainedHistoneRatio: this.activeScenario === 'BLOCKED_PROTAMINATION' ? 0.65 : 0.10
          },
          neck: { centriolePresent: true },
          midpiece: { mitochondrialSheathFormed: true, atpProductionActive: true },
          principalPiece: { axonemeFormed: true, fibrousSheathIntegrity: 0.9 },
          endPiece: { formed: true },
          flagellarBendingAngle: 0.0
        };
        this.anatomicalContext = {
          level: 'L11_MOLECULAR_MACHINERY',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Epithelium', 'Elongated Nucleus'],
          activeCellType: 'Condensing Spermatid (Protamine Transition)',
          developmentalAge: 'Adult (Continuous)',
          humanTimeScaleDescription: 'Histone-to-Protamine (PRM1/2) Transition (85-95% Protamines)'
        };
        break;

      case 'SPERMATOZOON_RELEASE':
        // Spermiation: residual body phagocytosed, mature spermatozoon enters lumen
        this.metrics = { ploidy: 'n', chromosomeCount: 23, chromatidCount: 23, dnaContent: '1C' };
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 1.0;
        this.cohesinState = 'CLEAVED_BY_SEPARASE';
        this.seminiferousTubuleState = {
          activeCompartment: 'LUMEN',
          btbTightJunctionsIntact: true,
          sertoliNurseCellsActive: true,
          adluminalImmunoprivilege: true,
          leydigTestosteroneLevel: 0.85
        };
        this.spermMorphology = {
          head: {
            acrosomeIntegrity: 1.0,
            nuclearCondensation: 1.0,
            protamineRatio: this.activeScenario === 'BLOCKED_PROTAMINATION' ? 0.35 : 0.92,
            retainedHistoneRatio: this.activeScenario === 'BLOCKED_PROTAMINATION' ? 0.65 : 0.08
          },
          neck: { centriolePresent: true },
          midpiece: { mitochondrialSheathFormed: true, atpProductionActive: true },
          principalPiece: { axonemeFormed: true, fibrousSheathIntegrity: 1.0 },
          endPiece: { formed: true },
          flagellarBendingAngle: 0.0
        };
        this.anatomicalContext = {
          level: 'L5_CELL_GERM',
          organSystem: 'MALE_REPRODUCTIVE',
          locationPath: ['Male Body', 'Pelvic Cavity', 'Testis', 'Seminiferous Tubule', 'Tubular Lumen'],
          activeCellType: 'Mature Spermatozoon',
          developmentalAge: 'Adult (Continuous 64-Day Cycle)',
          humanTimeScaleDescription: 'Spermiation into Lumen (~300M Produced Daily)'
        };
        break;
    }

    // 3. Build Chromosomes & Bivalents for Spermatogenesis
    this.buildSpermatogenesisChromosomes(phase);
  }

  private buildSpermatogenesisChromosomes(phase: SpermatogenesisPhase): void {
    let chromatidCounter = 1;

    if (phase === 'PRIMARY_SPERMATOCYTE_PROPHASE_I') {
      // 23 Bivalents formed in adluminal compartment (autosomes + XY body)
      for (let pair = 1; pair <= 23; pair++) {
        const matChrId = `sperm_chr_${pair}_maternal`;
        const patChrId = `sperm_chr_${pair}_paternal`;
        const bivalentId = `sperm_bivalent_${pair}`;

        const angle = ((pair - 1) / 23) * Math.PI * 2;
        const radius = 2.2 + (pair % 5) * 1.2;
        const posX = Math.cos(angle) * radius;
        const posZ = Math.sin(angle) * radius;
        const posY = Math.sin(pair * 2.8) * 2.5;

        const numCrossovers = (pair === 23) ? 1 : ((pair % 3 === 0) ? 2 : 1); // Pair 23 is XY (PAR1/PAR2 crossover)
        const crossovers: CrossoverState[] = [];
        const matChrtA = `chromatid_${chromatidCounter++}`;
        const matChrtB = `chromatid_${chromatidCounter++}`;
        const patChrtA = `chromatid_${chromatidCounter++}`;
        const patChrtB = `chromatid_${chromatidCounter++}`;

        for (let c = 0; c < numCrossovers; c++) {
          crossovers.push({
            id: `crossover_${pair}_${c}`,
            pairIndex: pair,
            maternalChromatidId: matChrtB,
            paternalChromatidId: patChrtA,
            genomicPosition: pair === 23 ? 0.95 : (0.45 + c * 0.3),
            exchangeState: 'RESOLVED_CROSSOVER',
            chiasmaVisible: true
          });
        }

        const sc: SynaptonemalComplexState = {
          state: 'FULLY_ASSEMBLED',
          zipperingProgress: 1.0,
          transverseFilamentDensity: 1.0,
          lateralElementIntegrity: 1.0,
          centralElementIntegrity: 1.0
        };

        const matChr: ChromosomeState = {
          id: matChrId,
          pairIndex: pair,
          maternalPaternal: 'MATERNAL',
          isDuplicated: true,
          position: { x: posX, y: posY + 0.35, z: posZ },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: 0.7,
          cohesinBound: true,
          congressionProgress: 0.0,
          axisFormed: true,
          homologPartnerId: patChrId,
          centromere: { id: `centromere_${matChrId}`, position: { x: posX, y: posY + 0.35, z: posZ }, cohesinRingsIntact: true, sgo1Protected: true },
          chromatids: [
            { id: matChrtA, chromosomeId: matChrId, chromatidIndex: 0, colorHex: '#E11D48', relativeOffset: { x: 0, y: 0.3, z: 0 }, kinetochore: { id: `kt_${matChrtA}`, parentChromatidId: matChrtA, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'RECRUITED', localNormal: { x: 0, y: 1.0, z: 0 } } },
            { id: matChrtB, chromosomeId: matChrId, chromatidIndex: 1, colorHex: '#E11D48', relativeOffset: { x: 0, y: -0.3, z: 0 }, isRecombinant: true, recombinantColorHex: '#2563EB', recombinationBreakpoint: 0.65, kinetochore: { id: `kt_${matChrtB}`, parentChromatidId: matChrtB, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'RECRUITED', localNormal: { x: 0, y: 1.0, z: 0 } } }
          ]
        };

        const patChr: ChromosomeState = {
          id: patChrId,
          pairIndex: pair,
          maternalPaternal: 'PATERNAL',
          isDuplicated: true,
          position: { x: posX, y: posY - 0.35, z: posZ },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: 0.7,
          cohesinBound: true,
          congressionProgress: 0.0,
          axisFormed: true,
          homologPartnerId: matChrId,
          centromere: { id: `centromere_${patChrId}`, position: { x: posX, y: posY - 0.35, z: posZ }, cohesinRingsIntact: true, sgo1Protected: true },
          chromatids: [
            { id: patChrtA, chromosomeId: patChrId, chromatidIndex: 0, colorHex: '#2563EB', relativeOffset: { x: 0, y: 0.3, z: 0 }, isRecombinant: true, recombinantColorHex: '#E11D48', recombinationBreakpoint: 0.65, kinetochore: { id: `kt_${patChrtA}`, parentChromatidId: patChrtA, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'RECRUITED', localNormal: { x: 0, y: -1.0, z: 0 } } },
            { id: patChrtB, chromosomeId: patChrId, chromatidIndex: 1, colorHex: '#2563EB', relativeOffset: { x: 0, y: -0.3, z: 0 }, kinetochore: { id: `kt_${patChrtB}`, parentChromatidId: patChrtB, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'RECRUITED', localNormal: { x: 0, y: 1.0, z: 0 } } }
          ]
        };

        this.chromosomes.set(matChrId, matChr);
        this.chromosomes.set(patChrId, patChr);

        this.bivalents.set(bivalentId, {
          id: bivalentId,
          pairIndex: pair,
          maternalChromosome: matChr,
          paternalChromosome: patChr,
          synaptonemalComplex: sc,
          crossovers,
          chiasmataCount: numCrossovers,
          coOrientation: 'MONOPOLAR',
          position: { x: posX, y: posY, z: posZ },
          rotation: { x: 0, y: angle, z: 0 },
          alignedAtPlate: false
        });
      }
      return;
    }

    if (phase === 'SPERMATOGONIA_STEM_A' || phase === 'SPERMATOGONIA_COMMITTED_B' || phase === 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE') {
      // 46 somatic-type chromosomes (23 pairs)
      const isReplicated = (phase === 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE');
      for (let pair = 1; pair <= 23; pair++) {
        for (const origin of ['MATERNAL', 'PATERNAL'] as const) {
          const chrId = `sperm_chr_${pair}_${origin.toLowerCase()}`;
          const angle = ((pair - 1) / 23) * Math.PI * 2;
          const radius = 2.0 + (pair % 5) * 1.2;
          const cA = `chromatid_${chromatidCounter++}`;
          const cB = `chromatid_${chromatidCounter++}`;
          this.chromosomes.set(chrId, {
            id: chrId,
            pairIndex: pair,
            maternalPaternal: origin,
            isDuplicated: isReplicated,
            position: { x: Math.cos(angle) * radius, y: Math.sin(pair * 3.1) * 2.5, z: Math.sin(angle) * radius },
            rotation: { x: 0, y: angle, z: 0 },
            condensationLevel: isReplicated ? 0.25 : 0.15,
            cohesinBound: isReplicated,
            congressionProgress: 0.0,
            centromere: { id: `centromere_${chrId}`, position: { x: Math.cos(angle) * radius, y: Math.sin(pair * 3.1) * 2.5, z: Math.sin(angle) * radius }, cohesinRingsIntact: true },
            chromatids: isReplicated ? [
              { id: cA, chromosomeId: chrId, chromatidIndex: 0, colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB', relativeOffset: { x: 0, y: 0.3, z: 0 }, kinetochore: { id: `kt_${cA}`, parentChromatidId: cA, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'RECRUITED', localNormal: { x: 0, y: 1.0, z: 0 } } },
              { id: cB, chromosomeId: chrId, chromatidIndex: 1, colorHex: origin === 'MATERNAL' ? '#FB7185' : '#60A5FA', relativeOffset: { x: 0, y: -0.3, z: 0 }, kinetochore: { id: `kt_${cB}`, parentChromatidId: cB, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'RECRUITED', localNormal: { x: 0, y: -1.0, z: 0 } } }
            ] : [
              { id: cA, chromosomeId: chrId, chromatidIndex: 0, colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB', relativeOffset: { x: 0, y: 0, z: 0 }, kinetochore: { id: `kt_${cA}`, parentChromatidId: cA, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'RECRUITED', localNormal: { x: 0, y: 1.0, z: 0 } } }
            ]
          });
        }
      }
      return;
    }

    if (phase === 'MEIOSIS_I_SPERMATOCYTE' || phase === 'SECONDARY_SPERMATOCYTE') {
      // 23 replicated chromosomes (n=23, 46 chrt, 2C)
      for (let pair = 1; pair <= 23; pair++) {
        const origin = (pair % 2 === 0) ? 'MATERNAL' : 'PATERNAL';
        const chrId = `sec_sperm_chr_${pair}`;
        const angle = ((pair - 1) / 23) * Math.PI * 2;
        const radius = 2.0 + (pair % 4) * 1.0;
        const cA = `chromatid_${chromatidCounter++}`;
        const cB = `chromatid_${chromatidCounter++}`;
        this.chromosomes.set(chrId, {
          id: chrId,
          pairIndex: pair,
          maternalPaternal: origin,
          isDuplicated: true,
          position: { x: Math.cos(angle) * radius, y: 0, z: Math.sin(angle) * radius },
          rotation: { x: 0, y: angle, z: 0 },
          condensationLevel: 0.8,
          cohesinBound: true,
          congressionProgress: 0.5,
          centromere: { id: `centromere_${chrId}`, position: { x: Math.cos(angle) * radius, y: 0, z: Math.sin(angle) * radius }, cohesinRingsIntact: true, sgo1Protected: true },
          chromatids: [
            { id: cA, chromosomeId: chrId, chromatidIndex: 0, colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB', relativeOffset: { x: 0, y: 0.3, z: 0 }, kinetochore: { id: `kt_${cA}`, parentChromatidId: cA, attachmentStatus: 'AMPHOTELIC', attachedMicrotubuleIds: [`kmt_north_${cA}`], tensionRatio: 0.95, mad2Status: 'DEPLETED', localNormal: { x: 0, y: 1.0, z: 0 } } },
            { id: cB, chromosomeId: chrId, chromatidIndex: 1, colorHex: origin === 'MATERNAL' ? '#FB7185' : '#60A5FA', relativeOffset: { x: 0, y: -0.3, z: 0 }, kinetochore: { id: `kt_${cB}`, parentChromatidId: cB, attachmentStatus: 'AMPHOTELIC', attachedMicrotubuleIds: [`kmt_south_${cB}`], tensionRatio: 0.95, mad2Status: 'DEPLETED', localNormal: { x: 0, y: -1.0, z: 0 } } }
          ]
        });
      }
      return;
    }

    // Haploid single chromatids for post-MII stages (MEIOSIS_II_SPERMATOCYTE, ROUND_SPERMATID, SPERMIOGENESIS_ELONGATION, PROTAMINATION_TRANSITION, SPERMATOZOON_RELEASE)
    for (let pair = 1; pair <= 23; pair++) {
      const origin = (pair % 2 === 0) ? 'MATERNAL' : 'PATERNAL';
      const chrId = `spermatid_chr_${pair}`;
      const angle = ((pair - 1) / 23) * Math.PI * 2;
      const radius = 1.2 + (pair % 4) * 0.6;
      const cA = `chromatid_${chromatidCounter++}`;
      this.chromosomes.set(chrId, {
        id: chrId,
        pairIndex: pair,
        maternalPaternal: origin,
        isDuplicated: false,
        position: { x: Math.cos(angle) * radius, y: 0, z: Math.sin(angle) * radius },
        rotation: { x: 0, y: angle, z: 0 },
        condensationLevel: (phase === 'PROTAMINATION_TRANSITION' || phase === 'SPERMATOZOON_RELEASE') ? 1.0 : 0.3,
        cohesinBound: false,
        congressionProgress: 0.0,
        centromere: { id: `centromere_${chrId}`, position: { x: Math.cos(angle) * radius, y: 0, z: Math.sin(angle) * radius }, cohesinRingsIntact: false },
        chromatids: [
          { id: cA, chromosomeId: chrId, chromatidIndex: 0, colorHex: origin === 'MATERNAL' ? '#E11D48' : '#2563EB', relativeOffset: { x: 0, y: 0, z: 0 }, kinetochore: { id: `kt_${cA}`, parentChromatidId: cA, attachmentStatus: 'UNATTACHED', attachedMicrotubuleIds: [], tensionRatio: 0.0, mad2Status: 'DEPLETED', localNormal: { x: 0, y: 1.0, z: 0 } } }
        ]
      });
    }
  }

  /**
   * Spindle Assembly Checkpoint (SAC) evaluation
   */
  public evaluateSAC(): SpindleAssemblyCheckpointState {
    let unattached = 0;
    let tense = 0;
    let lowTension = 0;
    let total = 0;

    for (const chr of this.chromosomes.values()) {
      for (const chromatid of chr.chromatids) {
        if (!chromatid) continue;
        total++;
        const kt = chromatid.kinetochore;
        if (kt.attachmentStatus === 'UNATTACHED' || kt.mad2Status === 'RECRUITED') {
          unattached++;
        }
        if (kt.attachmentStatus === 'AMPHOTELIC' && kt.tensionRatio >= 0.85) {
          tense++;
        } else {
          lowTension++;
        }
      }
    }

    const scenarioBlock = (this.activeScenario === 'SAC_INHIBITED_NOCODAZOLE');
    const allAttachedAndTense = !scenarioBlock && (unattached === 0) && (tense === total) && (total > 0);
    const apcBlockedByCSF = (this.currentProcess === 'OOGENESIS' && this.currentPhase === 'METAPHASE_II_ARREST');

    this.spindleAssemblyCheckpoint = {
      satisfied: allAttachedAndTense,
      unattachedKinetochores: unattached,
      tenseKinetochores: tense,
      lowTensionKinetochores: lowTension,
      totalKinetochores: total,
      mad2ActiveSignaling: !allAttachedAndTense,
      mccActive: !allAttachedAndTense,
      apcActivated: allAttachedAndTense && !apcBlockedByCSF
    };

    return this.spindleAssemblyCheckpoint;
  }

  /**
   * MEIOSIS I ANAPHASE TRANSITION: Homolog Disjunction
   * 
   * Strict Invariant Enforcement:
   * 1. Arm REC8 cohesin cleaved; centromeric REC8 protected by Sgo1-PP2A.
   * 2. Homologs separate to opposite poles.
   * 3. SISTER CHROMATIDS REMAIN BOUND AT CENTROMERE!
   */
  public triggerMeiosis1Anaphase(): void {
    this.evaluateSAC();

    if (!this.spindleAssemblyCheckpoint.satisfied) {
      throw new Error(
        `BIOLOGICAL INVARIANT VIOLATION: Cannot enter Anaphase I while SAC is unsatisfied! Unattached: ${this.spindleAssemblyCheckpoint.unattachedKinetochores}`
      );
    }

    // Arm cohesin cleaved
    this.armCohesinCleaved = true;
    this.cohesinState = 'ARMS_CLEAVED';

    // Separate homologs poleward while keeping sister chromatids intact
    for (const bivalent of this.bivalents.values()) {
      const matChr = bivalent.maternalChromosome;
      const patChr = bivalent.paternalChromosome;

      const matPole = matChr.chromatids[0].kinetochore.targetPoleIndex === 0 ? 1 : -1;
      matChr.position.y += matPole * 8.0;
      patChr.position.y -= matPole * 8.0;

      // Invariant: Centromeric cohesin remains bound!
      matChr.cohesinBound = true;
      patChr.cohesinBound = true;
      matChr.centromere.cohesinRingsIntact = true;
      patChr.centromere.cohesinRingsIntact = true;
    }

    this.recordEvent({
      id: `evt_${Date.now()}_ev_mei1_anaphase`,
      eventCode: 'EV_MEI1_HOMOLOG_DISJUNCTION',
      name: 'Meiosis I Homolog Disjunction',
      simTimeSeconds: this.biologicalTimeSeconds,
      phase: 'ANAPHASE_I',
      description: 'Separase cleaved arm REC8, dissolving chiasmata. Sgo1-PP2A protected centromeric REC8, keeping sister chromatids together as homologous chromosomes segregated to opposite poles.',
      affectedEntityIds: Array.from(this.bivalents.keys())
    });

    this.transitionToPhase('ANAPHASE_I');
  }

  /**
   * MEIOSIS II ANAPHASE TRANSITION: Sister Chromatid Separation
   * 
   * Centromeric REC8 cleaved; sisters separate into independent chromosomes.
   */
  public triggerMeiosis2Anaphase(): void {
    this.centromericCohesinProtected = false;
    this.centromericCohesinCleaved = true;
    this.cohesinState = 'CLEAVED_BY_SEPARASE';

    // Split remaining sister chromatids
    for (const chr of this.chromosomes.values()) {
      chr.cohesinBound = false;
      chr.centromere.cohesinRingsIntact = false;
    }

    this.recordEvent({
      id: `evt_${Date.now()}_ev_mei2_anaphase`,
      eventCode: 'EV_MEI2_SISTER_SEPARATION',
      name: 'Meiosis II Sister Chromatid Separation',
      simTimeSeconds: this.biologicalTimeSeconds,
      phase: 'ANAPHASE_II',
      description: 'Centromeric REC8 was cleaved, allowing equational separation of sister chromatids into 4 haploid gamete genomes.',
      affectedEntityIds: Array.from(this.chromosomes.keys())
    });

    this.transitionToPhase('ANAPHASE_II');
  }

  /**
   * MITOSIS ANAPHASE TRANSITION: EV_M10 Synchronous Cohesin Cleavage
   */
  public triggerCohesinCleavage(): void {
    if (this.currentProcess === 'MEIOSIS') {
      if (this.currentPhase === 'METAPHASE_I') {
        this.triggerMeiosis1Anaphase();
        return;
      } else if (this.currentPhase === 'METAPHASE_II') {
        this.triggerMeiosis2Anaphase();
        return;
      }
    } else if (this.currentProcess === 'OOGENESIS') {
      if (this.currentPhase === 'METAPHASE_I_ACENTROSOMAL') {
        this.transitionToPhase('FIRST_POLAR_BODY_EXTRUSION');
        return;
      } else if (this.currentPhase === 'METAPHASE_II_ARREST') {
        this.triggerFertilization();
        return;
      }
    } else if (this.currentProcess === 'SPERMATOGENESIS') {
      if (this.currentPhase === 'PRIMARY_SPERMATOCYTE_PROPHASE_I') {
        this.transitionToPhase('MEIOSIS_I_SPERMATOCYTE');
        return;
      } else if (this.currentPhase === 'SECONDARY_SPERMATOCYTE') {
        this.transitionToPhase('MEIOSIS_II_SPERMATOCYTE');
        return;
      }
    }

    this.evaluateSAC();

    if (!this.spindleAssemblyCheckpoint.satisfied) {
      throw new Error(
        `BIOLOGICAL INVARIANT VIOLATION: Cannot trigger cohesin cleavage while SAC is unsatisfied!`
      );
    }

    if (this.activeScenario === 'NON_DEGRADABLE_SECURIN') {
      throw new Error('BIOLOGICAL INVARIANT VIOLATION: Non-degradable securin mutant present!');
    }

    const newChromosomesMap: Map<string, ChromosomeState> = new Map();
    for (const [chrId, chr] of this.chromosomes.entries()) {
      if (chr.chromatids.length === 2 && chr.isDuplicated) {
        const cA = chr.chromatids[0];
        const cB = chr.chromatids[1];
        const dAId = `${chr.id}_dA`;
        const dBId = `${chr.id}_dB`;

        newChromosomesMap.set(dAId, {
          ...chr,
          id: dAId,
          isDuplicated: false,
          position: { ...chr.position, y: chr.position.y + 0.35 },
          cohesinBound: false,
          centromere: { ...chr.centromere, cohesinRingsIntact: false },
          chromatids: [{ ...cA, relativeOffset: { x: 0, y: 0, z: 0 } }]
        });

        newChromosomesMap.set(dBId, {
          ...chr,
          id: dBId,
          isDuplicated: false,
          position: { ...chr.position, y: chr.position.y - 0.35 },
          cohesinBound: false,
          centromere: { ...chr.centromere, cohesinRingsIntact: false },
          chromatids: [{ ...cB, relativeOffset: { x: 0, y: 0, z: 0 } }]
        });
      } else {
        newChromosomesMap.set(chrId, chr);
      }
    }

    this.chromosomes = newChromosomesMap;
    this.cohesinState = 'CLEAVED_BY_SEPARASE';
    this.metrics = {
      ploidy: '2n',
      chromosomeCount: this.chromosomes.size,
      chromatidCount: 0,
      dnaContent: '4C'
    };

    this.emitStateChange();
  }

  /**
   * Simulation Tick Update
   */
  public update(dtSimSeconds: number, dtBioSeconds: number, tick: number): void {
    this.tickCount = tick;
    this.biologicalTimeSeconds += dtBioSeconds;

    if (this.currentProcess === 'MITOSIS') {
      this.updateMitosis(dtSimSeconds);
    } else if (this.currentProcess === 'MEIOSIS') {
      this.updateMeiosis(dtSimSeconds);
    } else if (this.currentProcess === 'OOGENESIS') {
      this.updateOogenesis(dtSimSeconds);
    } else if (this.currentProcess === 'SPERMATOGENESIS') {
      this.updateSpermatogenesis(dtSimSeconds);
    }

    // Keep active micro-event synchronized with recentEvents[0]
    const activeMicroEvent = getActiveMicroEvent(this.currentProcess, this.currentPhase, this.phaseProgress);
    if (!this.recentEvents[0] || this.recentEvents[0].id !== activeMicroEvent.eventId) {
      this.recentEvents.unshift({
        id: activeMicroEvent.eventId,
        eventCode: `EV_${activeMicroEvent.eventId}`,
        name: `${this.currentPhase}: ${activeMicroEvent.title}`,
        simTimeSeconds: this.biologicalTimeSeconds,
        phase: this.currentPhase,
        description: activeMicroEvent.commentary,
        affectedEntityIds: activeMicroEvent.affectedObjects
      });
      if (this.recentEvents.length > 50) this.recentEvents.pop();
    }

    this.saveSnapshot(false);
    this.emitStateChange();
  }

  private updateMitosis(dt: number): void {
    switch (this.currentPhase) {
      case 'INTERPHASE_G2':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.22);
        this.applyContinuousMitosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PROPHASE');
        break;
      case 'PROPHASE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.25);
        this.applyContinuousMitosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PROMETAPHASE');
        break;
      case 'PROMETAPHASE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.25);
        this.applyContinuousMitosisInterpolation(this.phaseProgress);
        this.evaluateSAC();
        if (this.phaseProgress >= 1.0 && this.spindleAssemblyCheckpoint.satisfied) {
          this.transitionToPhase('METAPHASE');
        }
        break;
      case 'METAPHASE':
        this.evaluateSAC();
        if (this.spindleAssemblyCheckpoint.satisfied) {
          this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.35);
          this.applyContinuousMitosisInterpolation(this.phaseProgress);
          if (this.phaseProgress >= 1.0) {
            this.triggerCohesinCleavage();
            this.transitionToPhase('ANAPHASE_A');
          }
        }
        break;
      case 'ANAPHASE_A':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.25);
        this.applyContinuousMitosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('ANAPHASE_B');
        break;
      case 'ANAPHASE_B':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.25);
        this.applyContinuousMitosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('TELOPHASE');
        break;
      case 'TELOPHASE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.25);
        this.applyContinuousMitosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('CYTOKINESIS');
        break;
      case 'CYTOKINESIS':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.25);
        this.applyContinuousMitosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('DAUGHTER_G1');
        break;
      case 'DAUGHTER_G1':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMitosisInterpolation(this.phaseProgress);
        break;
    }
  }

  private updateMeiosis(dt: number): void {
    switch (this.currentPhase) {
      case 'PREMEIOTIC_G1':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PREMEIOTIC_S');
        break;

      case 'PREMEIOTIC_S':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('LEPTOTENE');
        break;

      case 'LEPTOTENE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('ZYGOTENE');
        break;

      case 'ZYGOTENE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PACHYTENE');
        break;

      case 'PACHYTENE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('DIPLOTENE');
        break;

      case 'DIPLOTENE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('DIAKINESIS');
        break;

      case 'DIAKINESIS':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('METAPHASE_I');
        break;

      case 'METAPHASE_I':
        this.evaluateSAC();
        if (this.spindleAssemblyCheckpoint.satisfied) {
          this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.2);
          this.applyContinuousMeiosisInterpolation(this.phaseProgress);
          if (this.phaseProgress >= 1.0) {
            this.triggerMeiosis1Anaphase();
          }
        }
        break;

      case 'ANAPHASE_I':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('TELOPHASE_I_CYTOKINESIS_I');
        break;

      case 'TELOPHASE_I_CYTOKINESIS_I':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('INTERKINESIS');
        break;

      case 'INTERKINESIS':
        // CRITICAL INVARIANT: NO DNA REPLICATION IN INTERKINESIS!
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.2);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PROPHASE_II');
        break;

      case 'PROPHASE_II':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('METAPHASE_II');
        break;

      case 'METAPHASE_II':
        this.evaluateSAC();
        if (this.spindleAssemblyCheckpoint.satisfied) {
          this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.2);
          this.applyContinuousMeiosisInterpolation(this.phaseProgress);
          if (this.phaseProgress >= 1.0) {
            this.triggerMeiosis2Anaphase();
          }
        }
        break;

      case 'ANAPHASE_II':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('TELOPHASE_II_CYTOKINESIS_II');
        break;

      case 'TELOPHASE_II_CYTOKINESIS_II':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.applyContinuousMeiosisInterpolation(this.phaseProgress);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('FOUR_HAPLOID_PRODUCTS');
        break;

      case 'FOUR_HAPLOID_PRODUCTS':
        this.applyContinuousMeiosisInterpolation(1.0);
        break;
    }
  }

  /**
   * CONTINUOUS 3D BIOLOGICAL INTERPOLATION: MITOSIS
   * Smoothly parameterizes positions, tensions, envelope, and cleavage as progress: 0 -> 1
   */
  public applyContinuousMitosisInterpolation(p: number): void {
    const progress = Math.max(0.0, Math.min(1.0, p));

    switch (this.currentPhase) {
      case 'INTERPHASE_G2':
        this.centrosomes[0].position = { x: 0, y: 8.2, z: 0.3 };
        this.centrosomes[1].position = { x: 0, y: -8.2, z: -0.3 };
        this.centrosomes[0].separationProgress = 0.0;
        this.centrosomes[1].separationProgress = 0.0;
        this.nuclearEnvelopeIntegrity = 1.0;
        this.chromatinCondensation = 0.15 + progress * 0.05;
        this.nucleolusIntegrity = 1.0;
        break;

      case 'PROPHASE': {
        const y0 = 8.2 + progress * 0.3; // 8.2 -> 8.5
        const y1 = -8.2 - progress * 0.3; // -8.2 -> -8.5
        const zOff = 0.3 * (1.0 - progress);
        this.centrosomes[0].position = { x: 0, y: y0, z: zOff };
        this.centrosomes[1].position = { x: 0, y: y1, z: -zOff };
        this.centrosomes[0].separationProgress = progress;
        this.centrosomes[1].separationProgress = progress;
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = Math.max(0.1, 1.0 - progress * 0.8);
        this.chromatinCondensation = 0.20 + progress * 0.50; // 0.20 -> 0.70
        for (const chr of this.chromosomes.values()) {
          chr.condensationLevel = this.chromatinCondensation;
        }
        break;
      }

      case 'PROMETAPHASE': {
        this.centrosomes[0].position = { x: 0, y: 8.5, z: 0 };
        this.centrosomes[1].position = { x: 0, y: -8.5, z: 0 };
        this.centrosomes[0].separationProgress = 1.0;
        this.centrosomes[1].separationProgress = 1.0;
        this.nuclearEnvelopeIntegrity = Math.max(0.0, 1.0 - progress * 1.6);
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 0.70 + progress * 0.25; // 0.70 -> 0.95

        for (const chr of this.chromosomes.values()) {
          chr.congressionProgress = progress;
          chr.condensationLevel = this.chromatinCondensation;
          const initialY = Math.sin(chr.pairIndex * 3.1) * 3.5;
          chr.position.y = initialY * (1.0 - progress);
          chr.centromere.position.y = chr.position.y;

          for (const chrt of chr.chromatids) {
            if (progress < 0.35) {
              chrt.kinetochore.attachmentStatus = 'UNATTACHED';
              chrt.kinetochore.tensionRatio = 0.1 * progress;
              chrt.kinetochore.mad2Status = 'RECRUITED';
            } else if (progress < 0.75) {
              chrt.kinetochore.attachmentStatus = 'MONOTELIC';
              chrt.kinetochore.tensionRatio = 0.3 + (progress - 0.35) * 1.2;
              chrt.kinetochore.mad2Status = 'RECRUITED';
            } else {
              chrt.kinetochore.attachmentStatus = 'AMPHOTELIC';
              chrt.kinetochore.tensionRatio = Math.min(0.95, 0.78 + (progress - 0.75) * 0.68);
              chrt.kinetochore.mad2Status = chrt.kinetochore.tensionRatio >= 0.85 ? 'DEPLETED' : 'RECRUITED';
            }
          }
        }
        this.evaluateSAC();
        break;
      }

      case 'METAPHASE': {
        this.centrosomes[0].position = { x: 0, y: 8.5, z: 0 };
        this.centrosomes[1].position = { x: 0, y: -8.5, z: 0 };
        this.nuclearEnvelopeIntegrity = 0.0;
        this.nucleolusIntegrity = 0.0;
        this.chromatinCondensation = 1.0;

        for (const chr of this.chromosomes.values()) {
          chr.congressionProgress = 1.0;
          chr.condensationLevel = 1.0;
          chr.position.y = Math.sin(chr.pairIndex * 2.3 + this.tickCount * 0.05) * 0.03;
          chr.centromere.position.y = chr.position.y;
          for (const chrt of chr.chromatids) {
            chrt.kinetochore.attachmentStatus = 'AMPHOTELIC';
            chrt.kinetochore.tensionRatio = 0.95;
            chrt.kinetochore.mad2Status = 'DEPLETED';
          }
        }
        this.evaluateSAC();
        break;
      }

      case 'ANAPHASE_A': {
        this.centrosomes[0].position = { x: 0, y: 8.5, z: 0 };
        this.centrosomes[1].position = { x: 0, y: -8.5, z: 0 };
        this.nuclearEnvelopeIntegrity = 0.0;
        this.chromatinCondensation = 1.0;

        const yNorthA = 0.35 + progress * 5.85; // 0.35 -> 6.20
        const ySouthB = -0.35 - progress * 5.85; // -0.35 -> -6.20

        for (const [chrId, chr] of this.chromosomes.entries()) {
          if (chrId.endsWith('_dA')) {
            chr.position.y = yNorthA;
            chr.centromere.position.y = yNorthA;
          } else if (chrId.endsWith('_dB')) {
            chr.position.y = ySouthB;
            chr.centromere.position.y = ySouthB;
          }
        }
        break;
      }

      case 'ANAPHASE_B': {
        const poleY = 8.5 + progress * 4.5; // 8.5 -> 13.0
        this.centrosomes[0].position = { x: 0, y: poleY, z: 0 };
        this.centrosomes[1].position = { x: 0, y: -poleY, z: 0 };

        const yNorthB = 6.20 + progress * 4.60; // 6.20 -> 10.80
        const ySouthB = -6.20 - progress * 4.60; // -6.20 -> -10.80

        for (const [chrId, chr] of this.chromosomes.entries()) {
          if (chrId.endsWith('_dA')) {
            chr.position.y = yNorthB;
            chr.centromere.position.y = yNorthB;
          } else if (chrId.endsWith('_dB')) {
            chr.position.y = ySouthB;
            chr.centromere.position.y = ySouthB;
          }
        }

        if (this.contractileRing) {
          this.contractileRing.furrowDepth = progress * 0.35;
        }
        break;
      }

      case 'TELOPHASE': {
        this.centrosomes[0].position = { x: 0, y: 13.0, z: 0 };
        this.centrosomes[1].position = { x: 0, y: -13.0, z: 0 };

        const yNorthT = 10.80 + progress * 1.20; // 10.80 -> 12.00
        const ySouthT = -10.80 - progress * 1.20; // -10.80 -> -12.00

        this.chromatinCondensation = Math.max(0.35, 1.0 - progress * 0.65);
        this.nuclearEnvelopeIntegrity = progress * 1.0;
        this.nucleolusIntegrity = progress * 0.6;

        for (const [chrId, chr] of this.chromosomes.entries()) {
          if (chrId.endsWith('_dA')) {
            chr.position.y = yNorthT;
            chr.centromere.position.y = yNorthT;
            chr.condensationLevel = this.chromatinCondensation;
          } else if (chrId.endsWith('_dB')) {
            chr.position.y = ySouthT;
            chr.centromere.position.y = ySouthT;
            chr.condensationLevel = this.chromatinCondensation;
          }
        }

        if (this.contractileRing) {
          this.contractileRing.furrowDepth = 0.35 + progress * 0.45; // 0.35 -> 0.80
        }
        break;
      }

      case 'CYTOKINESIS': {
        this.centrosomes[0].position = { x: 0, y: 13.0, z: 0 };
        this.centrosomes[1].position = { x: 0, y: -13.0, z: 0 };

        this.chromatinCondensation = Math.max(0.20, 0.35 - progress * 0.15);
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 0.6 + progress * 0.4;

        for (const [chrId, chr] of this.chromosomes.entries()) {
          if (chrId.endsWith('_dA')) {
            chr.position.y = 12.0;
            chr.centromere.position.y = 12.0;
            chr.condensationLevel = this.chromatinCondensation;
          } else if (chrId.endsWith('_dB')) {
            chr.position.y = -12.0;
            chr.centromere.position.y = -12.0;
            chr.condensationLevel = this.chromatinCondensation;
          }
        }

        if (this.contractileRing) {
          this.contractileRing.furrowDepth = 0.80 + progress * 0.20; // 0.80 -> 1.0
        }
        break;
      }

      case 'DAUGHTER_G1':
        this.centrosomes[0].position = { x: 0, y: 14.5, z: 0 };
        this.centrosomes[1].position = { x: 0, y: -14.5, z: 0 };
        this.centrosomes[0].separationProgress = 0.0;
        this.centrosomes[1].separationProgress = 0.0;
        this.nuclearEnvelopeIntegrity = 1.0;
        this.nucleolusIntegrity = 1.0;
        this.chromatinCondensation = 0.20;
        if (this.contractileRing) {
          this.contractileRing.furrowDepth = 1.0;
        }
        break;
    }
  }

  /**
   * CONTINUOUS 3D BIOLOGICAL INTERPOLATION: MEIOSIS
   */
  public applyContinuousMeiosisInterpolation(p: number): void {
    const progress = Math.max(0.0, Math.min(1.0, p));

    switch (this.currentPhase) {
      case 'PREMEIOTIC_G1':
      case 'PREMEIOTIC_S':
        this.nuclearEnvelopeIntegrity = 1.0;
        this.chromatinCondensation = 0.15;
        break;

      case 'LEPTOTENE':
        this.nuclearEnvelopeIntegrity = 1.0;
        this.chromatinCondensation = 0.15 + progress * 0.30;
        break;

      case 'ZYGOTENE': {
        this.nuclearEnvelopeIntegrity = 1.0;
        this.chromatinCondensation = 0.45 + progress * 0.25;
        for (const bivalent of this.bivalents.values()) {
          bivalent.synaptonemalComplex.zipperingProgress = progress;
          bivalent.synaptonemalComplex.state = 'ZIPPERING';
          bivalent.synaptonemalComplex.centralElementIntegrity = progress;
          bivalent.synaptonemalComplex.transverseFilamentDensity = progress;

          const initialY = Math.sin(bivalent.pairIndex * 2.8) * 3.0;
          bivalent.maternalChromosome.position.y = initialY * (1.0 - progress) + 0.30 * progress;
          bivalent.paternalChromosome.position.y = initialY * (1.0 - progress) - 0.30 * progress;
        }
        break;
      }

      case 'PACHYTENE': {
        this.nuclearEnvelopeIntegrity = 1.0;
        this.chromatinCondensation = 0.70 + progress * 0.10;
        for (const bivalent of this.bivalents.values()) {
          bivalent.synaptonemalComplex.zipperingProgress = 1.0;
          bivalent.synaptonemalComplex.state = 'FULLY_ASSEMBLED';
          for (const co of bivalent.crossovers) {
            co.exchangeState = 'RESOLVED_CROSSOVER';
            co.chiasmaVisible = true;
          }
        }
        break;
      }

      case 'DIPLOTENE': {
        const zippering = Math.max(0.05, 1.0 - progress * 0.95);
        this.chromatinCondensation = 0.80;
        for (const bivalent of this.bivalents.values()) {
          bivalent.synaptonemalComplex.zipperingProgress = zippering;
          bivalent.synaptonemalComplex.state = 'DISASSEMBLING';
          bivalent.maternalChromosome.position.y = 0.30 + progress * 0.25; // 0.30 -> 0.55
          bivalent.paternalChromosome.position.y = -0.30 - progress * 0.25; // -0.30 -> -0.55
        }
        break;
      }

      case 'DIAKINESIS': {
        this.nuclearEnvelopeIntegrity = Math.max(0.0, 1.0 - progress * 1.5);
        this.chromatinCondensation = 0.80 + progress * 0.20; // 0.80 -> 1.0
        for (const bivalent of this.bivalents.values()) {
          bivalent.position.y = bivalent.position.y * (1.0 - progress);
          bivalent.maternalChromosome.position.y = 0.55 * (1.0 - progress);
          bivalent.paternalChromosome.position.y = -0.55 * (1.0 - progress);
        }
        break;
      }

      case 'METAPHASE_I': {
        this.nuclearEnvelopeIntegrity = 0.0;
        this.chromatinCondensation = 1.0;
        for (const bivalent of this.bivalents.values()) {
          bivalent.position.y = Math.sin(bivalent.pairIndex * 2.8 + this.tickCount * 0.05) * 0.03;
          bivalent.maternalChromosome.position.y = 0.45;
          bivalent.paternalChromosome.position.y = -0.45;
        }
        this.evaluateSAC();
        break;
      }

      case 'ANAPHASE_I': {
        this.nuclearEnvelopeIntegrity = 0.0;
        this.chromatinCondensation = 1.0;
        // Invariant: Homologs separate while sister chromatids remain united!
        for (const bivalent of this.bivalents.values()) {
          const matChr = bivalent.maternalChromosome;
          const patChr = bivalent.paternalChromosome;
          const matPole = matChr.chromatids[0].kinetochore.targetPoleIndex === 0 ? 1 : -1;
          matChr.position.y = (0.45 + progress * 7.55) * matPole;
          patChr.position.y = (-0.45 - progress * 7.55) * matPole;
          matChr.cohesinBound = true;
          patChr.cohesinBound = true;
        }
        break;
      }

      case 'TELOPHASE_I_CYTOKINESIS_I':
        this.nuclearEnvelopeIntegrity = progress * 0.7;
        if (this.contractileRing) {
          this.contractileRing.furrowDepth = progress * 1.0;
        }
        break;

      case 'INTERKINESIS':
        this.nuclearEnvelopeIntegrity = 0.8;
        this.chromatinCondensation = 0.4;
        if (this.contractileRing) {
          this.contractileRing.furrowDepth = 1.0;
        }
        break;

      case 'PROPHASE_II':
        this.nuclearEnvelopeIntegrity = Math.max(0.0, 0.8 - progress * 1.2);
        this.chromatinCondensation = 0.4 + progress * 0.4;
        break;

      case 'METAPHASE_II':
        this.nuclearEnvelopeIntegrity = 0.0;
        this.chromatinCondensation = 1.0;
        this.evaluateSAC();
        break;

      case 'ANAPHASE_II':
        this.nuclearEnvelopeIntegrity = 0.0;
        this.chromatinCondensation = 1.0;
        break;

      case 'TELOPHASE_II_CYTOKINESIS_II':
        this.nuclearEnvelopeIntegrity = progress * 0.9;
        this.chromatinCondensation = Math.max(0.25, 1.0 - progress * 0.6);
        break;

      case 'FOUR_HAPLOID_PRODUCTS':
        this.nuclearEnvelopeIntegrity = 1.0;
        this.chromatinCondensation = 0.25;
        break;
    }
  }

  /**
   * CONTINUOUS 3D BIOLOGICAL INTERPOLATION: OOGENESIS
   */
  public applyContinuousOogenesisInterpolation(p: number): void {
    const progress = Math.max(0.0, Math.min(1.0, p));
    if (this.contractileRing && (this.currentPhase === 'FIRST_POLAR_BODY_EXTRUSION' || this.currentPhase === 'SECOND_POLAR_BODY_EXTRUSION')) {
      this.contractileRing.furrowDepth = progress;
    }
  }

  /**
   * CONTINUOUS 3D BIOLOGICAL INTERPOLATION: SPERMATOGENESIS
   */
  public applyContinuousSpermatogenesisInterpolation(p: number): void {
    const progress = Math.max(0.0, Math.min(1.0, p));
    if (this.spermMorphology) {
      if (this.currentPhase === 'SPERMIOGENESIS_ELONGATION') {
        this.spermMorphology.head.acrosomeIntegrity = 0.2 + progress * 0.5;
        this.spermMorphology.head.nuclearCondensation = 0.2 + progress * 0.5;
      } else if (this.currentPhase === 'PROTAMINATION_TRANSITION') {
        this.spermMorphology.head.protamineRatio = 0.4 + progress * 0.52;
        this.spermMorphology.head.retainedHistoneRatio = Math.max(0.08, 0.6 - progress * 0.52);
      }
    }
  }

  /**
   * Continuous scrubbing & phase seeking
   */
  public seekPhaseProgress(phase: SimulationPhase, progress: number): void {
    const clampedProgress = Math.max(0.0, Math.min(1.0, progress));
    if (this.currentPhase !== phase) {
      this.currentPhase = phase;
      this.initializeGenomeForPhase(phase);
    }
    this.phaseProgress = clampedProgress;

    if (this.currentProcess === 'MITOSIS') {
      this.applyContinuousMitosisInterpolation(this.phaseProgress);
    } else if (this.currentProcess === 'MEIOSIS') {
      this.applyContinuousMeiosisInterpolation(this.phaseProgress);
    } else if (this.currentProcess === 'OOGENESIS') {
      this.applyContinuousOogenesisInterpolation(this.phaseProgress);
    } else if (this.currentProcess === 'SPERMATOGENESIS') {
      this.applyContinuousSpermatogenesisInterpolation(this.phaseProgress);
    }

    const activeMicroEvent = getActiveMicroEvent(this.currentProcess, this.currentPhase, this.phaseProgress);
    this.recentEvents[0] = {
      id: activeMicroEvent.eventId,
      eventCode: `EV_${activeMicroEvent.eventId}`,
      name: `${this.currentPhase}: ${activeMicroEvent.title}`,
      simTimeSeconds: this.biologicalTimeSeconds,
      phase: this.currentPhase,
      description: activeMicroEvent.commentary,
      affectedEntityIds: activeMicroEvent.affectedObjects
    };

    this.saveSnapshot(true);
    this.emitStateChange();
  }

  private updateOogenesis(dt: number): void {
    switch (this.currentPhase) {
      case 'OOGONIA_EXPANSION':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('DICTYATE_ARREST');
        break;

      case 'DICTYATE_ARREST':
        // Prolonged quiescent arrest (12-50 years). Does not auto-advance without explicit signal.
        if (this.activeScenario === 'DICTYATE_ARREST_DISRUPTION') {
          this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.2);
          if (this.phaseProgress >= 1.0) {
            this.transitionToPhase('LH_SURGE_RESUMPTION');
          }
        }
        break;

      case 'FOLLICULAR_RECRUITMENT':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('LH_SURGE_RESUMPTION');
        break;

      case 'LH_SURGE_RESUMPTION':
        if (this.lhSurgeCascade && this.lhSurgeCascade.lhSurgePresent) {
          this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.18);
          this.lhSurgeCascade.cgmpConcentration = Math.max(0.0, 1.0 - this.phaseProgress);
          this.lhSurgeCascade.campConcentration = Math.max(0.0, 1.0 - this.phaseProgress);
          this.lhSurgeCascade.pde3aActive = this.phaseProgress > 0.3;
          this.lhSurgeCascade.mpfActive = this.phaseProgress > 0.6;
          this.lhSurgeCascade.gvbdOccurred = this.phaseProgress > 0.8;
          if (this.phaseProgress >= 1.0) this.transitionToPhase('GERMINAL_VESICLE_BREAKDOWN');
        }
        break;

      case 'GERMINAL_VESICLE_BREAKDOWN':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        this.nuclearEnvelopeIntegrity = Math.max(0.0, 1.0 - this.phaseProgress * 1.5);
        this.nucleolusIntegrity = Math.max(0.0, 1.0 - this.phaseProgress * 2.0);
        this.chromatinCondensation = 0.4 + this.phaseProgress * 0.5;
        if (this.phaseProgress >= 1.0) this.transitionToPhase('METAPHASE_I_ACENTROSOMAL');
        break;

      case 'METAPHASE_I_ACENTROSOMAL':
        this.evaluateSAC();
        if (this.spindleAssemblyCheckpoint.satisfied) {
          this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.2);
          if (this.phaseProgress >= 1.0) {
            this.transitionToPhase('FIRST_POLAR_BODY_EXTRUSION');
          }
        }
        break;

      case 'FIRST_POLAR_BODY_EXTRUSION':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.contractileRing) {
          this.contractileRing.furrowDepth = this.phaseProgress;
        }
        if (this.phaseProgress >= 1.0) this.transitionToPhase('METAPHASE_II_ARREST');
        break;

      case 'METAPHASE_II_ARREST':
        // Arrested at Metaphase II by Cytostatic Factor (CSF / Emi2 / APC/C inhibition).
        // Stable until sperm fertilization triggers activation.
        break;

      case 'FERTILIZATION_ACTIVATION':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.18);
        if (this.calciumOscillation) {
          this.calciumOscillation.currentCytosolicCaLevel = Math.abs(Math.sin(this.phaseProgress * Math.PI * 4));
          this.calciumOscillation.oscillationCount = Math.floor(this.phaseProgress * 6);
        }
        if (this.phaseProgress >= 1.0) this.transitionToPhase('SECOND_POLAR_BODY_EXTRUSION');
        break;

      case 'SECOND_POLAR_BODY_EXTRUSION':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.contractileRing) {
          this.contractileRing.furrowDepth = this.phaseProgress;
        }
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PRONUCLEAR_STAGE_2PN');
        break;

      case 'PRONUCLEAR_STAGE_2PN':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.1);
        break;
    }
  }

  private updateSpermatogenesis(dt: number): void {
    // Flagellar sinusoidal wave propagation
    if (this.spermMorphology && this.spermMorphology.principalPiece.axonemeFormed) {
      this.spermMorphology.flagellarBendingAngle = Math.sin(this.biologicalTimeSeconds * 12.0) * 0.35;
    }

    switch (this.currentPhase) {
      case 'SPERMATOGONIA_STEM_A':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('SPERMATOGONIA_COMMITTED_B');
        break;

      case 'SPERMATOGONIA_COMMITTED_B':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PRIMARY_SPERMATOCYTE_PRELEPTOTENE');
        break;

      case 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.activeScenario === 'BLOOD_TESTIS_BARRIER_DISRUPTION') {
          if (this.seminiferousTubuleState) {
            this.seminiferousTubuleState.btbTightJunctionsIntact = false;
            this.seminiferousTubuleState.adluminalImmunoprivilege = false;
          }
        }
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PRIMARY_SPERMATOCYTE_PROPHASE_I');
        break;

      case 'PRIMARY_SPERMATOCYTE_PROPHASE_I':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('MEIOSIS_I_SPERMATOCYTE');
        break;

      case 'MEIOSIS_I_SPERMATOCYTE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('SECONDARY_SPERMATOCYTE');
        break;

      case 'SECONDARY_SPERMATOCYTE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.18);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('MEIOSIS_II_SPERMATOCYTE');
        break;

      case 'MEIOSIS_II_SPERMATOCYTE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('ROUND_SPERMATID');
        break;

      case 'ROUND_SPERMATID':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.phaseProgress >= 1.0) this.transitionToPhase('SPERMIOGENESIS_ELONGATION');
        break;

      case 'SPERMIOGENESIS_ELONGATION':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.spermMorphology) {
          this.spermMorphology.head.acrosomeIntegrity = 0.2 + this.phaseProgress * 0.5;
          this.spermMorphology.head.nuclearCondensation = 0.2 + this.phaseProgress * 0.5;
        }
        if (this.phaseProgress >= 1.0) this.transitionToPhase('PROTAMINATION_TRANSITION');
        break;

      case 'PROTAMINATION_TRANSITION':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.15);
        if (this.spermMorphology) {
          if (this.activeScenario === 'BLOCKED_PROTAMINATION') {
            this.spermMorphology.head.protamineRatio = 0.35;
            this.spermMorphology.head.retainedHistoneRatio = 0.65;
          } else {
            this.spermMorphology.head.protamineRatio = 0.4 + this.phaseProgress * 0.52;
            this.spermMorphology.head.retainedHistoneRatio = Math.max(0.08, 0.6 - this.phaseProgress * 0.52);
          }
        }
        if (this.phaseProgress >= 1.0) this.transitionToPhase('SPERMATOZOON_RELEASE');
        break;

      case 'SPERMATOZOON_RELEASE':
        this.phaseProgress = Math.min(1.0, this.phaseProgress + dt * 0.1);
        break;
    }
  }

  public transitionToPhase(newPhase: SimulationPhase): void {
    // Invariant guard: Interkinesis must NOT transition to an S phase!
    if (this.currentPhase === 'INTERKINESIS' && (newPhase === 'PREMEIOTIC_S' || (newPhase as string) === 'INTERPHASE_S')) {
      throw new Error('BIOLOGICAL INVARIANT VIOLATION: Interkinesis has no DNA replication! Cannot enter S-phase.');
    }
    if (this.currentPhase === 'SECONDARY_SPERMATOCYTE' && ((newPhase as string) === 'PREMEIOTIC_S' || (newPhase as string) === 'INTERPHASE_S')) {
      throw new Error('BIOLOGICAL INVARIANT VIOLATION: Interkinesis in secondary spermatocytes has no DNA replication!');
    }

    const oldPhase = this.currentPhase;
    this.currentPhase = newPhase;
    this.phaseProgress = 0.0;

    this.initializeGenomeForPhase(newPhase);

    if (this.currentProcess === 'MITOSIS') {
      this.applyContinuousMitosisInterpolation(0.0);
    } else if (this.currentProcess === 'MEIOSIS') {
      this.applyContinuousMeiosisInterpolation(0.0);
    } else if (this.currentProcess === 'OOGENESIS') {
      this.applyContinuousOogenesisInterpolation(0.0);
    } else if (this.currentProcess === 'SPERMATOGENESIS') {
      this.applyContinuousSpermatogenesisInterpolation(0.0);
    }

    const activeMicroEvent = getActiveMicroEvent(this.currentProcess, newPhase, 0.0);
    this.recordEvent({
      id: activeMicroEvent.eventId,
      eventCode: `EV_${activeMicroEvent.eventId}`,
      name: `${newPhase}: ${activeMicroEvent.title}`,
      simTimeSeconds: this.biologicalTimeSeconds,
      phase: newPhase,
      description: activeMicroEvent.commentary,
      affectedEntityIds: activeMicroEvent.affectedObjects
    });

    this.saveSnapshot(true);
  }

  private recordEvent(event: BiologicalEvent): void {
    this.recentEvents.unshift(event);
    if (this.recentEvents.length > 50) this.recentEvents.pop();
    for (const listener of this.eventListeners) listener(event);
  }

  // --- MEMORY-OPTIMIZED SNAPSHOT BUFFER ---
  private saveSnapshot(isKeyframe: boolean = false): void {
    const isPeriodicKeyframe = (this.tickCount % this.keyframeInterval === 0);
    if (isKeyframe || isPeriodicKeyframe) {
      const snap = this.getSnapshot();
      this.keyframeSnapshots.set(this.tickCount, snap);
      if (this.keyframeSnapshots.size > 200) {
        const oldestKey = this.keyframeSnapshots.keys().next().value;
        if (oldestKey !== undefined) this.keyframeSnapshots.delete(oldestKey);
      }
    }
  }

  public seekTick(tick: number): boolean {
    const snap = this.keyframeSnapshots.get(tick);
    if (snap) {
      this.restoreSnapshot(snap);
      return true;
    }
    // Search nearest preceding keyframe
    let nearestKey = -1;
    for (const k of this.keyframeSnapshots.keys()) {
      if (k <= tick && k > nearestKey) nearestKey = k;
    }
    if (nearestKey !== -1) {
      const baseSnap = this.keyframeSnapshots.get(nearestKey)!;
      this.restoreSnapshot(baseSnap);
      return true;
    }
    return false;
  }

  public getSnapshot(): CellStateSnapshot {
    return {
      tick: this.tickCount,
      biologicalTimeSeconds: this.biologicalTimeSeconds,
      process: this.currentProcess,
      phase: this.currentPhase,
      phaseProgress: this.phaseProgress,
      metrics: { ...this.metrics },
      cohesinState: this.cohesinState,
      nuclearEnvelopeIntegrity: this.nuclearEnvelopeIntegrity,
      nucleolusIntegrity: this.nucleolusIntegrity,
      chromatinCondensation: this.chromatinCondensation,
      centrosomes: [
        { ...this.centrosomes[0], position: { ...this.centrosomes[0].position } },
        { ...this.centrosomes[1], position: { ...this.centrosomes[1].position } }
      ],
      chromosomes: Array.from(this.chromosomes.values()).map(chr => ({
        ...chr,
        position: { ...chr.position },
        rotation: { ...chr.rotation },
        centromere: { ...chr.centromere, position: { ...chr.centromere.position } },
        chromatids: chr.chromatids.map(c => ({
          ...c,
          relativeOffset: { ...c.relativeOffset },
          kinetochore: {
            ...c.kinetochore,
            attachedMicrotubuleIds: [...c.kinetochore.attachedMicrotubuleIds],
            localNormal: { ...c.kinetochore.localNormal }
          }
        })) as [any, any] | [any]
      })),
      bivalents: this.bivalents.size > 0 ? Array.from(this.bivalents.values()).map(b => ({
        ...b,
        position: { ...b.position },
        rotation: { ...b.rotation },
        synaptonemalComplex: { ...b.synaptonemalComplex },
        crossovers: b.crossovers.map(c => ({ ...c }))
      })) : undefined,
      spindleAssemblyCheckpoint: { ...this.spindleAssemblyCheckpoint },
      contractileRing: { ...this.contractileRing },
      daughterCells: this.daughterCells ? this.daughterCells.map(d => ({ ...d, centerPosition: { ...d.centerPosition }, metrics: { ...d.metrics } })) : undefined,
      haploidGametes: this.haploidGametes ? this.haploidGametes.map(g => ({ ...g, centerPosition: { ...g.centerPosition }, metrics: { ...g.metrics } })) : undefined,
      activeScenario: this.activeScenario,
      recentEvents: [...this.recentEvents],
      // Phase 4
      anatomicalContext: { ...this.anatomicalContext, locationPath: [...this.anatomicalContext.locationPath] },
      follicle: this.follicleState ? { ...this.follicleState } : undefined,
      seminiferousTubule: this.seminiferousTubuleState ? { ...this.seminiferousTubuleState } : undefined,
      polarBodies: this.polarBodies ? this.polarBodies.map(p => ({ ...p, metrics: { ...p.metrics }, position: { ...p.position } })) : undefined,
      pronuclei: this.pronuclei ? {
        femalePronucleus: { ...this.pronuclei.femalePronucleus, position: { ...this.pronuclei.femalePronucleus.position } },
        malePronucleus: { ...this.pronuclei.malePronucleus, position: { ...this.pronuclei.malePronucleus.position } },
        syngamyComplete: this.pronuclei.syngamyComplete
      } : undefined,
      spermMorphology: this.spermMorphology ? {
        head: { ...this.spermMorphology.head },
        neck: { ...this.spermMorphology.neck },
        midpiece: { ...this.spermMorphology.midpiece },
        principalPiece: { ...this.spermMorphology.principalPiece },
        endPiece: { ...this.spermMorphology.endPiece },
        flagellarBendingAngle: this.spermMorphology.flagellarBendingAngle
      } : undefined,
      lhSurgeCascade: this.lhSurgeCascade ? { ...this.lhSurgeCascade } : undefined,
      calciumOscillation: this.calciumOscillation ? { ...this.calciumOscillation } : undefined,
      oocyteSpindleCorticalOffset: this.oocyteSpindleCorticalOffset ? { ...this.oocyteSpindleCorticalOffset } : undefined,
      developmentalAgeYears: this.developmentalAgeYears
    };
  }

  public restoreSnapshot(snapshot: CellStateSnapshot): void {
    this.tickCount = snapshot.tick;
    this.biologicalTimeSeconds = snapshot.biologicalTimeSeconds;
    this.currentProcess = snapshot.process;
    this.currentPhase = snapshot.phase;
    this.phaseProgress = snapshot.phaseProgress;
    this.metrics = { ...snapshot.metrics };
    this.cohesinState = snapshot.cohesinState;
    this.nuclearEnvelopeIntegrity = snapshot.nuclearEnvelopeIntegrity;
    this.nucleolusIntegrity = snapshot.nucleolusIntegrity;
    this.chromatinCondensation = snapshot.chromatinCondensation;
    this.centrosomes = [
      { ...snapshot.centrosomes[0], position: { ...snapshot.centrosomes[0].position } },
      { ...snapshot.centrosomes[1], position: { ...snapshot.centrosomes[1].position } }
    ];

    this.chromosomes.clear();
    for (const chr of snapshot.chromosomes) {
      this.chromosomes.set(chr.id, {
        ...chr,
        position: { ...chr.position },
        rotation: { ...chr.rotation },
        centromere: { ...chr.centromere, position: { ...chr.centromere.position } },
        chromatids: chr.chromatids.map(c => ({
          ...c,
          relativeOffset: { ...c.relativeOffset },
          kinetochore: {
            ...c.kinetochore,
            attachedMicrotubuleIds: [...c.kinetochore.attachedMicrotubuleIds],
            localNormal: { ...c.kinetochore.localNormal }
          }
        })) as [any, any] | [any]
      });
    }

    this.bivalents.clear();
    if (snapshot.bivalents) {
      for (const b of snapshot.bivalents) {
        this.bivalents.set(b.id, {
          ...b,
          position: { ...b.position },
          rotation: { ...b.rotation },
          synaptonemalComplex: { ...b.synaptonemalComplex },
          crossovers: b.crossovers.map(c => ({ ...c }))
        });
      }
    }

    this.spindleAssemblyCheckpoint = { ...snapshot.spindleAssemblyCheckpoint };
    this.contractileRing = { ...snapshot.contractileRing };
    this.daughterCells = snapshot.daughterCells ? snapshot.daughterCells.map(d => ({ ...d, centerPosition: { ...d.centerPosition }, metrics: { ...d.metrics } })) : undefined;
    this.haploidGametes = snapshot.haploidGametes ? snapshot.haploidGametes.map(g => ({ ...g, centerPosition: { ...g.centerPosition }, metrics: { ...g.metrics } })) : undefined;
    this.activeScenario = snapshot.activeScenario;
    this.recentEvents = [...snapshot.recentEvents];

    // Phase 4
    this.anatomicalContext = snapshot.anatomicalContext ? {
      ...snapshot.anatomicalContext,
      locationPath: [...snapshot.anatomicalContext.locationPath]
    } : {
      level: 'L5_CELL_GERM',
      organSystem: 'SOMATIC',
      locationPath: ['Human Body', 'Cellular Space'],
      activeCellType: 'Somatic Cell',
      developmentalAge: 'Adult',
      humanTimeScaleDescription: 'Standard Mitotic Cycle (~24 hours)'
    };
    this.follicleState = snapshot.follicle ? { ...snapshot.follicle } : undefined;
    this.seminiferousTubuleState = snapshot.seminiferousTubule ? { ...snapshot.seminiferousTubule } : undefined;
    this.polarBodies = snapshot.polarBodies ? snapshot.polarBodies.map(p => ({ ...p, metrics: { ...p.metrics }, position: { ...p.position } })) : undefined;
    this.pronuclei = snapshot.pronuclei ? {
      femalePronucleus: { ...snapshot.pronuclei.femalePronucleus, position: { ...snapshot.pronuclei.femalePronucleus.position } },
      malePronucleus: { ...snapshot.pronuclei.malePronucleus, position: { ...snapshot.pronuclei.malePronucleus.position } },
      syngamyComplete: snapshot.pronuclei.syngamyComplete
    } : undefined;
    this.spermMorphology = snapshot.spermMorphology ? {
      head: { ...snapshot.spermMorphology.head },
      neck: { ...snapshot.spermMorphology.neck },
      midpiece: { ...snapshot.spermMorphology.midpiece },
      principalPiece: { ...snapshot.spermMorphology.principalPiece },
      endPiece: { ...snapshot.spermMorphology.endPiece },
      flagellarBendingAngle: snapshot.spermMorphology.flagellarBendingAngle
    } : undefined;
    this.lhSurgeCascade = snapshot.lhSurgeCascade ? { ...snapshot.lhSurgeCascade } : undefined;
    this.calciumOscillation = snapshot.calciumOscillation ? { ...snapshot.calciumOscillation } : undefined;
    this.oocyteSpindleCorticalOffset = snapshot.oocyteSpindleCorticalOffset ? { ...snapshot.oocyteSpindleCorticalOffset } : undefined;
    this.developmentalAgeYears = snapshot.developmentalAgeYears;

    this.emitStateChange();
  }

  public setFailureScenario(scenario: FailureScenario): void {
    this.activeScenario = scenario;
    if (scenario === 'SAC_INHIBITED_NOCODAZOLE') {
      for (const chr of this.chromosomes.values()) {
        for (const c of chr.chromatids) {
          if (c) {
            c.kinetochore.attachmentStatus = 'UNATTACHED';
            c.kinetochore.tensionRatio = 0.0;
            c.kinetochore.mad2Status = 'RECRUITED';
          }
        }
      }
    } else if (scenario === 'BLOOD_TESTIS_BARRIER_DISRUPTION') {
      if (this.seminiferousTubuleState) {
        this.seminiferousTubuleState.btbTightJunctionsIntact = false;
        this.seminiferousTubuleState.adluminalImmunoprivilege = false;
      }
    } else if (scenario === 'BLOCKED_PROTAMINATION') {
      if (this.spermMorphology) {
        this.spermMorphology.head.protamineRatio = 0.35;
        this.spermMorphology.head.retainedHistoneRatio = 0.65;
      }
    } else if (scenario === 'DICTYATE_ARREST_DISRUPTION') {
      if (this.currentProcess === 'OOGENESIS' && this.currentPhase === 'DICTYATE_ARREST') {
        this.cohesinState = 'ARMS_CLEAVED';
        this.armCohesinCleaved = true;
      }
    }

    this.evaluateSAC();
    this.emitStateChange();
  }

  public triggerLhSurge(mode: 'NATURAL' | 'EXOGENOUS_HCG' = 'NATURAL'): void {
    if (this.currentProcess !== 'OOGENESIS') return;
    if (this.currentPhase === 'DICTYATE_ARREST' || this.currentPhase === 'FOLLICULAR_RECRUITMENT') {
      this.transitionToPhase('LH_SURGE_RESUMPTION');
    }
    if (this.currentPhase === 'LH_SURGE_RESUMPTION') {
      if (this.lhSurgeCascade) {
        this.lhSurgeCascade.lhSurgePresent = true;
        this.lhSurgeCascade.muralGranulosaEgfSignaling = true;
        this.lhSurgeCascade.npr2Dephosphorylated = true;
        this.lhSurgeCascade.gapJunctionsClosed = true;
      }
      this.recordEvent({
        id: `evt_lh_surge_${Date.now()}`,
        eventCode: 'EV_OOG_LH_SURGE',
        name: `LH Surge Resumption Triggered (${mode})`,
        simTimeSeconds: this.biologicalTimeSeconds,
        phase: 'LH_SURGE_RESUMPTION',
        description: 'Mural granulosa LHCGR activation induces EGF-like signaling, downregulating cGMP/cAMP and triggering MPF/CDK1 activation.',
        affectedEntityIds: ['follicle_graafian', 'primary_oocyte_gv']
      });
      this.emitStateChange();
    }
  }

  public triggerFertilization(): void {
    if (this.currentProcess !== 'OOGENESIS') return;
    if (this.currentPhase === 'METAPHASE_II_ARREST') {
      if (this.activeScenario === 'BLOCKED_OOCYTE_ACTIVATION_PLCZ_DEFICIENCY' || this.activeScenario === 'PLCZ_DEFICIENCY_FERTILIZATION_FAILURE') {
        this.calciumOscillation = {
          active: false,
          plczDelivered: false,
          oscillationCount: 0,
          currentCytosolicCaLevel: 0.0,
          emi2Degraded: false,
          apcActivated: false
        };
        this.emitStateChange();
        return;
      }
      this.transitionToPhase('FERTILIZATION_ACTIVATION');
      this.recordEvent({
        id: `evt_fert_${Date.now()}`,
        eventCode: 'EV_OOG_FERTILIZATION',
        name: 'Sperm Entry & Oocyte Activation',
        simTimeSeconds: this.biologicalTimeSeconds,
        phase: 'FERTILIZATION_ACTIVATION',
        description: 'Sperm fusion releases PLC-zeta into the ooplasm, eliciting repetitive cytosolic Ca2+ oscillations and destroying Emi2.',
        affectedEntityIds: ['secondary_oocyte', 'sperm_pronucleus_precursor']
      });
    }
  }

  public setDevelopmentalAge(years: number): void {
    this.developmentalAgeYears = Math.max(0, Math.min(60, years));
    if (this.currentProcess === 'OOGENESIS' && this.currentPhase === 'DICTYATE_ARREST') {
      this.anatomicalContext.developmentalAge = `${this.developmentalAgeYears.toFixed(0)} Years`;
      this.anatomicalContext.humanTimeScaleDescription = `Dormant in Dictyate Arrest for ${this.developmentalAgeYears.toFixed(0)} Years (GV intact)`;
      this.saveSnapshot(true);
      this.emitStateChange();
    }
  }

  public setAnatomicalZoomLevel(level: ZoomLevelSemantic): void {
    this.anatomicalContext.level = level;
    const levelMap: Record<ZoomLevelSemantic, { path: string[], cellType: string }> = {
      'L0_HUMAN_BODY': { path: ['Human Organism (Homo sapiens)'], cellType: 'Whole Organism' },
      'L1_REPRODUCTIVE_SYSTEM': { path: ['Human Organism', this.currentProcess === 'OOGENESIS' ? 'Female Reproductive System' : 'Male Reproductive System'], cellType: 'Organ System' },
      'L2_ORGAN_OVARY_TESTIS': { path: ['Pelvic Cavity', this.currentProcess === 'OOGENESIS' ? 'Ovary (Oophoron)' : 'Testis (Orchis)'], cellType: 'Gonadal Organ' },
      'L3_TISSUE_CORTEX_TUBULE': { path: [this.currentProcess === 'OOGENESIS' ? 'Ovarian Cortex (Stroma & Primordial Pool)' : 'Seminiferous Tubules (Epithelium)'], cellType: 'Germinal Epithelium' },
      'L4_NICHE_FOLLICLE_SERTOLI': { path: [this.currentProcess === 'OOGENESIS' ? 'Follicular Microenvironment (Granulosa/Theca)' : 'Sertoli Cell Nurse Microenvironment (Blood-Testis Barrier)'], cellType: 'Nurse Niche' },
      'L5_CELL_GERM': { path: ['Germ Cell Cortex & Cytoplasm'], cellType: this.currentProcess === 'OOGENESIS' ? 'Human Oocyte' : 'Spermatogenic Cell' },
      'L6_NUCLEUS_SPINDLE': { path: ['Germinal Nucleus / Bipolar Spindle Apparatus'], cellType: 'Nuclear & Spindle Domain' },
      'L7_CHROMOSOME_BIVALENT': { path: ['Chromosomes & Homologous Bivalents (Tetrads)'], cellType: 'Chromatin Structure' },
      'L8_CHROMATID_CENTROMERE': { path: ['Sister Chromatid Arms & Centromeric Constrictions'], cellType: 'Centromeric Domain' },
      'L9_KINETOCHORE_COHESIN': { path: ['Trilaminar Kinetochores & Cohesin Complex (REC8/SMC1/SMC3)'], cellType: 'Kinetochore Machinery' },
      'L10_MACROMOLECULAR_SC_ACROSOME': { path: ['Synaptonemal Complex / Acrosome Cap Matrix'], cellType: 'Macromolecular Assemblies' },
      'L11_MOLECULAR_MACHINERY': { path: ['Molecular Motors (Kinesin/Dynein), Aurora B, Separase, PLC-zeta'], cellType: 'Enzymatic Nanomachines' }
    };

    const info = levelMap[level];
    if (info) {
      this.anatomicalContext.locationPath = info.path;
      this.anatomicalContext.activeCellType = info.cellType;
    }
    this.saveSnapshot(true);
    this.emitStateChange();
  }

  public perturbKinetochore(chromatidId: string, status: 'UNATTACHED' | 'AMPHOTELIC', tension: number): void {
    for (const chr of this.chromosomes.values()) {
      for (const chromatid of chr.chromatids) {
        if (chromatid && chromatid.id === chromatidId) {
          chromatid.kinetochore.attachmentStatus = status;
          chromatid.kinetochore.tensionRatio = tension;
          chromatid.kinetochore.mad2Status = (status === 'UNATTACHED' || tension < 0.85) ? 'RECRUITED' : 'DEPLETED';
        }
      }
    }
    this.evaluateSAC();
    this.emitStateChange();
  }

  public subscribeState(listener: StateChangeListener): () => void {
    this.stateListeners.add(listener);
    listener(this.getSnapshot());
    return () => this.stateListeners.delete(listener);
  }

  public subscribeEvent(listener: BiologicalEventListener): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  private emitStateChange(): void {
    const snapshot = this.getSnapshot();
    for (const listener of this.stateListeners) listener(snapshot);
  }

  public getMetrics(): BiologicalMetrics {
    return { ...this.metrics };
  }

  public getPhase(): SimulationPhase {
    return this.currentPhase;
  }

  public getCurrentPhase(): SimulationPhase {
    return this.currentPhase;
  }

  public getPhaseSequence(): SimulationPhase[] {
    switch (this.currentProcess) {
      case 'OOGENESIS':
        return [
          'OOGONIA_EXPANSION', 'DICTYATE_ARREST', 'FOLLICULAR_RECRUITMENT',
          'LH_SURGE_RESUMPTION', 'GERMINAL_VESICLE_BREAKDOWN',
          'METAPHASE_I_ACENTROSOMAL', 'FIRST_POLAR_BODY_EXTRUSION',
          'METAPHASE_II_ARREST', 'FERTILIZATION_ACTIVATION',
          'SECOND_POLAR_BODY_EXTRUSION', 'PRONUCLEAR_STAGE_2PN'
        ];
      case 'SPERMATOGENESIS':
        return [
          'SPERMATOGONIA_STEM_A', 'SPERMATOGONIA_COMMITTED_B',
          'PRIMARY_SPERMATOCYTE_PRELEPTOTENE', 'PRIMARY_SPERMATOCYTE_PROPHASE_I',
          'MEIOSIS_I_SPERMATOCYTE', 'SECONDARY_SPERMATOCYTE',
          'MEIOSIS_II_SPERMATOCYTE', 'ROUND_SPERMATID',
          'SPERMIOGENESIS_ELONGATION', 'PROTAMINATION_TRANSITION',
          'SPERMATOZOON_RELEASE'
        ];
      case 'MEIOSIS':
        return [
          'PREMEIOTIC_G1', 'PREMEIOTIC_S', 'LEPTOTENE', 'ZYGOTENE', 'PACHYTENE',
          'DIPLOTENE', 'DIAKINESIS', 'METAPHASE_I', 'ANAPHASE_I',
          'TELOPHASE_I_CYTOKINESIS_I', 'INTERKINESIS', 'PROPHASE_II',
          'METAPHASE_II', 'ANAPHASE_II', 'TELOPHASE_II_CYTOKINESIS_II',
          'FOUR_HAPLOID_PRODUCTS'
        ];
      default:
        return [
          'INTERPHASE_G2', 'PROPHASE', 'PROMETAPHASE', 'METAPHASE',
          'ANAPHASE_A', 'ANAPHASE_B', 'TELOPHASE', 'CYTOKINESIS', 'DAUGHTER_G1'
        ];
    }
  }

  public getSAC(): SpindleAssemblyCheckpointState {
    return { ...this.spindleAssemblyCheckpoint };
  }

  public getBivalents(): BivalentState[] {
    return Array.from(this.bivalents.values());
  }

  public getAnatomicalContext(): AnatomicalScaleContext {
    return { ...this.anatomicalContext, locationPath: [...this.anatomicalContext.locationPath] };
  }

  public getFollicleState(): FollicleHierarchyState | undefined {
    return this.follicleState ? { ...this.follicleState } : undefined;
  }

  public getSeminiferousTubuleState(): SeminiferousTubuleState | undefined {
    return this.seminiferousTubuleState ? { ...this.seminiferousTubuleState } : undefined;
  }

  public getPolarBodies(): PolarBodyState[] | undefined {
    return this.polarBodies ? this.polarBodies.map(p => ({ ...p, metrics: { ...p.metrics }, position: { ...p.position } })) : undefined;
  }

  public getPronuclei(): PronuclearState | undefined {
    if (!this.pronuclei) return undefined;
    return {
      femalePronucleus: { ...this.pronuclei.femalePronucleus, position: { ...this.pronuclei.femalePronucleus.position } },
      malePronucleus: { ...this.pronuclei.malePronucleus, position: { ...this.pronuclei.malePronucleus.position } },
      syngamyComplete: this.pronuclei.syngamyComplete
    };
  }

  public getSpermMorphology(): SpermMorphologyState | undefined {
    if (!this.spermMorphology) return undefined;
    return {
      head: { ...this.spermMorphology.head },
      neck: { ...this.spermMorphology.neck },
      midpiece: { ...this.spermMorphology.midpiece },
      principalPiece: { ...this.spermMorphology.principalPiece },
      endPiece: { ...this.spermMorphology.endPiece },
      flagellarBendingAngle: this.spermMorphology.flagellarBendingAngle
    };
  }

  public getLhSurgeCascade(): LhSurgeCascadeState | undefined {
    return this.lhSurgeCascade ? { ...this.lhSurgeCascade } : undefined;
  }

  public getCalciumOscillation(): CalciumOscillationState | undefined {
    return this.calciumOscillation ? { ...this.calciumOscillation } : undefined;
  }

  public getDevelopmentalAgeYears(): number | undefined {
    return this.developmentalAgeYears;
  }

  public getOocyteSpindleCorticalOffset(): Vector3D | undefined {
    return this.oocyteSpindleCorticalOffset ? { ...this.oocyteSpindleCorticalOffset } : undefined;
  }
}
