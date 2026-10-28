/**
 * AUTHORITATIVE PRESENTATION STATE & BIOLOGICAL MICRO-EVENT REGISTRY
 * 
 * Guarantees the fundamental invariant of Phase 9:
 * "What the timeline says, what the event system says, what the text explains,
 *  and what the learner sees in 3D must describe the same biological moment."
 * 
 * Strict Single Source of Truth for:
 * 1. HUD & Phase Badges
 * 2. Timeline Player & Micro-Event Ticker
 * 3. What Changed (Before -> Now -> Next)
 * 4. 3D Object Highlighting (Cause -> Affected -> Motion)
 * 5. Semantic Zoom Context
 */

import type {
  BiologicalProcess,
  SimulationPhase,
  MitosisPhase,
  MeiosisPhase,
  OogenesisPhase,
  SpermatogenesisPhase,
  CellStateSnapshot,
  ZoomLevelSemantic
} from './types.ts';

export interface BiologicalHighlightTargets {
  causeObjectId?: string;
  affectedObjectId?: string;
  motionDescription?: string;
  highlightCategory?: 'SPINDLE' | 'KINETOCHORE' | 'CHROMOSOME' | 'COHESIN' | 'ENVELOPE' | 'FURROW' | 'SC' | 'CHIASMA';
}

export interface BiologicalMicroEvent {
  readonly eventId: string;
  readonly process: BiologicalProcess;
  readonly stage: SimulationPhase;
  readonly microIndex: number;
  readonly startProgress: number; // 0.0 to 1.0 within stage
  readonly endProgress: number;
  readonly title: string;
  readonly affectedObjects: string[];
  readonly biologicalCause: string;
  readonly biologicalEffect: string;
  readonly previousState: string;
  readonly currentState: string;
  readonly nextState: string;
  readonly commentary: string;
  readonly highlightTargets: BiologicalHighlightTargets;
}

export interface PresentationSimulationState {
  readonly process: BiologicalProcess;
  readonly stage: SimulationPhase;
  readonly phaseProgress: number; // 0.0 to 1.0
  readonly currentEvent: BiologicalMicroEvent;
  readonly previousEvent?: BiologicalMicroEvent;
  readonly nextEvent?: BiologicalMicroEvent;
  readonly biologicalDelta: {
    readonly before: string;
    readonly now: string;
    readonly next: string;
    readonly keyChange: string;
    readonly molecularTrigger: string;
  };
  readonly simulationTime: number; // in seconds
  readonly microTick: number;
  readonly zoomLevel: ZoomLevelSemantic;
  readonly selectedEntityId?: string | null;
  readonly selectedChrId?: string | null;
  readonly selectedChromatidId?: string | null;
}

// ============================================================================
// CANONICAL MICRO-EVENT REGISTRY (EXPLICIT STABLE IDENTITIES)
// ============================================================================

