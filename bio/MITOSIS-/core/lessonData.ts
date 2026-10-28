/**
 * GUIDED LESSON SYSTEM DATA SPECIFICATION (PHASE 5)
 * 
 * Data-driven educational curriculum providing step-by-step interactive 3D journeys
 * with embedded checkpoints, micro-assessments, focus targets, and pedagogical insights.
 */

import type { BiologicalProcess, SimulationPhase } from './types.ts';

export interface CheckpointQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly explanation: string;
  /** If specified, learner can answer by clicking the matching entity in the 3D scene */
  readonly targetEntityId?: string;
}

export interface LessonStep {
  readonly id: string;
  readonly stepNumber: number;
  readonly title: string;
  readonly phase: SimulationPhase;
  readonly targetEntityId?: string;
  readonly cameraPosition?: [number, number, number];
  readonly focusPosition?: [number, number, number];
  readonly explanation: {
    readonly basic: string;
    readonly advanced: string;
    readonly whyItMatters: string;
  };
  readonly interactionPrompt?: string;
  readonly question?: CheckpointQuestion;
}

export interface GuidedLesson {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly process: BiologicalProcess;
  readonly estimatedMinutes: number;
  readonly totalSteps: number;
  readonly objectives: readonly string[];
  readonly steps: readonly LessonStep[];
}

export interface LessonProgress {
  readonly lessonId: string;
  readonly currentStepIndex: number;
  readonly completedStepIds: string[];
  readonly checkpointResults: Record<string, boolean>;
  readonly isCompleted: boolean;
  readonly lastAccessedTimestamp: number;
}

// ==========================================
// 1. CANONICAL MITOSIS GUIDED LESSON (14 STEPS)
// ==========================================
export const MITOSIS_LESSON: GuidedLesson = {
  id: 'lesson-mitosis-core',
  title: 'Mitosis: The Engine of Somatic Division',
  subtitle: 'From Genomic Duplication to Faithful Diploid Segregation',
  process: 'MITOSIS',
  estimatedMinutes: 12,
  totalSteps: 14,
  objectives: [
    'Understand how diploid cells (2n = 46) replicate and partition their genome with zero loss',
    'Witness spindle search-and-capture and bi-orientation mechanics at the kinetochore',
    'Master the Spindle Assembly Checkpoint (SAC) surveillance mechanism',
    'Distinguish Anaphase A (chromosome-to-pole) from Anaphase B (pole-to-pole separation)',
    'Observe actomyosin contractile ring cleavage and daughter cell reconstitution'
  ],
  steps: [
    {
      id: 'mit-1-intro',
      stepNumber: 1,
      title: 'What is Mitosis?',
      phase: 'INTERPHASE_G2',
      explanation: {
        basic: 'Mitosis is the process of somatic cell division that yields two genetically identical daughter cells.',
        advanced: 'Each human somatic cell contains 23 pairs of homologous chromosomes (2n = 46). Prior to division, every chromosome is duplicated into two identical sister chromatids held by cohesin.',
        whyItMatters: 'Essential for embryonic development, tissue growth, and organ repair. Failures lead to somatic aneuploidy and cancer.'
      },
      interactionPrompt: 'Rotate the camera to observe the intact nucleus and duplicate centrosome pair in Interphase G2.'
    },
    {
      id: 'mit-2-g2',
      stepNumber: 2,
      title: 'Late G2: Genomic Readiness',
      phase: 'INTERPHASE_G2',
      targetEntityId: 'nucleus',
      explanation: {
        basic: 'The cell has fully duplicated its DNA (4C) and is verifying that replication is complete before entering division.',
        advanced: 'The G2/M DNA damage checkpoint arrests the cycle via ATM/ATR and CHK1/2 kinases if DNA breaks remain unsealed.',
        whyItMatters: 'Entering mitosis with damaged or partially replicated DNA causes catastrophic chromosome breakage.'
      }
    },
    {
      id: 'mit-3-prophase-condensation',
      stepNumber: 3,
      title: 'Prophase: Chromosome Condensation',
      phase: 'PROPHASE',
      targetEntityId: 'chromosome',
      explanation: {
        basic: 'Chromatin fibers pack tightly into visible cylinders. Centrosomes begin migrating to opposite poles.',
        advanced: 'Condensin I and II complexes compact DNA into axial loops. Aurora A kinase phosphorylates centrosomal motors to initiate poleward separation.',
        whyItMatters: 'Without extreme compaction, 2 meters of nuclear DNA would inevitably tangle and shear during segregation.'
      }
    },
    {
      id: 'mit-4-prophase-centrosomes',
      stepNumber: 4,
      title: 'Prophase: Bipolar Spindle Axis',
      phase: 'PROPHASE',
      targetEntityId: 'centrosome',
      explanation: {
        basic: 'Two centrosomes form the opposing poles of the future division apparatus.',
        advanced: 'Kinesin-5 (Eg5) tetramers cross-link antiparallel microtubules and push centrosomes ~180 degrees apart.',
        whyItMatters: 'Monopolar spindles fail to segregate chromosomes, causing complete division arrest.'
      },
      question: {
        id: 'q-mit-centrosomes',
        prompt: 'What molecular motor generates the outward pushing force separating the two centrosomes in Prophase?',
        options: ['Cytoplasmic Dynein', 'Kinesin-5 (Eg5)', 'Myosin II', 'Kinesin-14'],
        correctIndex: 1,
        explanation: 'Kinesin-5 forms antiparallel tetramers that slide opposing interpolar microtubules apart toward the poles.'
      }
    },
    {
      id: 'mit-5-prometaphase-nebd',
      stepNumber: 5,
      title: 'Prometaphase: Nuclear Envelope Breakdown (NEBD)',
      phase: 'PROMETAPHASE',
      targetEntityId: 'nucleus',
      explanation: {
        basic: 'The nuclear envelope disintegrates, allowing spindle microtubules to invade the nuclear space.',
        advanced: 'CDK1-Cyclin B phosphorylates nuclear lamins A, B, and C, causing depolymerization of the structural lamina.',
        whyItMatters: 'Enables direct physical contact between cytoplasmic spindle microtubules and chromosomal kinetochores.'
      }
    },
    {
      id: 'mit-6-search-and-capture',
      stepNumber: 6,
      title: 'Prometaphase: Spindle Search-and-Capture',
      phase: 'PROMETAPHASE',
      targetEntityId: 'spindle',
      explanation: {
        basic: 'Dynamic microtubules grow and shrink rapidly until their plus-ends dock onto a kinetochore.',
        advanced: 'Kinetochore protein complexes (Ndc80 network) capture growing microtubule plus-ends, establishing K-fibers.',
        whyItMatters: 'Dynamic instability (GTP tubulin cap hydrolysis) allows microtubules to explore 3D cellular space efficiently.'
      }
    },
    {
      id: 'mit-7-sac-checkpoint',
      stepNumber: 7,
      title: 'Prometaphase: Spindle Assembly Checkpoint (SAC)',
      phase: 'PROMETAPHASE',
      targetEntityId: 'meioticKinetochore',
      explanation: {
        basic: 'Unattached kinetochores broadcast an active "STOP" signal that prevents the cell from dividing.',
        advanced: 'Mad2, BubR1, and Bub3 form the Mitotic Checkpoint Complex (MCC), which binds and inhibits Cdc20, blocking APC/C ubiquitin ligase activity.',
        whyItMatters: 'A single unattached kinetochore produces enough MCC to halt the entire cell, preventing premature anaphase.'
      },
      question: {
        id: 'q-mit-sac',
        prompt: 'What happens if a cell enters Anaphase while one kinetochore remains unattached to the spindle?',
        options: [
          'The cell divides normally and repairs the error later',
          'The unattached chromosome missegregates, causing aneuploidy',
          'DNA replication restarts automatically',
          'Microtubules instantly dissolve'
        ],
        correctIndex: 1,
        explanation: 'Without attachment, the lagging chromosome is randomly lost or distributed to the wrong daughter cell, producing aneuploidy.'
      }
    },
    {
      id: 'mit-8-metaphase-plate',
      stepNumber: 8,
      title: 'Metaphase: The Equatorial Congression',
      phase: 'METAPHASE',
      targetEntityId: 'chromosome',
      explanation: {
        basic: 'All 46 chromosomes align in a flat plane at the spindle equator under balanced tension.',
        advanced: 'Amphotelic bi-orientation: one sister kinetochore connects to the left pole, the other to the right pole. Opposing pulling forces create mechanical stretch across centromeres.',
        whyItMatters: 'Mechanical tension physically separates Aurora B kinase from its substrates on Ndc80, stabilizing attachments and silencing the SAC.'
      }
    },
    {
      id: 'mit-9-anaphase-onset',
      stepNumber: 9,
      title: 'Anaphase Onset: Cohesin Cleavage',
      phase: 'ANAPHASE_A',
      targetEntityId: 'centromere',
      explanation: {
        basic: 'The molecular glue holding sister chromatids dissolves synchronously across all 46 chromosomes.',
        advanced: 'Silencing of the SAC allows APC/C-Cdc20 to ubiquitinate securin. Liberated separase protease cleaves the Scc1/Rad21 subunit of cohesin.',
        whyItMatters: 'Sister chromatids instantly become independent daughter chromosomes pulled toward opposite poles.'
      },
      question: {
        id: 'q-mit-separase',
        prompt: 'Which enzyme physically cleaves the cohesin rings holding sister chromatids together?',
        options: ['DNA Polymerase', 'Separase', 'Topoisomerase II', 'Condensin'],
        correctIndex: 1,
        explanation: 'Separase is the specific endopeptidase that cleaves the kleisin subunit of cohesin upon degradation of securin.'
      }
    },
    {
      id: 'mit-10-anaphase-ab',
      stepNumber: 10,
      title: 'Anaphase A vs. Anaphase B',
      phase: 'ANAPHASE_B',
      targetEntityId: 'spindle',
      explanation: {
        basic: 'Two distinct mechanical forces drive chromosome segregation.',
        advanced: 'Anaphase A: Kinetochore microtubules depolymerize at plus and minus ends, pulling chromosomes to poles. Anaphase B: Interpolar microtubules slide apart and astral microtubules pull poles toward the cortex via cortical dynein.',
        whyItMatters: 'Ensures maximum physical distance between separated genomes before cytokinesis initiates.'
      }
    },
    {
      id: 'mit-11-telophase',
      stepNumber: 11,
      title: 'Telophase: Nuclear Reconstitution',
      phase: 'TELOPHASE',
      targetEntityId: 'nucleus',
      explanation: {
        basic: 'Two new nuclear envelopes assemble around the separated chromosome clusters, and chromatin begins to decondense.',
        advanced: 'Inactivation of CDK1 allows PP1 and PP2A phosphatases to dephosphorylate lamins and nucleoporins, driving nuclear envelope reassembly.',
        whyItMatters: 'Re-establishes the nuclear compartment to protect DNA and restore transcriptional competence.'
      }
    },
    {
      id: 'mit-12-cytokinesis',
      stepNumber: 12,
      title: 'Cytokinesis: Actomyosin Cleavage Furrow',
      phase: 'CYTOKINESIS',
      targetEntityId: 'contractileRing',
      explanation: {
        basic: 'An equatorial contractile ring pinches the cell into two separate daughter cells.',
        advanced: 'Centralspindlin recruits RhoA GTPase to the equatorial cortex, stimulating F-actin filament assembly and Myosin II motor contraction.',
        whyItMatters: 'Physically partitions cytoplasm, organelles, and membranes between the two new cells.'
      }
    },
    {
      id: 'mit-13-daughter-cells',
      stepNumber: 13,
      title: 'Two Identical Diploid Daughters',
      phase: 'CYTOKINESIS',
      targetEntityId: 'cell',
      explanation: {
        basic: 'Division is complete. Each daughter cell contains exactly 46 chromosomes (2n) with 2C DNA content.',
        advanced: 'ESCRT-III complex executes final membrane abscission at the midbody. Cells enter Interphase G1 ready for normal metabolic function.',
        whyItMatters: 'Maintains genome stability and genetic identity across trillions of cell divisions in the human body.'
      }
    },
    {
      id: 'mit-14-final-assessment',
      stepNumber: 14,
      title: 'Mitosis Mastery Assessment',
      phase: 'CYTOKINESIS',
      explanation: {
        basic: 'Review the complete chromosome metric trajectory of mitosis: 2n/46 chrs/92 chrts/4C DNA at Metaphase $\\to$ 2n/46 chrs/46 chrts/2C DNA per daughter cell.',
        advanced: 'Mitosis is an equational division where sister chromatids separate, preserving ploidy (2n = 46) and genomic identity.',
        whyItMatters: 'Contrasts fundamentally with Meiosis, which executes reductional division to produce haploid gametes.'
      },
      question: {
        id: 'q-mit-mastery',
        prompt: 'In a human somatic cell undergoing Mitosis, what are the exact metrics at Metaphase vs. in each Daughter Cell?',
        options: [
          'Metaphase: 46 chrs, 46 chrts (2C) → Daughters: 23 chrs, 23 chrts (1C)',
          'Metaphase: 46 chrs, 92 chrts (4C) → Daughters: 46 chrs, 46 chrts (2C)',
          'Metaphase: 23 chrs, 46 chrts (2C) → Daughters: 23 chrs, 23 chrts (1C)',
          'Metaphase: 92 chrs, 92 chrts (4C) → Daughters: 46 chrs, 46 chrts (2C)'
        ],
        correctIndex: 1,
        explanation: 'At Metaphase, 46 replicated chromosomes contain 92 chromatids (4C DNA). Following Anaphase cleavage, each daughter inherits 46 single-chromatid chromosomes (2C DNA).'
      }
    }
  ]
};