export const CANONICAL_MICRO_EVENTS: Record<string, BiologicalMicroEvent[]> = {
  // --------------------------------------------------------------------------
  // MITOSIS
  // --------------------------------------------------------------------------
  'MITOSIS:INTERPHASE_G2': [
    {
      eventId: 'MITOSIS.G2.CELL_GROWTH',
      process: 'MITOSIS',
      stage: 'INTERPHASE_G2',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.33,
      title: 'G2 Cell Growth & Cyclin B Synthesis',
      affectedObjects: ['cell', 'nucleus'],
      biologicalCause: 'Cdk1 activation through continuous Cyclin B synthesis and nuclear accumulation.',
      biologicalEffect: 'Cell attains mitotic entry volume and synthesizes structural tubulin subunits.',
      previousState: 'S-phase complete; DNA replicated into 46 sister chromatid pairs (4C).',
      currentState: 'Pre-mitotic cell growth and cytoplasmic protein accumulation.',
      nextState: 'Centrosome duplication and PCM maturation.',
      commentary: 'Interphase G2: Pre-mitotic growth phase. Cell volume expands and Cyclin B accumulates.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'nucleus', motionDescription: 'Isotropic cytoplasm expansion', highlightCategory: 'ENVELOPE' }
    },
    {
      eventId: 'MITOSIS.G2.CENTROSOME_DUPLICATION',
      process: 'MITOSIS',
      stage: 'INTERPHASE_G2',
      microIndex: 1,
      startProgress: 0.33,
      endProgress: 0.66,
      title: 'Centrosome Duplication & PCM Maturation',
      affectedObjects: ['centrosome_pole_north', 'centrosome_pole_south'],
      biologicalCause: 'Plk4 and Plk1 kinases recruit gamma-tubulin ring complexes (gamma-TuRC) to PCM.',
      biologicalEffect: 'Centriole pairs duplicate and recruit dense pericentriolar material.',
      previousState: 'Single centrosome adjacent to nuclear envelope.',
      currentState: 'Two mature centriole pairs embedded in expanding PCM matrices.',
      nextState: 'G2/M DNA damage checkpoint evaluation.',
      commentary: 'Centrosome duplication complete; pericentriolar matrix matures with gamma-tubulin ring complexes.',
      highlightTargets: { causeObjectId: 'centrosome_pole_north', affectedObjectId: 'centrosome_pole_south', motionDescription: 'Centrosome maturation', highlightCategory: 'SPINDLE' }
    },
    {
      eventId: 'MITOSIS.G2.REPLICATION_VERIFIED',
      process: 'MITOSIS',
      stage: 'INTERPHASE_G2',
      microIndex: 2,
      startProgress: 0.66,
      endProgress: 1.0,
      title: 'G2/M Checkpoint Clearance',
      affectedObjects: ['chromatin', 'nucleus'],
      biologicalCause: 'ATR/Chk1 signaling ceases as replication forks resolve; Cdc25 activates Cdk1/Cyclin B.',
      biologicalEffect: 'Irreversible commitment to mitotic prophase entry.',
      previousState: 'Replication checkpoint monitoring unligated Okazaki fragments.',
      currentState: 'All 46 chromosomes verified duplicated (92 chromatids, 4C DNA).',
      nextState: 'Chromatin condensin phosphorylation and prophase entry.',
      commentary: 'G2/M checkpoint satisfied: Complete genome replication confirmed with 92 sister chromatids.',
      highlightTargets: { causeObjectId: 'nucleus', affectedObjectId: 'chromatin', motionDescription: 'Pre-condensation stabilization', highlightCategory: 'CHROMOSOME' }
    }
  ],

  'MITOSIS:PROPHASE': [
    {
      eventId: 'MITOSIS.PROPHASE.CHROMOSOME_CONDENSATION',
      process: 'MITOSIS',
      stage: 'PROPHASE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.35,
      title: 'Condensin Activation & Chromatin Compaction',
      affectedObjects: ['chromosomes', 'chromatin'],
      biologicalCause: 'Cdk1/Cyclin B phosphorylates Condensin I and II, inducing superhelical looping.',
      biologicalEffect: 'Amorphous interphase euchromatin compacts into visible cylindrical sister chromatids.',
      previousState: 'Diffuse interphase chromatin occupying nuclear territory.',
      currentState: 'Visible chromatin compaction into cylindrical chromosome bodies.',
      nextState: 'Kinesin-5-mediated centrosome separation.',
      commentary: 'Prophase: Condensin complexes coil chromatin into distinct, individual chromosome arms.',
      highlightTargets: { causeObjectId: 'chromatin', affectedObjectId: 'chromosomes', motionDescription: 'Radial loop folding', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MITOSIS.PROPHASE.CENTROSOME_SEPARATION',
      process: 'MITOSIS',
      stage: 'PROPHASE',
      microIndex: 1,
      startProgress: 0.35,
      endProgress: 0.70,
      title: 'Kinesin-5 Spindle Pole Separation',
      affectedObjects: ['centrosome_pole_north', 'centrosome_pole_south', 'spindleApparatus'],
      biologicalCause: 'Plus-end-directed Kinesin-5 (Eg5) homotetramers cross-link and push antiparallel microtubules.',
      biologicalEffect: 'Centrosomes migrate along nuclear envelope to establish opposite spindle poles.',
      previousState: 'Adjacent centrosomes at northern nuclear periphery.',
      currentState: 'Centrosomes translating toward opposite poles (180 degrees separation).',
      nextState: 'Nucleation of bipolar astral and interpolar microtubule arrays.',
      commentary: 'Eg5 kinesin motors push antiparallel microtubules, driving centrosomes toward opposite poles.',
      highlightTargets: { causeObjectId: 'centrosome_pole_north', affectedObjectId: 'centrosome_pole_south', motionDescription: 'Polar divergence along nuclear envelope', highlightCategory: 'SPINDLE' }
    },
    {
      eventId: 'MITOSIS.PROPHASE.SPINDLE_FORMATION',
      process: 'MITOSIS',
      stage: 'PROPHASE',
      microIndex: 2,
      startProgress: 0.70,
      endProgress: 1.0,
      title: 'Early Spindle Aster Assembly',
      affectedObjects: ['spindleApparatus', 'astralMicrotubules', 'interpolarMicrotubules'],
      biologicalCause: 'Gamma-TuRCs nucleate microtubule minus-ends while dynamic plus-ends probe outward.',
      biologicalEffect: 'Formation of bipolar microtubule basket enveloping the intact nucleus.',
      previousState: 'Centrosomes reaching diametrically opposed positions.',
      currentState: 'Robust astral and interpolar microtubule arrays established.',
      nextState: 'Nuclear envelope breakdown (NEBD).',
      commentary: 'Centrosomes establish bipolar spindle poles; astral arrays anchor to cell cortex.',
      highlightTargets: { causeObjectId: 'spindleApparatus', affectedObjectId: 'centrosome_pole_north', motionDescription: 'Microtubule nucleation radiating outward', highlightCategory: 'SPINDLE' }
    }
  ],

  'MITOSIS:PROMETAPHASE': [
    {
      eventId: 'MITOSIS.PROMETAPHASE.NEBD',
      process: 'MITOSIS',
      stage: 'PROMETAPHASE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.25,
      title: 'Nuclear Envelope Breakdown (NEBD)',
      affectedObjects: ['nuclearEnvelope', 'nucleus'],
      biologicalCause: 'Cdk1 phosphorylates Lamins A, B, and C, causing nuclear lamina depolymerization.',
      biologicalEffect: 'Nuclear membrane ruptures into cytoplasmic vesicles, allowing spindle fibers to invade nucleoplasm.',
      previousState: 'Intact spherical nuclear envelope separating spindle from chromosomes.',
      currentState: 'Nuclear envelope fragmenting and disassembling.',
      nextState: 'Spindle microtubules probe and capture kinetochores.',
      commentary: 'Prometaphase: Phosphorylation of lamins disassembles nuclear envelope, exposing chromosomes to spindle microtubules.',
      highlightTargets: { causeObjectId: 'nucleus', affectedObjectId: 'nuclearEnvelope', motionDescription: 'Vesicular membrane fragmentation', highlightCategory: 'ENVELOPE' }
    },
    {
      eventId: 'MITOSIS.PROMETAPHASE.MICROTUBULE_SEARCH',
      process: 'MITOSIS',
      stage: 'PROMETAPHASE',
      microIndex: 1,
      startProgress: 0.25,
      endProgress: 0.50,
      title: 'Search-and-Capture Dynamic Instability',
      affectedObjects: ['kinetochoreMicrotubules', 'spindleApparatus'],
      biologicalCause: 'Microtubule plus-ends switch stochastically between catastrophe and rescue.',
      biologicalEffect: 'Dynamic microtubule tips probe 3D nucleoplasm seeking outer kinetochore plates.',
      previousState: 'Free unattached chromosomes scattered in central cytoplasm.',
      currentState: 'Growing microtubules extending toward centromeres.',
      nextState: 'Initial lateral and end-on kinetochore contact.',
      commentary: 'Search-and-capture: Dynamic spindle microtubules grow rapidly outward seeking kinetochores.',
      highlightTargets: { causeObjectId: 'centrosome_pole_north', affectedObjectId: 'kinetochoreMicrotubules', motionDescription: 'Plus-end dynamic elongation toward chromosomes', highlightCategory: 'SPINDLE' }
    },
    {
      eventId: 'MITOSIS.PROMETAPHASE.KINETOCHORE_CAPTURE',
      process: 'MITOSIS',
      stage: 'PROMETAPHASE',
      microIndex: 2,
      startProgress: 0.50,
      endProgress: 0.75,
      title: 'Kinetochore Contact & Monotelic Capture',
      affectedObjects: ['kinetochores', 'kinetochoreMicrotubules', 'chromosomes'],
      biologicalCause: 'Ndc80 complex outer fibril heads bind tubulin plus-end lattice.',
      biologicalEffect: 'Single-pole (monotelic) attachments established; Mad2 checkpoint signal remains active.',
      previousState: 'Unattached kinetochores recruiting high Mad2 concentrations.',
      currentState: 'Initial kinetochore attachment forming; chromosome begins poleward tugging.',
      nextState: 'Opposing kinetochore capture and amphitelic biorientation.',
      commentary: 'Kinetochore capture: Ndc80 complex binds spindle microtubule; Mad2 remains active on unattached sister.',
      highlightTargets: { causeObjectId: 'kinetochoreMicrotubules', affectedObjectId: 'kinetochores', motionDescription: 'K-fiber tethering to Ndc80 outer plate', highlightCategory: 'KINETOCHORE' }
    },
    {
      eventId: 'MITOSIS.PROMETAPHASE.BIORIENTATION',
      process: 'MITOSIS',
      stage: 'PROMETAPHASE',
      microIndex: 3,
      startProgress: 0.75,
      endProgress: 1.0,
      title: 'Amphitelic Biorientation & Error Correction',
      affectedObjects: ['kinetochores', 'chromosomes', 'spindleAssemblyCheckpoint'],
      biologicalCause: 'Aurora B kinase destabilizes low-tension syntelic errors until amphitelic tension is achieved.',
      biologicalEffect: 'Sister kinetochores connect to opposite poles; mechanical tension stretches centromeric chromatin.',
      previousState: 'Monotelic and syntelic intermediate attachment errors.',
      currentState: 'Both sister kinetochores tethered to opposing poles under increasing tension.',
      nextState: 'Congression to the equatorial metaphase plate.',
      commentary: 'Amphitelic biorientation: Sister kinetochores establish stable connections to opposite poles under mechanical tension.',
      highlightTargets: { causeObjectId: 'kinetochoreMicrotubules', affectedObjectId: 'chromosomes', motionDescription: 'Bidirectional poleward tension stretch', highlightCategory: 'KINETOCHORE' }
    }
  ],

  'MITOSIS:METAPHASE': [
    {
      eventId: 'MITOSIS.METAPHASE.CONGRESSION',
      process: 'MITOSIS',
      stage: 'METAPHASE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.45,
      title: 'Chromosome Congression & Oscillation',
      affectedObjects: ['chromosomes', 'kinetochores'],
      biologicalCause: 'Coordinated depolymerization and Kinesin-7 (CENP-E) translocates chromosomes along K-fibers.',
      biologicalEffect: 'All 46 chromosomes oscillate toward the equidistant spindle equator.',
      previousState: 'Chromosomes scattered along bipolar spindle axis.',
      currentState: 'Chromosomes oscillating into planar equatorial alignment.',
      nextState: 'Rigid metaphase plate alignment.',
      commentary: 'Metaphase: CENP-E motors and microtubule dynamics congress all 46 chromosomes to the equatorial plane.',
      highlightTargets: { causeObjectId: 'kinetochoreMicrotubules', affectedObjectId: 'chromosomes', motionDescription: 'Equatorial migration and planar alignment', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MITOSIS.METAPHASE.PLATE_ALIGNMENT',
      process: 'MITOSIS',
      stage: 'METAPHASE',
      microIndex: 1,
      startProgress: 0.45,
      endProgress: 0.80,
      title: 'Equatorial Metaphase Plate Alignment',
      affectedObjects: ['chromosomes', 'cohesinRings'],
      biologicalCause: 'Balanced opposing mechanical pull forces equilibrate centromeres at spindle equator.',
      biologicalEffect: 'All 46 centromeres form an immaculate equatorial disk perpendicular to spindle axis.',
      previousState: 'Oscillating chromosomes completing final alignment.',
      currentState: 'Planar alignment complete; centromeric cohesin resists poleward spindle forces.',
      nextState: 'Spindle Assembly Checkpoint (SAC) tension verification.',
      commentary: 'Metaphase plate established: All 46 duplicated chromosomes aligned symmetrically between the poles.',
      highlightTargets: { causeObjectId: 'chromosomes', affectedObjectId: 'cohesinRings', motionDescription: 'Planar disc stabilization at y = 0', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MITOSIS.METAPHASE.SAC_SATISFACTION',
      process: 'MITOSIS',
      stage: 'METAPHASE',
      microIndex: 2,
      startProgress: 0.80,
      endProgress: 1.0,
      title: 'SAC Satisfaction & APC/C Activation',
      affectedObjects: ['spindleAssemblyCheckpoint', 'kinetochores'],
      biologicalCause: 'Mechanical tension (>0.85) physically separates Ndc80 from Aurora B; Mad2 is completely depleted.',
      biologicalEffect: 'Mitotic Checkpoint Complex (MCC) disassembles; APC/C-Cdc20 ubiquitin ligase activates.',
      previousState: 'Mad2 generating inhibitory Wait-Anaphase signal.',
      currentState: 'Mad2 depleted from all 92 kinetochores; SAC satisfied (Gate PASS).',
      nextState: 'Securin degradation and synchronous separase release.',
      commentary: 'SAC SATISFIED: Bipolar tension verified across all 92 kinetochores; APC/C ubiquitin ligase activates.',
      highlightTargets: { causeObjectId: 'kinetochores', affectedObjectId: 'spindleAssemblyCheckpoint', motionDescription: 'Mad2 corona shedding and gate clearance', highlightCategory: 'KINETOCHORE' }
    }
  ],

  'MITOSIS:ANAPHASE_A': [
    {
      eventId: 'MITOSIS.ANAPHASE_A.COHESIN_CLEAVAGE',
      process: 'MITOSIS',
      stage: 'ANAPHASE_A',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.30,
      title: 'Synchronous Centromeric Cohesin Cleavage',
      affectedObjects: ['cohesinRings', 'centromere'],
      biologicalCause: 'APC/C-Cdc20 ubiquitinates Securin for proteasomal destruction, releasing active Separase.',
      biologicalEffect: 'Active Separase endoproteolytically cleaves Scc1/Rad21 across all 46 centromeres simultaneously.',
      previousState: 'Intact cohesin rings holding sister chromatid pairs together under high tension.',
      currentState: 'Cohesin rings opening; sister chromatid arm linkage dissolved.',
      nextState: 'Rapid poleward chromatid disjunction.',
      commentary: 'Anaphase A onset: Active Separase synchronously cleaves centromeric cohesin rings across all 46 chromosomes.',
      highlightTargets: { causeObjectId: 'cohesinRings', affectedObjectId: 'centromere', motionDescription: 'Cohesin ring dissolution', highlightCategory: 'COHESIN' }
    },
    {
      eventId: 'MITOSIS.ANAPHASE_A.SISTER_DISJUNCTION',
      process: 'MITOSIS',
      stage: 'ANAPHASE_A',
      microIndex: 1,
      startProgress: 0.30,
      endProgress: 0.65,
      title: 'Sister Chromatid Disjunction',
      affectedObjects: ['chromosomes', 'chromatids'],
      biologicalCause: 'Loss of cohesin uncouples paired sisters into independent daughter chromosomes.',
      biologicalEffect: '92 sister chromatids become 92 individual single-chromatid chromosomes.',
      previousState: '46 duplicated chromosomes with 2 chromatids each.',
      currentState: '92 independent chromosomes disjoining at the equator.',
      nextState: 'Poleward migration along shortening K-fibers.',
      commentary: 'Sister disjunction: 92 chromatids separate into individual daughter chromosomes (46 to each pole).',
      highlightTargets: { causeObjectId: 'centromere', affectedObjectId: 'chromosomes', motionDescription: 'V-shaped chromatid arm trailing', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MITOSIS.ANAPHASE_A.POLEWARD_MOVEMENT',
      process: 'MITOSIS',
      stage: 'ANAPHASE_A',
      microIndex: 2,
      startProgress: 0.65,
      endProgress: 1.0,
      title: 'Poleward Chromatid Transit (Pacman & Flux)',
      affectedObjects: ['chromosomes', 'kinetochoreMicrotubules'],
      biologicalCause: 'Kinetochore-localized MCAK (kinesin-13) depolymerizes microtubule plus-ends (Pacman mechanism).',
      biologicalEffect: 'Daughter chromosomes migrate rapidly toward opposite spindle poles.',
      previousState: 'Initial separation at the equatorial plate.',
      currentState: 'Chromosomes moving toward poles at ~1 um/min with trailing arms.',
      nextState: 'Interpolar spindle elongation (Anaphase B).',
      commentary: 'Anaphase A: K-fibers depolymerize, pulling separated daughter chromosomes toward opposite poles.',
      highlightTargets: { causeObjectId: 'kinetochoreMicrotubules', affectedObjectId: 'chromosomes', motionDescription: 'Continuous poleward translation toward centrosomes', highlightCategory: 'CHROMOSOME' }
    }
  ],

  'MITOSIS:ANAPHASE_B': [
    {
      eventId: 'MITOSIS.ANAPHASE_B.INTERPOLAR_SLIDING',
      process: 'MITOSIS',
      stage: 'ANAPHASE_B',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.50,
      title: 'Interpolar Microtubule Sliding',
      affectedObjects: ['interpolarMicrotubules', 'spindleApparatus'],
      biologicalCause: 'Kinesin-5 motors cross-link overlapping interpolar microtubules and push them antiparallel.',
      biologicalEffect: 'Spindle midzone generates outward push forces against poles.',
      previousState: 'Chromatids clustered near poles of fixed-length spindle.',
      currentState: 'Interpolar fibers sliding past each other; midzone overlap narrowing.',
      nextState: 'Spindle pole separation and cell elongation.',
      commentary: 'Anaphase B: Kinesin-5 motors slide antiparallel interpolar microtubules, generating outward polar force.',
      highlightTargets: { causeObjectId: 'interpolarMicrotubules', affectedObjectId: 'centrosome_pole_north', motionDescription: 'Outward polar push from spindle midzone', highlightCategory: 'SPINDLE' }
    },
    {
      eventId: 'MITOSIS.ANAPHASE_B.SPINDLE_ELONGATION',
      process: 'MITOSIS',
      stage: 'ANAPHASE_B',
      microIndex: 1,
      startProgress: 0.50,
      endProgress: 1.0,
      title: 'Spindle Pole Divergence & Cell Elongation',
      affectedObjects: ['centrosome_pole_north', 'centrosome_pole_south', 'cell'],
      biologicalCause: 'Cortical dynein pulls astral microtubules while interpolar sliding pushes poles apart.',
      biologicalEffect: 'Pole-to-pole distance increases by ~50%; cell membrane elongates into an ellipsoid.',
      previousState: 'Standard spherical cell with poles at +/- 8 units.',
      currentState: 'Poles separated to +/- 13 units; cell elongated along spindle axis.',
      nextState: 'Nuclear envelope reformation and telophase decondensation.',
      commentary: 'Spindle elongation: Spindle poles diverge, maximizing physical distance between the two genomes.',
      highlightTargets: { causeObjectId: 'centrosome_pole_north', affectedObjectId: 'cell', motionDescription: 'Spindle pole separation and longitudinal cell elongation', highlightCategory: 'SPINDLE' }
    }
  ],

  'MITOSIS:TELOPHASE': [
    {
      eventId: 'MITOSIS.TELOPHASE.CHROMATID_ARRIVAL',
      process: 'MITOSIS',
      stage: 'TELOPHASE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.35,
      title: 'Daughter Genome Clustering at Poles',
      affectedObjects: ['chromosomes', 'spindleApparatus'],
      biologicalCause: 'Kinetochore microtubules completely disassemble as chromosomes reach centrosomes.',
      biologicalEffect: '46 chromosomes cluster tightly into a hemispherical mass at each spindle pole.',
      previousState: 'Chromosomes traveling toward poles during anaphase.',
      currentState: 'Complete arrival and dense polar clustering of 46 chromosomes at each pole.',
      nextState: 'Chromatin decondensation and nuclear lamina reassembly.',
      commentary: 'Telophase: Daughter chromosomes arrive at opposite poles; kinetochore microtubules disassemble.',
      highlightTargets: { causeObjectId: 'chromosomes', affectedObjectId: 'centrosome_pole_north', motionDescription: 'Tight polar hemisphere clustering', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MITOSIS.TELOPHASE.DECONDENSATION',
      process: 'MITOSIS',
      stage: 'TELOPHASE',
      microIndex: 1,
      startProgress: 0.35,
      endProgress: 0.70,
      title: 'Chromatin Decondensation & Transcription Reactivation',
      affectedObjects: ['chromosomes', 'chromatin'],
      biologicalCause: 'PP1 and PP2A phosphatases dephosphorylate condensins and histones.',
      biologicalEffect: 'Tightly packed heterochromatin uncoils into diffuse interphase euchromatin.',
      previousState: 'Highly condensed mitotic chromosome bodies.',
      currentState: 'Chromosomes swelling and uncoiling into fibrillar chromatin.',
      nextState: 'Nuclear envelope and nucleolus reassembly.',
      commentary: 'Chromatin decondenses: Chromosomes uncoil from heterochromatin back into functional euchromatin.',
      highlightTargets: { causeObjectId: 'chromosomes', affectedObjectId: 'chromatin', motionDescription: 'Radial volume swelling and fiber uncoiling', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MITOSIS.TELOPHASE.ENVELOPE_REASSEMBLY',
      process: 'MITOSIS',
      stage: 'TELOPHASE',
      microIndex: 2,
      startProgress: 0.70,
      endProgress: 1.0,
      title: 'Nuclear Envelope & Nucleolus Reconstitution',
      affectedObjects: ['nuclearEnvelope', 'nucleus'],
      biologicalCause: 'Dephosphorylated lamins polymerize; ER membrane vesicles fuse around chromatin clusters.',
      biologicalEffect: 'Two separate, fully sealed nuclear envelopes reform around daughter genomes.',
      previousState: 'Naked polar chromatin masses in open cytoplasm.',
      currentState: 'Dual intact nuclear membranes encapsulating reformed nuclei.',
      nextState: 'Contractile actomyosin ring constriction (Cytokinesis).',
      commentary: 'Nuclear envelope reformation: Dual nuclear membranes seal around the two daughter genomes.',
      highlightTargets: { causeObjectId: 'nucleus', affectedObjectId: 'nuclearEnvelope', motionDescription: 'Spherical membrane envelope coalescing around poles', highlightCategory: 'ENVELOPE' }
    }
  ],

  'MITOSIS:CYTOKINESIS': [
    {
      eventId: 'MITOSIS.CYTOKINESIS.RING_ASSEMBLY',
      process: 'MITOSIS',
      stage: 'CYTOKINESIS',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.30,
      title: 'Contractile Actomyosin Ring Assembly',
      affectedObjects: ['contractileRing', 'cell'],
      biologicalCause: 'Centralspindlin recruits ECT2 to activate RhoA at the equatorial cortex.',
      biologicalEffect: 'Formation of an equatorial circumferential belt of anti-parallel actin and non-muscle myosin II.',
      previousState: 'Uniform cortical actin cytoskeleton along elongated cell.',
      currentState: 'Dense actomyosin ring polymerizing at equatorial midplane.',
      nextState: 'Equatorial cleavage furrow ingression.',
      commentary: 'Cytokinesis: Active RhoA organizes an equatorial actomyosin contractile ring beneath the plasma membrane.',
      highlightTargets: { causeObjectId: 'contractileRing', affectedObjectId: 'cell', motionDescription: 'Equatorial circumferential band assembly', highlightCategory: 'FURROW' }
    },
    {
      eventId: 'MITOSIS.CYTOKINESIS.FURROW_INGRESSION',
      process: 'MITOSIS',
      stage: 'CYTOKINESIS',
      microIndex: 1,
      startProgress: 0.30,
      endProgress: 0.75,
      title: 'Cleavage Furrow Ingression',
      affectedObjects: ['cell', 'contractileRing'],
      biologicalCause: 'Myosin II heads pull actin filaments in a purse-string sliding filament mechanism.',
      biologicalEffect: 'Plasma membrane invaginates inward, forming an hourglass waist between daughter cells.',
      previousState: 'Elongated single cell with wide equator.',
      currentState: 'Furrow deepening continuously; equatorial diameter constricting.',
      nextState: 'Dense midbody formation and ESCRT-III abscission.',
      commentary: 'Cleavage furrow ingression: Actomyosin purse-string constricts the plasma membrane inward.',
      highlightTargets: { causeObjectId: 'contractileRing', affectedObjectId: 'cell', motionDescription: 'Hourglass inward radial constriction', highlightCategory: 'FURROW' }
    },
    {
      eventId: 'MITOSIS.CYTOKINESIS.ABSCISSION',
      process: 'MITOSIS',
      stage: 'CYTOKINESIS',
      microIndex: 2,
      startProgress: 0.75,
      endProgress: 1.0,
      title: 'Midbody Assembly & ESCRT-III Abscission',
      affectedObjects: ['cell', 'contractileRing'],
      biologicalCause: 'ESCRT-III spiral polymers sever the intercellular bridge at the dense midbody.',
      biologicalEffect: 'Plasma membrane fuses, physically dividing cytoplasm into two independent daughter cells.',
      previousState: 'Narrow cytoplasmic canal connecting two swelling lobes.',
      currentState: 'Midbody severed; two distinct plasma membranes fully sealed.',
      nextState: 'Establishment of two viable G1 daughter cells.',
      commentary: 'Abscission complete: ESCRT-III machinery severs the midbody, yielding two independent cells.',
      highlightTargets: { causeObjectId: 'contractileRing', affectedObjectId: 'cell', motionDescription: 'Intercellular bridge membrane fission', highlightCategory: 'FURROW' }
    }
  ],

  'MITOSIS:DAUGHTER_G1': [
    {
      eventId: 'MITOSIS.G1.TWO_DAUGHTER_CELLS',
      process: 'MITOSIS',
      stage: 'DAUGHTER_G1',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Two Genetically Identical Diploid Daughter Cells',
      affectedObjects: ['daughterCells', 'cell'],
      biologicalCause: 'Complete cytokinesis and mitotic exit; Rb protein hypophosphorylated.',
      biologicalEffect: 'Two separate somatic cells enter G1, each with 46 unreplicated chromosomes (2n, 2C).',
      previousState: 'Dividing mother cell completing abscission.',
      currentState: 'Two independent, viable diploid cells with intact nuclei and centrosomes.',
      nextState: 'Interphase metabolic growth and potential future S-phase entry.',
      commentary: 'Mitosis complete: Two identical diploid daughter cells (2n, 46 chromosomes, 2C DNA).',
      highlightTargets: { causeObjectId: 'daughterCells', affectedObjectId: 'cell', motionDescription: 'Independent cell separation', highlightCategory: 'ENVELOPE' }
    }
  ],

  // --------------------------------------------------------------------------
  // MEIOSIS
  // --------------------------------------------------------------------------
  'MEIOSIS:PREMEIOTIC_G1': [
    {
      eventId: 'MEIOSIS.G1.GERMLINE_COMMITMENT',
      process: 'MEIOSIS',
      stage: 'PREMEIOTIC_G1',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Germline Meiotic Commitment (Stra8 Induction)',
      affectedObjects: ['cell', 'nucleus'],
      biologicalCause: 'Retinoic acid signaling induces Stra8 expression, committing germline cell to meiotic entry.',
      biologicalEffect: 'Cell enters meiotic specialization with diploid genome (2n, 46 chr, 2C DNA).',
      previousState: 'Proliferating germline stem cell.',
      currentState: 'Committed primary meiocyte in premeiotic G1.',
      nextState: 'Premeiotic S-phase replication with REC8 cohesin loading.',
      commentary: 'Premeiotic G1: Retinoic acid and Stra8 commit germline cell to reductional meiosis.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'nucleus', motionDescription: 'Nuclear conditioning', highlightCategory: 'ENVELOPE' }
    }
  ],

  'MEIOSIS:PREMEIOTIC_S': [
    {
      eventId: 'MEIOSIS.S.PREMEIOTIC_REPLICATION',
      process: 'MEIOSIS',
      stage: 'PREMEIOTIC_S',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Premeiotic S-Phase & REC8 Cohesin Loading',
      affectedObjects: ['chromosomes', 'chromatin', 'cohesinRings'],
      biologicalCause: 'Meiosis-specific cohesin subunit REC8 replaces mitotic Scc1/Rad21 during replication fork passage.',
      biologicalEffect: 'DNA content doubles from 2C to 4C (92 chromatids) under meiosis-specific REC8 cohesin.',
      previousState: 'Diploid 2C genome in premeiotic G1.',
      currentState: 'Replicated diploid 4C genome bound by meiotic REC8 cohesin.',
      nextState: 'Prophase I Leptotene condensation and programmed double-strand breaks.',
      commentary: 'Premeiotic S: DNA replicates to 4C; meiosis-specific REC8 cohesin loaded along chromosome axes.',
      highlightTargets: { causeObjectId: 'chromatin', affectedObjectId: 'cohesinRings', motionDescription: 'DNA synthesis and REC8 loading', highlightCategory: 'COHESIN' }
    }
  ],

  'MEIOSIS:LEPTOTENE': [
    {
      eventId: 'MEIOSIS.PROPHASE_I.LEPTOTENE_CONDENSATION',
      process: 'MEIOSIS',
      stage: 'LEPTOTENE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.50,
      title: 'Axial Element Condensation (SYCP2 / SYCP3)',
      affectedObjects: ['chromosomes', 'chromatin'],
      biologicalCause: 'SYCP2 and SYCP3 proteins assemble the lateral/axial protein backbone along sister chromatid loops.',
      biologicalEffect: 'Chromatin condenses into thin, thread-like fibers with visible axial cores.',
      previousState: 'Diffuse replicated premeiotic chromatin.',
      currentState: 'Thin thread-like chromosomes with polarized telomeres attached to nuclear envelope.',
      nextState: 'Spo11-catalyzed programmed double-strand break formation.',
      commentary: 'Prophase I (Leptotene): Chromosomes condense along SYCP3 axial elements; telomeres tether to nuclear envelope.',
      highlightTargets: { causeObjectId: 'chromatin', affectedObjectId: 'chromosomes', motionDescription: 'Linear axial compaction', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MEIOSIS.PROPHASE_I.SPO11_DSB_FORMATION',
      process: 'MEIOSIS',
      stage: 'LEPTOTENE',
      microIndex: 1,
      startProgress: 0.50,
      endProgress: 1.0,
      title: 'Programmed DSB Induction by Spo11 Topoisomerase',
      affectedObjects: ['chromosomes'],
      biologicalCause: 'Spo11 transesterase generates targeted double-strand breaks (~250-300 per human spermatocyte).',
      biologicalEffect: 'Dmc1 and Rad51 recombinases coat single-stranded 3-prime DNA tails for homology searching.',
      previousState: 'Intact double-stranded DNA axes.',
      currentState: 'Programmed DSB sites established across chromosome arms.',
      nextState: 'Homolog alignment and synaptonemal complex zippering (Zygotene).',
      commentary: 'Spo11 induces programmed double-strand breaks; Dmc1/Rad51 nucleoprotein filaments initiate homology search.',
      highlightTargets: { causeObjectId: 'chromosomes', affectedObjectId: 'chromosomes', motionDescription: 'DSB locus activation', highlightCategory: 'CHROMOSOME' }
    }
  ],

  'MEIOSIS:ZYGOTENE': [
    {
      eventId: 'MEIOSIS.PROPHASE_I.HOMOLOG_PAIRING',
      process: 'MEIOSIS',
      stage: 'ZYGOTENE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.45,
      title: 'Homolog Pairing & Telomere Bouquet',
      affectedObjects: ['chromosomes', 'bivalents'],
      biologicalCause: 'Dynein-driven telomere movement along nuclear envelope clusters telomeres into a bouquet.',
      biologicalEffect: 'Homologous maternal and paternal chromosomes align in parallel register.',
      previousState: 'Unpaired homologous chromosomes scattered in nucleoplasm.',
      currentState: 'Homologs aligned side-by-side in close physical juxtaposition.',
      nextState: 'Synaptonemal complex transverse filament zippering.',
      commentary: 'Zygotene: Homologous chromosomes align side-by-side; telomere bouquet facilitates homology search.',
      highlightTargets: { causeObjectId: 'chromosomes', affectedObjectId: 'bivalents', motionDescription: 'Lateral parallel pairing of homologs', highlightCategory: 'SC' }
    },
    {
      eventId: 'MEIOSIS.PROPHASE_I.SC_ZIPPERING',
      process: 'MEIOSIS',
      stage: 'ZYGOTENE',
      microIndex: 1,
      startProgress: 0.45,
      endProgress: 1.0,
      title: 'Synaptonemal Complex Transverse Zippering (SYCP1)',
      affectedObjects: ['synaptonemalComplex', 'bivalents'],
      biologicalCause: 'SYCP1 transverse filament coiled-coils zipper the two lateral elements into a central element ladder.',
      biologicalEffect: 'Progressive zippering links homologous axes at a uniform 100 nm spacing.',
      previousState: 'Unzippered axial elements.',
      currentState: 'Synaptonemal complex zippering progressing from telomeres toward centromeres.',
      nextState: 'Complete synapsis across all 23 bivalents (Pachytene).',
      commentary: 'Synapsis begins: SYCP1 transverse filaments zipper maternal and paternal chromosomes together.',
      highlightTargets: { causeObjectId: 'synaptonemalComplex', affectedObjectId: 'bivalents', motionDescription: 'Progressive transverse ladder assembly', highlightCategory: 'SC' }
    }
  ],

  'MEIOSIS:PACHYTENE': [
    {
      eventId: 'MEIOSIS.PROPHASE_I.FULL_SYNAPSIS',
      process: 'MEIOSIS',
      stage: 'PACHYTENE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.50,
      title: 'Complete Synapsis (23 Homologous Bivalents)',
      affectedObjects: ['bivalents', 'synaptonemalComplex'],
      biologicalCause: 'SYCP1, SYCE1, SYCE2, and TEX12 form continuous tripartite protein ribbon along entire bivalent lengths.',
      biologicalEffect: 'All 23 homologous pairs fully zippered into stable bivalents (tetrads).',
      previousState: 'Partially zippered zygotene SC.',
      currentState: '100% complete synaptonemal complex across all autosomes and XY pseudoautosomal region.',
      nextState: 'Recombination nodule resolution and crossing-over.',
      commentary: 'Pachytene: Full synapsis achieved; 23 bivalents assembled with complete synaptonemal complexes.',
      highlightTargets: { causeObjectId: 'synaptonemalComplex', affectedObjectId: 'bivalents', motionDescription: 'Stable tripartite lattice maintenance', highlightCategory: 'SC' }
    },
    {
      eventId: 'MEIOSIS.PROPHASE_I.CROSSOVER_RESOLUTION',
      process: 'MEIOSIS',
      stage: 'PACHYTENE',
      microIndex: 1,
      startProgress: 0.50,
      endProgress: 1.0,
      title: 'Reciprocal Crossover Resolution & Recombination',
      affectedObjects: ['crossovers', 'bivalents', 'chromatids'],
      biologicalCause: 'MLH1-MLH3 resolvase complexes cleave double Holliday junctions into obligate reciprocal crossovers.',
      biologicalEffect: 'At least one reciprocal crossover formed per chromosome arm; non-sister chromatids exchange segments.',
      previousState: 'Double Holliday junctions intermediate.',
      currentState: 'Resolved reciprocal crossovers; physical recombinant DNA strands established.',
      nextState: 'Desynapsis and chiasmata visualization (Diplotene).',
      commentary: 'Crossover resolution: MLH1/MLH3 resolves Holliday junctions into reciprocal crossovers between non-sisters.',
      highlightTargets: { causeObjectId: 'crossovers', affectedObjectId: 'bivalents', motionDescription: 'Reciprocal DNA strand exchange and chiasma bridge formation', highlightCategory: 'CHIASMA' }
    }
  ],

  'MEIOSIS:DIPLOTENE': [
    {
      eventId: 'MEIOSIS.PROPHASE_I.DESYNAPSIS',
      process: 'MEIOSIS',
      stage: 'DIPLOTENE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.50,
      title: 'Synaptonemal Complex Disassembly (Desynapsis)',
      affectedObjects: ['synaptonemalComplex', 'bivalents'],
      biologicalCause: 'Plk1 phosphorylation triggers degradation of central and transverse SYCP elements.',
      biologicalEffect: 'Synaptonemal complex dissolves; homologous chromosomes peel apart along their lengths.',
      previousState: 'Rigid tripartite SC holding homologs together.',
      currentState: 'SC disassembling; homolog cores separating.',
      nextState: 'Homologs held together exclusively by chiasmata.',
      commentary: 'Diplotene: Synaptonemal complex disassembles; homologous chromosome arms peel apart.',
      highlightTargets: { causeObjectId: 'synaptonemalComplex', affectedObjectId: 'bivalents', motionDescription: 'Transverse filament shedding and lateral divergence', highlightCategory: 'SC' }
    },
    {
      eventId: 'MEIOSIS.PROPHASE_I.CHIASMATA_REVEAL',
      process: 'MEIOSIS',
      stage: 'DIPLOTENE',
      microIndex: 1,
      startProgress: 0.50,
      endProgress: 1.0,
      title: 'Chiasmata Physical Bridge Demonstration',
      affectedObjects: ['crossovers', 'bivalents'],
      biologicalCause: 'Sister chromatid arm cohesin (REC8) distally holds non-sister crossovers in physical X-shaped junctions.',
      biologicalEffect: 'Homologs remain physically tethered only at sites of crossing over (chiasmata).',
      previousState: 'SC dissolution underway.',
      currentState: 'Prominent X-shaped chiasmata visibly preventing premature homolog separation.',
      nextState: 'Chiasmata terminalization and nuclear envelope breakdown (Diakinesis).',
      commentary: 'Chiasmata revealed: X-shaped crossover junctions hold homologs together against repulsive forces.',
      highlightTargets: { causeObjectId: 'crossovers', affectedObjectId: 'bivalents', motionDescription: 'Chiasma X-junction tensile stabilization', highlightCategory: 'CHIASMA' }
    }
  ],

  'MEIOSIS:DIAKINESIS': [
    {
      eventId: 'MEIOSIS.PROPHASE_I.CHIASMA_TERMINALIZATION',
      process: 'MEIOSIS',
      stage: 'DIAKINESIS',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.50,
      title: 'Chiasmata Terminalization & Maximum Condensation',
      affectedObjects: ['bivalents', 'crossovers'],
      biologicalCause: 'Chromatin condensation reaches maximum; chiasmata shift toward chromosome arm ends.',
      biologicalEffect: 'Bivalents become compact, highly refractory ring- and rod-shaped structures.',
      previousState: 'Extended diplotene chromosome arms.',
      currentState: 'Maximal condensation; chiasmata terminalized at arm ends.',
      nextState: 'Meiosis I nuclear envelope breakdown.',
      commentary: 'Diakinesis: Chromosomes achieve maximal condensation; chiasmata terminalize toward telomeres.',
      highlightTargets: { causeObjectId: 'bivalents', affectedObjectId: 'crossovers', motionDescription: 'Distal migration of chiasmata to telomeres', highlightCategory: 'CHIASMA' }
    },
    {
      eventId: 'MEIOSIS.PROPHASE_I.NEBD_MEIOSIS_I',
      process: 'MEIOSIS',
      stage: 'DIAKINESIS',
      microIndex: 1,
      startProgress: 0.50,
      endProgress: 1.0,
      title: 'Meiosis I Nuclear Envelope Breakdown',
      affectedObjects: ['nuclearEnvelope', 'bivalents'],
      biologicalCause: 'Cdk1-Cyclin B phosphorylates lamins, triggering meiotic nuclear envelope vesiculation.',
      biologicalEffect: 'Bivalents released into cytoplasm to interact with assembling Meiosis I spindle.',
      previousState: 'Intact germinal vesicle nuclear envelope.',
      currentState: 'Nuclear envelope fragmented; bivalents exposed to spindle microtubules.',
      nextState: 'Meiosis I metaphase plate alignment.',
      commentary: 'Nuclear envelope breakdown: Bivalents are released into cytoplasm to attach to Meiosis I spindle.',
      highlightTargets: { causeObjectId: 'nucleus', affectedObjectId: 'nuclearEnvelope', motionDescription: 'Nuclear membrane dissolution', highlightCategory: 'ENVELOPE' }
    }
  ],

  'MEIOSIS:METAPHASE_I': [
    {
      eventId: 'MEIOSIS.METAPHASE_I.BIVALENT_ALIGNMENT',
      process: 'MEIOSIS',
      stage: 'METAPHASE_I',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.60,
      title: '23 Bivalents Align on Metaphase I Plate',
      affectedObjects: ['bivalents', 'kinetochores'],
      biologicalCause: 'Monopolar co-orientation: Sister kinetochores fuse into a single functional unit facing the same pole.',
      biologicalEffect: '23 bivalents align at the equator, with maternal and paternal centromeres facing opposite poles.',
      previousState: 'Bivalents capturing Meiosis I spindle microtubules.',
      currentState: 'All 23 bivalents aligned at equatorial plate under bipolar homolog tension.',
      nextState: 'Separase activation and arm REC8 cleavage.',
      commentary: 'Metaphase I: 23 bivalents align at the plate; sister kinetochores co-orient toward the same pole.',
      highlightTargets: { causeObjectId: 'spindleApparatus', affectedObjectId: 'bivalents', motionDescription: 'Planar bivalent disk alignment', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MEIOSIS.METAPHASE_I.SAC_TENSION_VERIFIED',
      process: 'MEIOSIS',
      stage: 'METAPHASE_I',
      microIndex: 1,
      startProgress: 0.60,
      endProgress: 1.0,
      title: 'Meiosis I SAC Clearance & APC/C Activation',
      affectedObjects: ['spindleAssemblyCheckpoint', 'bivalents'],
      biologicalCause: 'Tension across homologous centromeres satisfies Meiosis I SAC; Mad2 depleted.',
      biologicalEffect: 'APC/C-Cdc20 activates to initiate arm cohesin cleavage.',
      previousState: 'Wait-Anaphase signaling active.',
      currentState: 'SAC satisfied; APC/C active.',
      nextState: 'Homolog disjunction (Anaphase I).',
      commentary: 'Meiosis I SAC satisfied: Bipolar tension across all 23 bivalents clears anaphase entry.',
      highlightTargets: { causeObjectId: 'bivalents', affectedObjectId: 'spindleAssemblyCheckpoint', motionDescription: 'SAC signal clearance', highlightCategory: 'KINETOCHORE' }
    }
  ],

  'MEIOSIS:ANAPHASE_I': [
    {
      eventId: 'MEIOSIS.ANAPHASE_I.ARM_COHESIN_CLEAVAGE',
      process: 'MEIOSIS',
      stage: 'ANAPHASE_I',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.35,
      title: 'Arm REC8 Cleavage (Centromeric Sgo1-PP2A Shield)',
      affectedObjects: ['cohesinRings', 'chromosomes'],
      biologicalCause: 'Separase cleaves phosphorylated arm REC8, but Shugoshin-1 (Sgo1) and PP2A shield centromeric REC8.',
      biologicalEffect: 'Chiasmata release allows homologs to separate while sister chromatids remain physically united.',
      previousState: 'Intact arm and centromeric REC8 cohesin.',
      currentState: 'Arm cohesin cleaved; centromeric cohesin protected by Sgo1-PP2A.',
      nextState: 'Homologous chromosome disjunction to opposite poles.',
      commentary: 'Anaphase I: Arm REC8 is cleaved, releasing chiasmata; centromeric cohesin is strictly protected by Sgo1.',
      highlightTargets: { causeObjectId: 'cohesinRings', affectedObjectId: 'chromosomes', motionDescription: 'Arm cohesin release with centromeric protection', highlightCategory: 'COHESIN' }
    },
    {
      eventId: 'MEIOSIS.ANAPHASE_I.HOMOLOG_DISJUNCTION',
      process: 'MEIOSIS',
      stage: 'ANAPHASE_I',
      microIndex: 1,
      startProgress: 0.35,
      endProgress: 1.0,
      title: 'Reductional Homolog Disjunction (2n -> 1n)',
      affectedObjects: ['chromosomes', 'bivalents'],
      biologicalCause: 'Kinetochore microtubules pull whole duplicated chromosomes (dyads) to opposite poles.',
      biologicalEffect: '23 maternal/paternal chromosomes segregate independently; chromosome count halves from 46 to 23.',
      previousState: 'Paired bivalents at the metaphase I plate.',
      currentState: 'Whole chromosomes (dyads with 2 chromatids) moving toward opposite poles.',
      nextState: 'Telophase I and asymmetric/symmetric cytokinesis I.',
      commentary: 'Homolog disjunction: Whole duplicated chromosomes separate to opposite poles (Reductional Division).',
      highlightTargets: { causeObjectId: 'kinetochoreMicrotubules', affectedObjectId: 'chromosomes', motionDescription: 'Opposing poleward translation of whole homologous dyads', highlightCategory: 'CHROMOSOME' }
    }
  ],

  'MEIOSIS:TELOPHASE_I_CYTOKINESIS_I': [
    {
      eventId: 'MEIOSIS.TELOPHASE_I.FIRST_DIVISION',
      process: 'MEIOSIS',
      stage: 'TELOPHASE_I_CYTOKINESIS_I',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'First Meiotic Division (1n, 23 chr, 46 chrt, 2C)',
      affectedObjects: ['cell', 'nuclearEnvelope', 'contractileRing'],
      biologicalCause: 'Equatorial contractile ring divides mother cell into two haploid secondary meiocytes.',
      biologicalEffect: 'Two cells formed, each containing 23 duplicated chromosomes (1n, 46 chromatids, 2C DNA).',
      previousState: 'Homologs separated at opposite poles of Meiosis I spindle.',
      currentState: 'Two haploid secondary meiocytes formed with intact cell membranes.',
      nextState: 'Interkinesis without DNA replication.',
      commentary: 'Telophase I / Cytokinesis I: First division completes; chromosome number reduced to haploid (1n = 23).',
      highlightTargets: { causeObjectId: 'contractileRing', affectedObjectId: 'cell', motionDescription: 'Division into two haploid daughter cells', highlightCategory: 'FURROW' }
    }
  ],

  'MEIOSIS:INTERKINESIS': [
    {
      eventId: 'MEIOSIS.INTERKINESIS.DNA_REPLICATION_LOCKED',
      process: 'MEIOSIS',
      stage: 'INTERKINESIS',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Interkinesis: Strict DNA Replication Lock',
      affectedObjects: ['chromosomes', 'nucleus'],
      biologicalCause: 'High residual Cdk activity and Geminin actively prevent pre-RC licensing (no second S-phase).',
      biologicalEffect: 'Brief transitional resting phase preserves 2C DNA content without re-replication.',
      previousState: 'Completed first meiotic division.',
      currentState: 'Secondary meiocytes in transitional interkinesis; DNA synthesis locked.',
      nextState: 'Meiosis II prophase entry.',
      commentary: 'Interkinesis: Transitional interphase; DNA replication is strictly locked to enable haploidization in Meiosis II.',
      highlightTargets: { causeObjectId: 'nucleus', affectedObjectId: 'chromosomes', motionDescription: 'Transitional quiescent state', highlightCategory: 'CHROMOSOME' }
    }
  ],

  'MEIOSIS:PROPHASE_II': [
    {
      eventId: 'MEIOSIS.PROPHASE_II.SPINDLE_II_FORMATION',
      process: 'MEIOSIS',
      stage: 'PROPHASE_II',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Meiosis II Bipolar Spindle Assembly',
      affectedObjects: ['spindleApparatus', 'chromosomes'],
      biologicalCause: 'Centrosomes separate perpendicular to Meiosis I spindle axis; nuclear envelopes disperse.',
      biologicalEffect: 'Bipolar Meiosis II spindles form in each secondary meiocyte.',
      previousState: 'Interkinesis resting nuclei.',
      currentState: '23 dyad chromosomes re-condensing and capturing Meiosis II spindle fibers.',
      nextState: 'Individual dyad alignment on Metaphase II plate.',
      commentary: 'Prophase II: Meiosis II spindles form in both cells; 23 chromosomes prepare for equational division.',
      highlightTargets: { causeObjectId: 'centrosome_pole_north', affectedObjectId: 'spindleApparatus', motionDescription: 'Perpendicular Meiosis II spindle nucleation', highlightCategory: 'SPINDLE' }
    }
  ],

  'MEIOSIS:METAPHASE_II': [
    {
      eventId: 'MEIOSIS.METAPHASE_II.PLATE_ALIGNMENT',
      process: 'MEIOSIS',
      stage: 'METAPHASE_II',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 0.70,
      title: 'Metaphase II Plate Alignment (Equational)',
      affectedObjects: ['chromosomes', 'kinetochores'],
      biologicalCause: 'Bipolar orientation: Sister kinetochores now face opposite poles (amphitelic attachment).',
      biologicalEffect: '23 duplicated chromosomes align individually at the Metaphase II equator.',
      previousState: 'Chromosomes congressing along Meiosis II spindle.',
      currentState: '23 chromosomes aligned individually; centromeric REC8 under tension.',
      nextState: 'Sgo1 degradation and centromeric cohesin cleavage.',
      commentary: 'Metaphase II: 23 individual chromosomes align at the equator; sister kinetochores face opposite poles.',
      highlightTargets: { causeObjectId: 'spindleApparatus', affectedObjectId: 'chromosomes', motionDescription: 'Equatorial plate alignment of 23 dyads', highlightCategory: 'CHROMOSOME' }
    },
    {
      eventId: 'MEIOSIS.METAPHASE_II.SAC_CLEARANCE',
      process: 'MEIOSIS',
      stage: 'METAPHASE_II',
      microIndex: 1,
      startProgress: 0.70,
      endProgress: 1.0,
      title: 'Meiosis II SAC Clearance & Sgo1 Degradation',
      affectedObjects: ['spindleAssemblyCheckpoint', 'cohesinRings'],
      biologicalCause: 'Bipolar tension across centromeres depletes Mad2; Sgo1 is degraded or relocated.',
      biologicalEffect: 'Centromeric REC8 cohesin becomes accessible to active Separase.',
      previousState: 'Sgo1 protecting centromeric cohesin.',
      currentState: 'Sgo1 protection lost; APC/C-Cdc20 active.',
      nextState: 'Sister chromatid separation (Anaphase II).',
      commentary: 'Meiosis II SAC satisfied: Sgo1 shield removed; centromeric cohesin exposed to Separase.',
      highlightTargets: { causeObjectId: 'kinetochores', affectedObjectId: 'cohesinRings', motionDescription: 'Sgo1 depletion from centromere', highlightCategory: 'COHESIN' }
    }
  ],

  'MEIOSIS:ANAPHASE_II': [
    {
      eventId: 'MEIOSIS.ANAPHASE_II.SISTER_SEPARATION',
      process: 'MEIOSIS',
      stage: 'ANAPHASE_II',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Equational Sister Chromatid Separation',
      affectedObjects: ['chromatids', 'chromosomes'],
      biologicalCause: 'Separase cleaves centromeric REC8; K-fibers pull single chromatids to opposite poles.',
      biologicalEffect: 'Sister chromatids separate, reducing DNA content from 2C to 1C (Equational Division).',
      previousState: '23 duplicated chromosomes at Metaphase II plate.',
      currentState: '23 single-chromatid chromosomes traveling to opposite poles in each cell.',
      nextState: 'Telophase II and formation of 4 haploid gametes.',
      commentary: 'Anaphase II: Centromeric cohesin cleaved; sister chromatids separate to opposite poles (Equational Division).',
      highlightTargets: { causeObjectId: 'kinetochoreMicrotubules', affectedObjectId: 'chromatids', motionDescription: 'Equational sister separation along spindle', highlightCategory: 'CHROMOSOME' }
    }
  ],

  'MEIOSIS:TELOPHASE_II_CYTOKINESIS_II': [
    {
      eventId: 'MEIOSIS.TELOPHASE_II.FOUR_CELL_CYTOKINESIS',
      process: 'MEIOSIS',
      stage: 'TELOPHASE_II_CYTOKINESIS_II',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Second Meiotic Division (Four Products)',
      affectedObjects: ['cell', 'nuclearEnvelope', 'contractileRing'],
      biologicalCause: 'Cytokinesis II constricts both dividing cells, encapsulating 4 haploid nuclei.',
      biologicalEffect: 'Formation of 4 separate cell bodies, each with 23 individual chromosomes (1n, 1C).',
      previousState: 'Chromatids arriving at poles of Meiosis II spindles.',
      currentState: 'Four distinct daughter cells undergoing final abscission.',
      nextState: 'Mature haploid gametes.',
      commentary: 'Telophase II / Cytokinesis II: Second division completes, producing four distinct cells.',
      highlightTargets: { causeObjectId: 'contractileRing', affectedObjectId: 'cell', motionDescription: 'Simultaneous dual cleavage furrowing', highlightCategory: 'FURROW' }
    }
  ],

  'MEIOSIS:FOUR_HAPLOID_PRODUCTS': [
    {
      eventId: 'MEIOSIS.GAMETES.FOUR_HAPLOID_GAMETES',
      process: 'MEIOSIS',
      stage: 'FOUR_HAPLOID_PRODUCTS',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Four Genetically Unique Haploid Gametes',
      affectedObjects: ['haploidGametes'],
      biologicalCause: 'Meiosis complete: Independent assortment and crossing-over ensure unique genetic identity.',
      biologicalEffect: '4 viable gametes, each strictly haploid (1n = 23 chromosomes, 23 chromatids, 1C DNA).',
      previousState: 'Cytokinesis II abscission in progress.',
      currentState: 'Four distinct haploid gametes with unique recombinant genomes.',
      nextState: 'Gametogenesis specialization (spermatid / oocyte maturation).',
      commentary: 'Meiosis complete: Four genetically unique haploid gamete products (1n, 23 chr, 1C DNA).',
      highlightTargets: { causeObjectId: 'haploidGametes', affectedObjectId: 'haploidGametes', motionDescription: 'Independent gamete clustering', highlightCategory: 'CHROMOSOME' }
    }
  ],

  // --------------------------------------------------------------------------
  // OOGENESIS
  // --------------------------------------------------------------------------
  'OOGENESIS:OOGONIA_EXPANSION': [
    {
      eventId: 'OOG.OOGONIA.MITOTIC_EXPANSION',
      process: 'OOGENESIS',
      stage: 'OOGONIA_EXPANSION',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Fetal Oogonia Proliferation',
      affectedObjects: ['cell', 'nucleus'],
      biologicalCause: 'Mitotic cyclin/CDK activity in prenatal ovarian cortex.',
      biologicalEffect: 'Mitotic proliferation establishes peak germ cell endowment (6-7 million).',
      previousState: 'Primordial germ cells arriving at female genital ridge.',
      currentState: 'Active mitotic proliferation of diploid oogonia in fetal ovary.',
      nextState: 'Meiotic entry and prolonged Dictyate Arrest.',
      commentary: 'Oogonia proliferation: Prenatal mitosis establishes lifetime oocyte pool.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'nucleus', motionDescription: 'Mitotic wave', highlightCategory: 'ENVELOPE' }
    }
  ],

  'OOGENESIS:DICTYATE_ARREST': [
    {
      eventId: 'OOG.DICTYATE.PROLONGED_ARREST',
      process: 'OOGENESIS',
      stage: 'DICTYATE_ARREST',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Germinal Vesicle Dictyate Arrest',
      affectedObjects: ['nucleus', 'follicle'],
      biologicalCause: 'Granulosa cGMP flux inhibits PDE3A, sustaining high cAMP and PKA phosphorylation of Cdk1.',
      biologicalEffect: 'Oocyte remains quiescent in diplotene germinal vesicle for 12 to 50 years.',
      previousState: 'Fetal entry into Meiosis I prophase.',
      currentState: 'Prolonged diplotene arrest within primordial follicle in ovarian cortex.',
      nextState: 'Pre-ovulatory follicular recruitment.',
      commentary: 'Dictyate arrest: Germinal vesicle holds meiosis in stasis until puberty.',
      highlightTargets: { causeObjectId: 'nucleus', affectedObjectId: 'follicle', motionDescription: 'Quiescent stasis', highlightCategory: 'ENVELOPE' }
    }
  ],

  'OOGENESIS:FOLLICULAR_RECRUITMENT': [
    {
      eventId: 'OOG.FOLLICLE.GROWTH_ZONE',
      process: 'OOGENESIS',
      stage: 'FOLLICULAR_RECRUITMENT',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Follicular Recruitment & Growth',
      affectedObjects: ['follicle', 'cell'],
      biologicalCause: 'FSH receptor signaling stimulates granulosa multilayering and theca differentiation.',
      biologicalEffect: 'Oocyte volume expands 100-fold and zona pellucida matrix forms.',
      previousState: 'Quiescent primordial follicle in ovarian stroma.',
      currentState: 'Antral follicle maturation with developing fluid-filled cavity.',
      nextState: 'Pre-ovulatory LH surge.',
      commentary: 'Follicular recruitment: Oocyte cytoplasm expands 100x with maternal RNA endowment.',
      highlightTargets: { causeObjectId: 'follicle', affectedObjectId: 'cell', motionDescription: 'Antral expansion', highlightCategory: 'FURROW' }
    }
  ],

  'OOGENESIS:LH_SURGE_RESUMPTION': [
    {
      eventId: 'OOG.LH.RESUMPTION_CASCADE',
      process: 'OOGENESIS',
      stage: 'LH_SURGE_RESUMPTION',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'LH Surge & Meiotic Resumption',
      affectedObjects: ['follicle', 'nucleus'],
      biologicalCause: 'Pituitary LH pulse dephosphorylates NPR2 and closes mural gap junctions.',
      biologicalEffect: 'Intra-oocyte cAMP drops, allowing PDE3A activation and MPF/CDK1-Cyclin B assembly.',
      previousState: 'Dictyate arrest sustained by granulosa cGMP transfer.',
      currentState: 'Rapid meiotic resumption cascade triggered by hormonal surge.',
      nextState: 'Germinal vesicle envelope dissolution (GVBD).',
      commentary: 'LH surge closes gap junctions; cAMP drops to unleash MPF and resume Meiosis I.',
      highlightTargets: { causeObjectId: 'follicle', affectedObjectId: 'nucleus', motionDescription: 'Hormonal signaling cascade', highlightCategory: 'ENVELOPE' }
    }
  ],

  'OOGENESIS:GERMINAL_VESICLE_BREAKDOWN': [
    {
      eventId: 'OOG.GVBD.ENVELOPE_BREAKDOWN',
      process: 'OOGENESIS',
      stage: 'GERMINAL_VESICLE_BREAKDOWN',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Germinal Vesicle Breakdown (GVBD)',
      affectedObjects: ['nucleus', 'spindle'],
      biologicalCause: 'Cdk1 and Aurora A kinases phosphorylate nuclear lamina; Ran-GTP nucleates MTOCs.',
      biologicalEffect: 'Nuclear lamina disintegrates; acentrosomal spindle poles condense around bivalents.',
      previousState: 'Intact germinal vesicle nucleus.',
      currentState: 'Nuclear envelope fragmented; acentrosomal microtubule clusters assembling.',
      nextState: 'Acentrosomal Metaphase I spindle formation.',
      commentary: 'GVBD: Germinal vesicle envelope dissolves as acentrosomal spindle self-assembles.',
      highlightTargets: { causeObjectId: 'nucleus', affectedObjectId: 'spindle', motionDescription: 'Lamina dissolution', highlightCategory: 'ENVELOPE' }
    }
  ],

  'OOGENESIS:METAPHASE_I_ACENTROSOMAL': [
    {
      eventId: 'OOG.MET_I.CORTICAL_MIGRATION',
      process: 'OOGENESIS',
      stage: 'METAPHASE_I_ACENTROSOMAL',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Acentrosomal Spindle & Cortical Migration',
      affectedObjects: ['spindle', 'cell'],
      biologicalCause: 'Formin-2 and Spire nucleate actin meshwork pushing spindle toward oocyte cortex.',
      biologicalEffect: 'Barrel-shaped acentrosomal spindle docks perpendicular to subcortical actin.',
      previousState: 'Centrally assembled acentrosomal spindle.',
      currentState: 'Asymmetric peripheral positioning of Metaphase I spindle.',
      nextState: 'Asymmetric cytokinesis and First Polar Body extrusion.',
      commentary: 'Formin-2/Spire actin networks push spindle to cortex for asymmetric cleavage.',
      highlightTargets: { causeObjectId: 'spindle', affectedObjectId: 'cell', motionDescription: 'Cortical actin migration', highlightCategory: 'SPINDLE' }
    }
  ],

  'OOGENESIS:FIRST_POLAR_BODY_EXTRUSION': [
    {
      eventId: 'OOG.PB1.EXTRUSION',
      process: 'OOGENESIS',
      stage: 'FIRST_POLAR_BODY_EXTRUSION',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'First Polar Body (PB1) Extrusion',
      affectedObjects: ['polarBody1', 'cell'],
      biologicalCause: 'Unilateral cortical actomyosin ring constricts above the outer spindle pole.',
      biologicalEffect: 'PB1 (n=23, 2C) is extruded, conserving >99% of ooplasm in secondary oocyte.',
      previousState: 'Peripherally docked acentrosomal spindle.',
      currentState: 'Asymmetric cytokinesis ejects PB1 into perivitelline space.',
      nextState: 'Immediate entry into Meiosis II and CSF arrest.',
      commentary: 'First Polar Body extruded: Nutrient-rich cytoplasm is preserved in the secondary oocyte.',
      highlightTargets: { causeObjectId: 'polarBody1', affectedObjectId: 'cell', motionDescription: 'Asymmetric furrowing', highlightCategory: 'FURROW' }
    }
  ],

  'OOGENESIS:METAPHASE_II_ARREST': [
    {
      eventId: 'OOG.MET_II.CSF_ARREST',
      process: 'OOGENESIS',
      stage: 'METAPHASE_II_ARREST',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Metaphase II Arrest (CSF / Emi2)',
      affectedObjects: ['spindle', 'chromosomes'],
      biologicalCause: 'Cytostatic Factor (CSF / Emi2 / Erp1) binds and inhibits APC/C-Cdc20.',
      biologicalEffect: 'Secondary oocyte arrests at Metaphase II plate awaiting sperm-derived activation.',
      previousState: 'Extrusion of first polar body.',
      currentState: 'Ovulated secondary oocyte held in stasis at Metaphase II plate.',
      nextState: 'Fertilization and sperm PLC-zeta delivery.',
      commentary: 'Metaphase II arrest: Cytostatic factor (Emi2) holds spindle until sperm arrives.',
      highlightTargets: { causeObjectId: 'spindle', affectedObjectId: 'chromosomes', motionDescription: 'Bipolar plate tension', highlightCategory: 'KINETOCHORE' }
    }
  ],

  'OOGENESIS:FERTILIZATION_ACTIVATION': [
    {
      eventId: 'OOG.FERT.CALCIUM_OSCILLATIONS',
      process: 'OOGENESIS',
      stage: 'FERTILIZATION_ACTIVATION',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Fertilization & Calcium Activation Waves',
      affectedObjects: ['cell', 'spindle'],
      biologicalCause: 'Sperm fusion releases PLC-zeta, producing IP3 and repetitive cytosolic Ca2+ oscillations.',
      biologicalEffect: 'CaMKII phosphorylates and destroys Emi2, releasing APC/C to complete Meiosis II.',
      previousState: 'Metaphase II arrest in ampulla of Fallopian tube.',
      currentState: 'Oscillatory calcium waves trigger cortical reaction and meiotic resumption.',
      nextState: 'Second Polar Body (PB2) extrusion.',
      commentary: 'Sperm PLC-zeta triggers calcium oscillations, destroying Emi2 and resuming Meiosis II.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'spindle', motionDescription: 'Calcium wave propagation', highlightCategory: 'FURROW' }
    }
  ],

  'OOGENESIS:SECOND_POLAR_BODY_EXTRUSION': [
    {
      eventId: 'OOG.PB2.EXTRUSION',
      process: 'OOGENESIS',
      stage: 'SECOND_POLAR_BODY_EXTRUSION',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Second Polar Body (PB2) Extrusion',
      affectedObjects: ['polarBody2', 'cell'],
      biologicalCause: 'Equational division of sister chromatids followed by cortical furrow constriction.',
      biologicalEffect: 'PB2 (n=23, 1C) extruded beneath zona pellucida, completing female meiosis.',
      previousState: 'Anaphase II chromatid separation.',
      currentState: 'Asymmetric cytokinesis ejects PB2; maternal haploid genome retained.',
      nextState: 'Decondensation into distinct female pronucleus (2PN).',
      commentary: 'PB2 extruded: Female meiosis successfully finishes with single haploid set retained.',
      highlightTargets: { causeObjectId: 'polarBody2', affectedObjectId: 'cell', motionDescription: 'Second polar extrusion', highlightCategory: 'FURROW' }
    }
  ],

  'OOGENESIS:PRONUCLEAR_STAGE_2PN': [
    {
      eventId: 'OOG.PRONUCLEI.TWO_PRONUCLEI_STAGE',
      process: 'OOGENESIS',
      stage: 'PRONUCLEAR_STAGE_2PN',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Pronuclear Stage (2PN Zygote)',
      affectedObjects: ['pronuclei', 'cell'],
      biologicalCause: 'Protamine-to-histone exchange in paternal genome; nuclear envelope reassembly around each set.',
      biologicalEffect: 'Two distinct haploid pronuclei (female & male 2PN) synthesize DNA prior to syngamy.',
      previousState: 'Second polar body extrusion and sperm chromatin decondensation.',
      currentState: 'Two separate pronuclei migrating toward center of zygote.',
      nextState: 'Syngamy and first embryonic cleavage division.',
      commentary: '2PN zygote: Separate female and male pronuclei replicate DNA before syngamy.',
      highlightTargets: { causeObjectId: 'pronuclei', affectedObjectId: 'cell', motionDescription: 'Pronuclear apposition', highlightCategory: 'ENVELOPE' }
    }
  ],

  // --------------------------------------------------------------------------
  // SPERMATOGENESIS
  // --------------------------------------------------------------------------
  'SPERMATOGENESIS:SPERMATOGONIA_STEM_A': [
    {
      eventId: 'SPERM.STEM_A.SELF_RENEWAL',
      process: 'SPERMATOGENESIS',
      stage: 'SPERMATOGONIA_STEM_A',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Spermatogonial Stem Cells (Type As)',
      affectedObjects: ['cell', 'seminiferousTubule'],
      biologicalCause: 'Sertoli-derived GDNF maintains As stem cell niche at basal lamina.',
      biologicalEffect: 'Continuous self-renewal guarantees lifelong male fertility.',
      previousState: 'Quiescent stem cell niche in basal compartment.',
      currentState: 'Type As spermatogonia dividing at basal lamina of seminiferous tubule.',
      nextState: 'Committed division producing Type B spermatogonia.',
      commentary: 'Type As stem cells: Lifelong self-renewal at the tubule basal lamina.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'seminiferousTubule', motionDescription: 'Basal stem division', highlightCategory: 'FURROW' }
    }
  ],

  'SPERMATOGENESIS:SPERMATOGONIA_COMMITTED_B': [
    {
      eventId: 'SPERM.COMMITTED_B.MITOTIC_EXPANSION',
      process: 'SPERMATOGENESIS',
      stage: 'SPERMATOGONIA_COMMITTED_B',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Committed Spermatogonia (Type B)',
      affectedObjects: ['cell', 'nucleus'],
      biologicalCause: 'Downregulation of Plzf; induction of Stra8 commits cells to meiotic entry.',
      biologicalEffect: 'Mitotic transit amplifications linked by syncytial cytoplasmic bridges.',
      previousState: 'Type As and Apr spermatogonia divisions.',
      currentState: 'Type B spermatogonia forming clonal cohorts in basal compartment.',
      nextState: 'Preleptotene trans-barrier migration.',
      commentary: 'Type B spermatogonia: Incomplete cytokinesis creates intercellular bridges.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'nucleus', motionDescription: 'Clonal expansion', highlightCategory: 'FURROW' }
    }
  ],

  'SPERMATOGENESIS:PRIMARY_SPERMATOCYTE_PRELEPTOTENE': [
    {
      eventId: 'SPERM.PRELEPTOTENE.BTB_TRAVERSAL',
      process: 'SPERMATOGENESIS',
      stage: 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Preleptotene & Blood-Testis Barrier Traversal',
      affectedObjects: ['cell', 'seminiferousTubule'],
      biologicalCause: 'Claudin-11 tight junctions remodel dynamically to permit migration without barrier breach.',
      biologicalEffect: 'Cells migrate from basal to adluminal immunoprivileged compartment during S-phase.',
      previousState: 'Basal compartment committed spermatogonia.',
      currentState: 'Primary spermatocytes traversing Sertoli junctional complexes.',
      nextState: 'Prophase I synapsis and XY body formation.',
      commentary: 'Preleptotene traversal: Cells pass the Blood-Testis Barrier into the immune-privileged niche.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'seminiferousTubule', motionDescription: 'Junctional remodeling', highlightCategory: 'ENVELOPE' }
    }
  ],

  'SPERMATOGENESIS:PRIMARY_SPERMATOCYTE_PROPHASE_I': [
    {
      eventId: 'SPERM.PROPHASE_I.XY_BODY_MSCI',
      process: 'SPERMATOGENESIS',
      stage: 'PRIMARY_SPERMATOCYTE_PROPHASE_I',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Prophase I & Meiotic Sex Chromosome Inactivation (MSCI)',
      affectedObjects: ['chromosomes', 'nucleus'],
      biologicalCause: 'ATR kinase phosphorylates H2AX across unsynapsed X-Y non-homologous axes.',
      biologicalEffect: 'Autosomes complete synapsis while XY body undergoes transcriptional silencing.',
      previousState: 'Adluminal entry after BTB passage.',
      currentState: '22 autosome bivalents synapsed; condensed XY sex body at nuclear periphery.',
      nextState: 'Meiosis I reductional division.',
      commentary: 'MSCI: X and Y pair only at PAR regions while transcription is silenced in the sex body.',
      highlightTargets: { causeObjectId: 'chromosomes', affectedObjectId: 'nucleus', motionDescription: 'Sex body condensation', highlightCategory: 'CHROMOSOME' }
    }
  ],

  'SPERMATOGENESIS:MEIOSIS_I_SPERMATOCYTE': [
    {
      eventId: 'SPERM.MEIOSIS_I.SYMMETRIC_DIVISION',
      process: 'SPERMATOGENESIS',
      stage: 'MEIOSIS_I_SPERMATOCYTE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Symmetric Meiosis I Division',
      affectedObjects: ['cell', 'spindle'],
      biologicalCause: 'Bipolar spindle cuts equatorially with equal central spindle positioning.',
      biologicalEffect: 'Equal cytoplasmic division produces 2 secondary spermatocytes (n = 23, 2C).',
      previousState: 'Primary spermatocyte with aligned bivalents.',
      currentState: 'Symmetric cytokinesis dividing primary spermatocyte equally.',
      nextState: 'Secondary spermatocyte intermediate.',
      commentary: 'Symmetric Meiosis I: Equal partition yields two secondary spermatocytes (n=23, 2C).',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'spindle', motionDescription: 'Equatorial furrowing', highlightCategory: 'FURROW' }
    }
  ],

  'SPERMATOGENESIS:SECONDARY_SPERMATOCYTE': [
    {
      eventId: 'SPERM.SECONDARY.REPLICATION_LOCK',
      process: 'SPERMATOGENESIS',
      stage: 'SECONDARY_SPERMATOCYTE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Secondary Spermatocytes & Interkinesis Lock',
      affectedObjects: ['cell', 'nucleus'],
      biologicalCause: 'Replication licensing blocked (Cdt1 inhibition) during rapid interkinesis (~8 hours).',
      biologicalEffect: 'Cells enter Meiosis II without DNA synthesis (2C -> 1C transition).',
      previousState: 'Newly completed Meiosis I cytokinesis.',
      currentState: 'Short-lived secondary spermatocytes with duplicated centrioles.',
      nextState: 'Meiosis II equational division.',
      commentary: 'Secondary spermatocytes: Brief ~8 hour transit skipping DNA replication.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'nucleus', motionDescription: 'Spindle reorganization', highlightCategory: 'SPINDLE' }
    }
  ],

  'SPERMATOGENESIS:MEIOSIS_II_SPERMATOCYTE': [
    {
      eventId: 'SPERM.MEIOSIS_II.EQUATIONAL_DIVISION',
      process: 'SPERMATOGENESIS',
      stage: 'MEIOSIS_II_SPERMATOCYTE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Meiosis II Equational Division',
      affectedObjects: ['cell', 'chromosomes'],
      biologicalCause: 'Centromeric cohesin cleaved by separase under bipolar Meiosis II tension.',
      biologicalEffect: 'Sister chromatids segregate symmetrically into 4 haploid round spermatids (n = 23, 1C).',
      previousState: 'Secondary spermatocytes aligned at metaphase II plate.',
      currentState: 'Simultaneous equational division in paired spermatocytes.',
      nextState: 'Spherical round spermatids.',
      commentary: 'Meiosis II: Sister chromatids separate, generating 4 haploid round spermatids.',
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'chromosomes', motionDescription: 'Bipolar sister separation', highlightCategory: 'KINETOCHORE' }
    }
  ],

  'SPERMATOGENESIS:ROUND_SPERMATID': [
    {
      eventId: 'SPERM.ROUND.ACROSOME_FORMATION',
      process: 'SPERMATOGENESIS',
      stage: 'ROUND_SPERMATID',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Round Spermatids & Acrosome Genesis',
      affectedObjects: ['cell', 'spermMorphology'],
      biologicalCause: 'Golgi transport vesicles coalesce over anterior nuclear pole to form acrosomal vesicle.',
      biologicalEffect: 'Spherical haploid spermatid initiates morphological transformation.',
      previousState: 'Meiosis II cytokinesis abscission.',
      currentState: 'Early post-meiotic spermatids with prominent acrosomal cap and chromatoid body.',
      nextState: 'Nuclear elongation and flagellar axoneme growth.',
      commentary: 'Round spermatids: Golgi vesicles coalesce to form the enzyme-packed acrosome cap.',
      highlightTargets: { causeObjectId: 'spermMorphology', affectedObjectId: 'cell', motionDescription: 'Golgi vesicle fusion', highlightCategory: 'ENVELOPE' }
    }
  ],

  'SPERMATOGENESIS:SPERMIOGENESIS_ELONGATION': [
    {
      eventId: 'SPERM.ELONGATION.MANCHETTE_AXONEME',
      process: 'SPERMATOGENESIS',
      stage: 'SPERMIOGENESIS_ELONGATION',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Spermiogenesis Nuclear Elongation & Axoneme',
      affectedObjects: ['spermMorphology', 'cell'],
      biologicalCause: 'Manchette microtubule skirt exerts mechanical constriction while axoneme nucleates from distal centriole.',
      biologicalEffect: 'Nucleus elongates hydrodynamic shape; 9+2 axoneme projects into tubule lumen.',
      previousState: 'Spherical round spermatid.',
      currentState: 'Elongating spermatid with developing flagellum and condensing chromatin.',
      nextState: 'Histone-to-protamine replacement.',
      commentary: 'Elongation: The manchette microtubule sleeve compresses the nucleus as flagellum extends.',
      highlightTargets: { causeObjectId: 'spermMorphology', affectedObjectId: 'cell', motionDescription: 'Microtubule sleeve elongation', highlightCategory: 'FURROW' }
    }
  ],

  'SPERMATOGENESIS:PROTAMINATION_TRANSITION': [
    {
      eventId: 'SPERM.PROTAMINE.TOROID_COMPACTION',
      process: 'SPERMATOGENESIS',
      stage: 'PROTAMINATION_TRANSITION',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Histone-to-Protamine Transition',
      affectedObjects: ['spermMorphology', 'chromosomes'],
      biologicalCause: 'Histone hyperacetylation allows replacement by Transition Proteins (TNP1/2), then Protamine 1/2.',
      biologicalEffect: 'DNA is compacted 6-fold into crystalline toroids; gene transcription ceases.',
      previousState: 'Nucleosomal chromatin in elongating spermatid.',
      currentState: 'Highly condensed, transcriptionally silent sperm head.',
      nextState: 'Spermiation into tubular lumen.',
      commentary: 'Protamination: Basic protamines condense DNA into toroids, shrinking the nucleus 6-fold.',
      highlightTargets: { causeObjectId: 'spermMorphology', affectedObjectId: 'chromosomes', motionDescription: 'Toroidal chromatin compaction', highlightCategory: 'CHROMOSOME' }
    }
  ],

  'SPERMATOGENESIS:SPERMATOZOON_RELEASE': [
    {
      eventId: 'SPERM.SPERMIATION.LUMINAL_RELEASE',
      process: 'SPERMATOGENESIS',
      stage: 'SPERMATOZOON_RELEASE',
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: 'Spermatozoon Release (Spermiation)',
      affectedObjects: ['spermMorphology', 'seminiferousTubule'],
      biologicalCause: 'Sertoli cells phagocytose the residual cytoplasmic body and sever apical ectoplasmic specializations.',
      biologicalEffect: 'Streamlined mature spermatozoon (n = 23, 1C) enters fluid currents of tubule lumen.',
      previousState: 'Elongated spermatid anchored in Sertoli crypts.',
      currentState: 'Free hydrodynamic spermatozoon in seminiferous tubule lumen.',
      nextState: 'Epididymal transit and capacitation.',
      commentary: 'Spermiation: Sertoli cells phagocytose excess cytoplasm, releasing mature spermatozoa.',
      highlightTargets: { causeObjectId: 'spermMorphology', affectedObjectId: 'seminiferousTubule', motionDescription: 'Luminal fluid release', highlightCategory: 'FURROW' }
    }
  ]
};

// ============================================================================
// AUTHORITATIVE PRESENTATION DERIVATION ENGINE
// ============================================================================

/**
 * Returns the active micro-event matching the exact process, phase, and progress.
 */
export function getActiveMicroEvent(
  process: BiologicalProcess,
  phase: SimulationPhase,
  progress: number
): BiologicalMicroEvent {
  const key = `${process}:${phase}`;
  const events = CANONICAL_MICRO_EVENTS[key];

  if (!events || events.length === 0) {
    // Generate fallback canonical micro-event
    const cleanPhase = phase.replace(/_/g, ' ');
    return {
      eventId: `${process}.${phase}.DEFAULT`,
      process,
      stage: phase,
      microIndex: 0,
      startProgress: 0.0,
      endProgress: 1.0,
      title: `${cleanPhase}`,
      affectedObjects: ['cell', 'chromosomes'],
      biologicalCause: `Biochemical regulation driving ${cleanPhase} progression.`,
      biologicalEffect: `Cell advances through canonical ${cleanPhase} state.`,
      previousState: `Preceding biological phase.`,
      currentState: `Active ${cleanPhase} execution.`,
      nextState: `Upcoming biological phase transition.`,
      commentary: `Active Phase: ${cleanPhase} (${(progress * 100).toFixed(0)}% progress).`,
      highlightTargets: { causeObjectId: 'cell', affectedObjectId: 'chromosomes', motionDescription: 'Phase advancement', highlightCategory: 'CHROMOSOME' }
    };
  }

  const clampedProgress = Math.min(0.9999, Math.max(0.0, progress));
  for (const event of events) {
    if (clampedProgress >= event.startProgress && clampedProgress < event.endProgress) {
      return event;
    }
  }

  return events[events.length - 1];
}

/**
 * Derives the single authoritative PresentationSimulationState from a raw CellStateSnapshot.
 * Every UI component (HUD, Scrubber, Delta Card, Inspector, 3D highlights) MUST consume this.
 */
export function getPresentationSimulationState(snapshot: CellStateSnapshot): PresentationSimulationState {
  const { process, phase, phaseProgress, biologicalTimeSeconds, tick, anatomicalContext } = snapshot;

  const currentEvent = getActiveMicroEvent(process, phase, phaseProgress);

  // Compute adjacent micro-events
  const key = `${process}:${phase}`;
  const allEventsForPhase = CANONICAL_MICRO_EVENTS[key] || [currentEvent];
  const currentIndex = allEventsForPhase.findIndex(e => e.eventId === currentEvent.eventId);

  const previousEvent = currentIndex > 0 ? allEventsForPhase[currentIndex - 1] : undefined;
  const nextEvent = currentIndex < allEventsForPhase.length - 1 ? allEventsForPhase[currentIndex + 1] : undefined;

  // Canonical Before -> Now -> Next Delta derived directly from current micro-event
  const biologicalDelta = {
    before: currentEvent.previousState,
    now: currentEvent.currentState,
    next: currentEvent.nextState,
    keyChange: currentEvent.title,
    molecularTrigger: currentEvent.biologicalCause
  };

  const zoomLevel: ZoomLevelSemantic = anatomicalContext?.level || 'L5_CELL_GERM';

  // DEV CONSISTENCY CHECK
  if (typeof globalThis !== 'undefined' && (globalThis as any).process?.env?.NODE_ENV !== 'production') {
    if (currentEvent.stage !== phase) {
      console.warn(`[STATE CONSISTENCY INVARIANT VIOLATION] Event stage (${currentEvent.stage}) !== Engine phase (${phase})`);
    }
  }

  return {
    process,
    stage: phase,
    phaseProgress,
    currentEvent,
    previousEvent,
    nextEvent,
    biologicalDelta,
    simulationTime: biologicalTimeSeconds,
    microTick: tick,
    zoomLevel
  };
}