// ==========================================
// 2. CANONICAL MEIOSIS GUIDED LESSON (15 STEPS)
// ==========================================
export const MEIOSIS_LESSON: GuidedLesson = {
  id: 'lesson-meiosis-core',
  title: 'Meiosis: Genetic Diversity & Reductional Division',
  subtitle: 'Homolog Pairing, Recombination, and Two-Step Cohesin Cleavage',
  process: 'MEIOSIS',
  estimatedMinutes: 15,
  totalSteps: 15,
  objectives: [
    'Discover why sexual reproduction requires halving chromosome numbers from 2n to n',
    'Follow homologous chromosome recognition, synapsis, and double-strand break repair',
    'Trace crossing-over and reciprocal genetic exchange at physical chiasmata',
    'Master the two-step cohesin cleavage rule (Arm REC8 in MI vs Centromeric REC8 in MII)',
    'Answer the foundational question: What separates in Meiosis I vs Meiosis II?'
  ],
  steps: [
    {
      id: 'mei-1-purpose',
      stepNumber: 1,
      title: 'Why Does Meiosis Exist?',
      phase: 'PREMEIOTIC_G1',
      explanation: {
        basic: 'Meiosis halves the chromosome count from diploid (2n = 46) to haploid (n = 23) to produce reproductive gametes.',
        advanced: 'Without meiosis, fertilization would double chromosome numbers every generation (46 $\\to$ 92 $\\to$ 184). Meiosis also generates limitless genetic diversity.',
        whyItMatters: 'Preserves species chromosome complement and drives evolutionary adaptation through genetic variation.'
      }
    },
    {
      id: 'mei-2-premeiotic-s',
      stepNumber: 2,
      title: 'Premeiotic S Phase: Cohesin Loading',
      phase: 'PREMEIOTIC_S',
      targetEntityId: 'nucleus',
      explanation: {
        basic: 'The germ cell duplicates its DNA, loading meiosis-specific cohesin complexes along chromosome arms.',
        advanced: 'Meiotic cohesin incorporates the kleisin subunit REC8 and SMC1beta. Once loaded in S-phase, cohesin must remain functional for days (males) or decades (females).',
        whyItMatters: 'REC8 is indispensable for homolog pairing, synaptonemal complex assembly, and chiasma maintenance.'
      }
    },
    {
      id: 'mei-3-leptotene',
      stepNumber: 3,
      title: 'Prophase I: Leptotene & Programmed DSBs',
      phase: 'LEPTOTENE',
      targetEntityId: 'chromosome',
      explanation: {
        basic: 'Chromosomes condense as fine threads. The cell intentionally breaks its own DNA to initiate recombination.',
        advanced: 'The topoisomerase-like enzyme SPO11 generates ~250–300 programmed double-strand breaks (DSBs) across the genome.',
        whyItMatters: 'Without programmed DNA breaks, homologous chromosomes cannot recognize or pair with each other.'
      }
    },
    {
      id: 'mei-4-zygotene',
      stepNumber: 4,
      title: 'Prophase I: Zygotene & Synapsis',
      phase: 'ZYGOTENE',
      targetEntityId: 'synaptonemalComplex',
      explanation: {
        basic: 'Homologous chromosomes identify each other and begin zipping together side-by-side.',
        advanced: 'Telomeres cluster on the inner nuclear envelope (meiotic bouquet). Transverse filaments (SYCP1) assemble between lateral elements (SYCP2/3) to form the Synaptonemal Complex.',
        whyItMatters: 'Aligns matching maternal and paternal DNA sequences to within 100 nanometers of precision.'
      }
    },
    {
      id: 'mei-5-pachytene',
      stepNumber: 5,
      title: 'Prophase I: Pachytene & Complete Synapsis',
      phase: 'PACHYTENE',
      targetEntityId: 'synaptonemalComplex',
      explanation: {
        basic: 'All 23 pairs of homologous chromosomes are fully zipped together into 23 bivalents (tetrads).',
        advanced: 'Recombination nodules containing MLH1 and MLH3 resolve double-strand breaks into reciprocal crossovers (crossing-over).',
        whyItMatters: 'A minimum of one obligate crossover per chromosome arm is mandatory to prevent meiotic non-disjunction.'
      },
      question: {
        id: 'q-mei-pachytene',
        prompt: 'In a human spermatocyte or oocyte at Pachytene, how many bivalents are present in the nucleus?',
        options: ['46 Bivalents', '92 Bivalents', '23 Bivalents', '4 Bivalents'],
        correctIndex: 2,
        explanation: 'There are 23 pairs of homologous chromosomes, forming exactly 23 bivalents (tetrads).'
      }
    },
    {
      id: 'mei-6-crossover',
      stepNumber: 6,
      title: 'Crossing-Over: Swapping Genetic Segments',
      phase: 'PACHYTENE',
      targetEntityId: 'chiasma',
      explanation: {
        basic: 'Non-sister chromatids break and exchange reciprocal segments of maternal and paternal DNA.',
        advanced: 'Double Holliday junctions are cleaved by structure-selective resolvases, producing reciprocal crossovers that swap entire blocks of alleles.',
        whyItMatters: 'Generates recombinant chromatids with novel genetic combinations never before seen in either parent.'
      }
    },
    {
      id: 'mei-7-diplotene',
      stepNumber: 7,
      title: 'Prophase I: Diplotene & SC Disassembly',
      phase: 'DIPLOTENE',
      targetEntityId: 'chiasma',
      explanation: {
        basic: 'The Synaptonemal Complex disassembles, and homologous chromosomes peel apart—except at crossover points.',
        advanced: 'Arm cohesin distal to crossovers physically traps the crossed chromatids, creating cytologically visible X-shaped chiasmata.',
        whyItMatters: 'Chiasmata provide the mechanical resistance necessary to generate tension on the Meiosis I spindle.'
      }
    },
    {
      id: 'mei-8-diakinesis',
      stepNumber: 8,
      title: 'Prophase I: Diakinesis',
      phase: 'DIAKINESIS',
      targetEntityId: 'bivalent',
      explanation: {
        basic: 'Chromosomes reach maximum condensation; nuclear envelope dissolves as the meiotic spindle forms.',
        advanced: 'Chiasmata terminalize toward chromosome ends. Kinetochores mature to prepare for monopolar co-orientation.',
        whyItMatters: 'Concludes the complex five-stage Prophase I and transitions directly into Meiosis I spindle alignment.'
      }
    },
    {
      id: 'mei-9-metaphase-i',
      stepNumber: 9,
      title: 'Metaphase I: Homolog Bivalent Alignment',
      phase: 'METAPHASE_I',
      targetEntityId: 'bivalent',
      explanation: {
        basic: '23 bivalents align at the spindle equator. Sister kinetochores co-orient toward the SAME pole.',
        advanced: 'Syntelic/monopolar orientation: both sister kinetochores of maternal chromosome face Pole A; paternal face Pole B. Spindle tension pulls homologs toward opposite poles.',
        whyItMatters: 'Ensures that whole duplicated homologous chromosomes segregate rather than individual chromatids.'
      },
      question: {
        id: 'q-mei-coorientation',
        prompt: 'How are sister kinetochores oriented on the spindle in Metaphase I?',
        options: [
          'Bi-oriented toward opposite poles (like mitosis)',
          'Co-oriented toward the SAME spindle pole',
          'Unattached to any microtubules',
          'Randomly shifting between poles'
        ],
        correctIndex: 1,
        explanation: 'In Metaphase I, sister kinetochores co-orient toward the same pole (syntelic attachment), allowing whole homologs to separate.'
      }
    },
    {
      id: 'mei-10-anaphase-i',
      stepNumber: 10,
      title: 'Anaphase I: Reductional Segregation',
      phase: 'ANAPHASE_I',
      targetEntityId: 'bivalent',
      explanation: {
        basic: 'CRITICAL CHECKPOINT: Homologous chromosomes separate to opposite poles; sister chromatids STAY TOGETHER!',
        advanced: 'Two-step cohesin cleavage rule: Separase cleaves arm REC8, resolving chiasmata. Shugoshin (Sgo1-PP2A) protects centromeric REC8 from cleavage.',
        whyItMatters: 'Executes REDUCTIONAL DIVISION. Halves chromosome number from 2n (46) to n (23).'
      },
      question: {
        id: 'q-mei-what-separates-1',
        prompt: 'WHAT SEPARATES DURING ANAPHASE I?',
        options: [
          'Sister chromatids',
          'Homologous chromosomes (Homologs)',
          'Centrosomes only',
          'Nuclear envelopes'
        ],
        correctIndex: 1,
        explanation: 'HOMOLOGOUS CHROMOSOMES separate in Anaphase I! Sister chromatids remain glued together at their centromeres by protected Sgo1-REC8.'
      }
    },
    {
      id: 'mei-11-interkinesis',
      stepNumber: 11,
      title: 'Interkinesis: Strict Replication Lock',
      phase: 'INTERKINESIS',
      targetEntityId: 'cell',
      explanation: {
        basic: 'A brief pause between Meiosis I and II. ABSOLUTELY ZERO DNA REPLICATION OCCURS.',
        advanced: 'Pre-replication complexes cannot assemble because Cdt1 and Cdc6 are inhibited. Metrics remain: n = 23 chromosomes, 46 chromatids, 2C DNA content.',
        whyItMatters: 'If DNA replicated here, chromosome numbers would not be reduced, defeating the fundamental purpose of meiosis.'
      }
    },
    {
      id: 'mei-12-metaphase-ii',
      stepNumber: 12,
      title: 'Metaphase II: Equational Bi-Orientation',
      phase: 'METAPHASE_II',
      targetEntityId: 'chromosome',
      explanation: {
        basic: 'In each haploid daughter, 23 chromosomes align. Sister kinetochores now bi-orient toward OPPOSITE poles.',
        advanced: 'Shugoshin (Sgo1) has been degraded, leaving centromeric REC8 vulnerable to separase once tension is verified.',
        whyItMatters: 'Sets the stage for equational separation of sister chromatids, exactly like a somatic mitosis.'
      }
    },
    {
      id: 'mei-13-anaphase-ii',
      stepNumber: 13,
      title: 'Anaphase II: Equational Division',
      phase: 'ANAPHASE_II',
      targetEntityId: 'chromatid',
      explanation: {
        basic: 'WHAT SEPARATES IN ANAPHASE II? Sister chromatids finally separate to opposite poles!',
        advanced: 'Separase cleaves the remaining centromeric REC8 cohesin. Recombinant and non-recombinant chromatids are pulled apart as 23 single chromosomes (1C DNA).',
        whyItMatters: 'Resolves sister chromatids so each resulting gamete inherits exactly one single copy of each chromosome.'
      },
      question: {
        id: 'q-mei-what-separates-2',
        prompt: 'WHAT SEPARATES DURING ANAPHASE II?',
        options: [
          'Homologous chromosomes',
          'Sister chromatids',
          'Bivalents',
          'Synaptonemal complexes'
        ],
        correctIndex: 1,
        explanation: 'SISTER CHROMATIDS separate in Anaphase II! Homologs were already separated in Anaphase I.'
      }
    },
    {
      id: 'mei-14-four-products',
      stepNumber: 14,
      title: 'Four Genetically Unique Haploid Products',
      phase: 'FOUR_HAPLOID_PRODUCTS',
      targetEntityId: 'haploidGamete',
      explanation: {
        basic: 'Meiosis yields four haploid gametes. Each contains 23 single chromosomes with 1C DNA content.',
        advanced: 'Due to crossing-over in Prophase I and independent assortment at Metaphase I, all four gametes are genetically distinct.',
        whyItMatters: 'Independent assortment yields 2^23 = 8.4 million possible chromosome combinations; crossing-over makes the diversity virtually infinite.'
      }
    },
    {
      id: 'mei-15-mitosis-vs-meiosis',
      stepNumber: 15,
      title: 'Mitosis vs. Meiosis Synthesis',
      phase: 'FOUR_HAPLOID_PRODUCTS',
      explanation: {
        basic: 'Mitosis: 1 division, 2 diploid identical cells (2n). Meiosis: 2 divisions, 4 haploid unique cells (n).',
        advanced: 'Mitosis keeps sister chromatids together until single equational anaphase. Meiosis pairs homologs, exchanges segments, and separates homologs in MI before sisters in MII.',
        whyItMatters: 'The cornerstone of genetic inheritance and reproductive medicine.'
      },
      question: {
        id: 'q-mei-synthesis',
        prompt: 'Which pairing correctly contrasts Mitosis with Meiosis?',
        options: [
          'Mitosis: 2 haploid cells; Meiosis: 4 diploid cells',
          'Mitosis: Equational division only; Meiosis: Reductional (MI) then Equational (MII)',
          'Mitosis: Chiasmata form; Meiosis: No chiasmata form',
          'Mitosis: Two DNA replications; Meiosis: Zero DNA replications'
        ],
        correctIndex: 1,
        explanation: 'Mitosis is purely equational (sisters separate). Meiosis is two divisions: reductional in Meiosis I (homologs separate) and equational in Meiosis II (sisters separate).'
      }
    }
  ]
};

export const ALL_GUIDED_LESSONS: Record<string, GuidedLesson> = {
  [MITOSIS_LESSON.id]: MITOSIS_LESSON,
  [MEIOSIS_LESSON.id]: MEIOSIS_LESSON
};
