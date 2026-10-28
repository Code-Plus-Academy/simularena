/**
 * CANONICAL BIOLOGICAL DELTA REPOSITORY (PHASE 7 COMPREHENSION UX)
 * 
 * Provides structured Before -> Now -> Next and Key Change transitions
 * for all phases of Mitosis, Meiosis, Oogenesis, and Spermatogenesis.
 * Directly drives the "What Changed?" HUD card and live commentary ticker.
 */

import type { SimulationPhase, BiologicalProcess } from './types.ts';

export interface PhaseDeltaInfo {
  readonly phase: SimulationPhase;
  readonly title: string;
  readonly before: string;
  readonly now: string;
  readonly next: string;
  readonly keyChange: string;
}

export const MITOSIS_DELTAS: Record<string, PhaseDeltaInfo> = {
  INTERPHASE_G2: {
    phase: 'INTERPHASE_G2',
    title: 'Interphase G2',
    before: 'S-phase replication completed: diploid genome duplicated from 2C to 4C (2n = 46).',
    now: 'Cellular growth and centrosome duplication; G2/M DNA damage checkpoint verification.',
    next: 'Prophase: Chromatin condensation and separation of centrosome asters.',
    keyChange: 'Centrosomes complete duplication; CDK1-Cyclin B (MPF) accumulation begins.'
  },
  PROPHASE: {
    phase: 'PROPHASE',
    title: 'Prophase',
    before: 'Diffuse euchromatin inside intact nuclear envelope.',
    now: 'Condensin complexes package 46 chromosome pairs; centrosomes push apart to form poles.',
    next: 'Prometaphase: Nuclear envelope disassembly and spindle search-and-capture.',
    keyChange: 'Visible chromatin compaction; kinesin-5 motors push centrosomes to opposite poles.'
  },
  PROMETAPHASE: {
    phase: 'PROMETAPHASE',
    title: 'Prometaphase',
    before: 'Separated centrosome poles outside an intact nuclear lamina.',
    now: 'Nuclear envelope breaks down; dynamic microtubules search and capture kinetochores.',
    next: 'Metaphase: Chromosome congression to equatorial plate under bilateral tension.',
    keyChange: 'Nuclear lamina dissolved; kinetochores activate Mad2 Spindle Assembly Checkpoint.'
  },
  METAPHASE: {
    phase: 'METAPHASE',
    title: 'Metaphase',
    before: 'Dynamic chromosome congression toward the spindle equator.',
    now: 'All 46 chromosomes aligned along equatorial metaphase plate under bipolar tension.',
    next: 'Anaphase A: Securin destruction, separase activation, and cohesin cleavage.',
    keyChange: 'Mad2 stripped from all 92 kinetochores; Spindle Assembly Checkpoint satisfied.'
  },
  ANAPHASE_A: {
    phase: 'ANAPHASE_A',
    title: 'Anaphase A',
    before: 'Equatorially aligned chromosomes locked by intact cohesin rings.',
    now: 'Separase synchronously cleaves cohesin; 92 chromatids separate into daughter chromosomes.',
    next: 'Anaphase B: Interpolar microtubule sliding and spindle pole clearance.',
    keyChange: 'Synchronous cohesin cleavage; kinetochore microtubules depolymerize poleward.'
  },
  ANAPHASE_B: {
    phase: 'ANAPHASE_B',
    title: 'Anaphase B',
    before: 'Daughter chromosomes moving poleward along shortening kinetochore fibers.',
    now: 'Interpolar microtubules slide apart via kinesin-5 motors, doubling pole-to-pole clearance.',
    next: 'Telophase: Nuclear envelope reassembly and decondensation of daughter genomes.',
    keyChange: 'Spindle pole separation doubles distance between segregated chromosome sets.'
  },
  TELOPHASE: {
    phase: 'TELOPHASE',
    title: 'Telophase',
    before: 'Segregated chromosome clusters separated by elongated central spindle midzone.',
    now: 'Nuclear envelopes reassemble around decondensing genomes; nucleoli reform.',
    next: 'Cytokinesis: Actomyosin contractile ring constriction and cleavage furrow ingression.',
    keyChange: 'Nuclear lamins dephosphorylate; two distinct daughter nuclei reform.'
  },
  CYTOKINESIS: {
    phase: 'CYTOKINESIS',
    title: 'Cytokinesis',
    before: 'Two complete daughter nuclei within single elongated cytoplasm.',
    now: 'RhoA-driven actin-myosin II contractile ring pinches cortex into cleavage furrow.',
    next: 'Daughter G1: Midbody abscission yielding two independent diploid daughter cells.',
    keyChange: 'Cortical furrow ingresses to form narrow intercellular bridge (midbody).'
  },
  DAUGHTER_G1: {
    phase: 'DAUGHTER_G1',
    title: 'Daughter G1',
    before: 'Narrow intercellular bridge connecting the two daughter lobes.',
    now: 'Midbody abscission complete; two independent diploid cells (2n = 46, 2C) enter interphase G1.',
    next: 'Cellular growth and subsequent cell cycle checkpoint evaluations.',
    keyChange: 'ESCRT-III abscission resolves division; two genetically identical cells formed.'
  }
};

export const MEIOSIS_DELTAS: Record<string, PhaseDeltaInfo> = {
  PREMEIOTIC_G1: {
    phase: 'PREMEIOTIC_G1',
    title: 'Premeiotic G1',
    before: 'Germline stem cell state prior to meiotic entry commitment.',
    now: 'Diploid germ cell preparing for terminal meiotic replication (2n = 46, 2C).',
    next: 'Premeiotic S-Phase: Extended replication of genomic DNA.',
    keyChange: 'Expression of meiosis-specific cohesin (REC8) begins.'
  },
  PREMEIOTIC_S: {
    phase: 'PREMEIOTIC_S',
    title: 'Premeiotic S-Phase',
    before: 'Unreplicated diploid genome (2C).',
    now: 'Genome replicates under meiotic cohesin loading to reach 4C DNA content.',
    next: 'Leptotene: Chromatin axes condense and Spo11 initiates double-strand breaks.',
    keyChange: 'DNA replicated; sister chromatids paired by REC8-containing cohesin.'
  },
  LEPTOTENE: {
    phase: 'LEPTOTENE',
    title: 'Leptotene',
    before: 'Replicated premeiotic chromatin in diffuse state.',
    now: 'Chromatin condenses along axial protein cores; Spo11 initiates programmed DSBs.',
    next: 'Zygotene: Homolog alignment and synaptonemal complex zippering.',
    keyChange: 'Programmed DNA double-strand breaks (DSBs) generated by Spo11 topoisomerase.'
  },
  ZYGOTENE: {
    phase: 'ZYGOTENE',
    title: 'Zygotene',
    before: 'Condensed chromosome axes with uncoupled homologs.',
    now: 'Homologous chromosomes pair and synaptonemal complex zippers them together.',
    next: 'Pachytene: Complete synapsis and reciprocal crossover recombination.',
    keyChange: 'Transverse filaments assemble between lateral elements into synaptonemal complex.'
  },
  PACHYTENE: {
    phase: 'PACHYTENE',
    title: 'Pachytene',
    before: 'Progressive zippering of homolog pairs.',
    now: 'All 23 bivalents fully synapsed; non-sister chromatids resolve reciprocal crossovers.',
    next: 'Diplotene: Synaptonemal complex disassembly revealing chiasmata.',
    keyChange: 'Recombination intermediates resolve into stable genetic crossover exchanges.'
  },
  DIPLOTENE: {
    phase: 'DIPLOTENE',
    title: 'Diplotene',
    before: 'Continuous synaptonemal complex holding homolog pairs intimate.',
    now: 'Synaptonemal complex dissolves; homologs repel but remain linked at physical chiasmata.',
    next: 'Diakinesis: Maximum chromosome condensation and nucleolar disappearance.',
    keyChange: 'Chiasmata become visible as physical manifestation of crossovers.'
  },
  DIAKINESIS: {
    phase: 'DIAKINESIS',
    title: 'Diakinesis',
    before: 'Homologs linked loosely at chiasmata with dissolving SC.',
    now: 'Chromosomes reach peak compaction; nuclear envelope dissolves; spindle forms.',
    next: 'Metaphase I: 23 bivalents align at equatorial plate with co-oriented kinetochores.',
    keyChange: 'Chiasmata terminalize; nuclear envelope breaks down.'
  },
  METAPHASE_I: {
    phase: 'METAPHASE_I',
    title: 'Metaphase I',
    before: 'Bivalents moving toward spindle equator.',
    now: '23 bivalents align at metaphase plate; sister kinetochores co-orient to same pole.',
    next: 'Anaphase I: Homolog disjunction; arm REC8 cohesin cleaved while centromere protected.',
    keyChange: 'Monopolar co-orientation established; tension verified across chiasmata.'
  },
  ANAPHASE_I: {
    phase: 'ANAPHASE_I',
    title: 'Anaphase I',
    before: '23 bivalents aligned at plate under spindle tension.',
    now: 'Homologous chromosomes separate to opposite poles; sister chromatids stay joined.',
    next: 'Telophase I & Cytokinesis I: Reductional division forming two haploid dyads.',
    keyChange: 'Arm REC8 cleaved; centromeric cohesin protected by Shugoshin (Sgo1-PP2A).'
  },
  TELOPHASE_I_CYTOKINESIS_I: {
    phase: 'TELOPHASE_I_CYTOKINESIS_I',
    title: 'Telophase I / Cytokinesis I',
    before: 'Homologs separated to opposite spindle poles.',
    now: 'Cleavage divides cell into two haploid daughter cells (n = 23, 2C).',
    next: 'Interkinesis: Brief interphase-like pause with strict DNA replication lock.',
    keyChange: 'Reductional division complete: ploidy halved from diploid (2n) to haploid (n).'
  },
  INTERKINESIS: {
    phase: 'INTERKINESIS',
    title: 'Interkinesis',
    before: 'Two newly formed haploid daughter cells with duplicated chromosomes.',
    now: 'Resting interval between divisions; strict DNA replication lock prevents S-phase.',
    next: 'Prophase II: Chromosomes re-condense and secondary spindles assemble.',
    keyChange: 'Zero DNA synthesis; chromosomes remain in 2C duplicated chromatid state.'
  },
  PROPHASE_II: {
    phase: 'PROPHASE_II',
    title: 'Prophase II',
    before: 'Partially decondensed chromosomes in haploid nuclei.',
    now: 'Chromosomes re-condense; new spindle apparatus forms orthogonal to division I.',
    next: 'Metaphase II: Chromosomes align with sister kinetochores facing opposite poles.',
    keyChange: 'Nuclear envelopes break down; bipolar spindle captures individual dyads.'
  },
  METAPHASE_II: {
    phase: 'METAPHASE_II',
    title: 'Metaphase II',
    before: 'Haploid chromosomes congressing to secondary spindle equator.',
    now: '23 chromosomes align at plate; sister kinetochores face opposite spindle poles.',
    next: 'Anaphase II: Centromeric cohesin cleaved; sister chromatids separate.',
    keyChange: 'Bipolar amphitelic kinetochore orientation verified in haploid genome.'
  },
  ANAPHASE_II: {
    phase: 'ANAPHASE_II',
    title: 'Anaphase II',
    before: 'Sister chromatids joined at centromere under bipolar tension.',
    now: 'Remaining centromeric cohesin cleaved; 23 sister chromatids split into individual chromosomes.',
    next: 'Telophase II & Cytokinesis II: Cytoplasm division producing 4 haploid products.',
    keyChange: 'Equational segregation: sister chromatids separate to opposite poles.'
  },
  TELOPHASE_II_CYTOKINESIS_II: {
    phase: 'TELOPHASE_II_CYTOKINESIS_II',
    title: 'Telophase II / Cytokinesis II',
    before: 'Single chromatids clustered at opposite poles in two dividing cells.',
    now: 'Nuclear envelopes reform around 4 haploid clusters; cytokinesis partitions cytoplasm.',
    next: 'Four Haploid Products: Gamete differentiation and maturation.',
    keyChange: 'Cytoplasmic division yields 4 distinct haploid genomes.'
  },
  FOUR_HAPLOID_PRODUCTS: {
    phase: 'FOUR_HAPLOID_PRODUCTS',
    title: 'Four Haploid Gametes',
    before: 'Cytokinesis II completing partition of meiotic daughter cells.',
    now: 'Four unique haploid gamete products (n = 23, 1C) with recombined genomes.',
    next: 'Gamete maturation (spermiogenesis or fertilization potential).',
    keyChange: 'Total genetic reassortment complete: independent assortment + crossing over.'
  }
};

export const OOGENESIS_DELTAS: Record<string, PhaseDeltaInfo> = {
  OOGONIA_EXPANSION: {
    phase: 'OOGONIA_EXPANSION',
    title: 'Oogonia Proliferation',
    before: 'Primordial germ cells arriving at female genital ridge.',
    now: 'Mitotic proliferation of oogonia generating millions of germ cells in fetal ovary.',
    next: 'Dictyate Arrest: Entry into Meiosis I prophase and arrest in diplotene germinal vesicle.',
    keyChange: 'Peak lifetime germ cell endowment established; apoptosis subsequently reduces pool.'
  },
  DICTYATE_ARREST: {
    phase: 'DICTYATE_ARREST',
    title: 'Dictyate Arrest (Germinal Vesicle)',
    before: 'Fetal entry into Meiosis I prophase.',
    now: 'Oocytes arrest in prolonged diplotene (Germinal Vesicle) for 12 to 50 years until puberty.',
    next: 'Follicular Recruitment: Cohort of primordial follicles recruited during menstrual cycle.',
    keyChange: 'Centrosomes degrade; chromosome cohesion maintained long-term without replenishment.'
  },
  FOLLICULAR_RECRUITMENT: {
    phase: 'FOLLICULAR_RECRUITMENT',
    title: 'Follicular Recruitment & Growth',
    before: 'Quiescent primordial follicle in ovarian cortex.',
    now: 'FSH stimulates granulosa cell proliferation, zona pellucida formation, and oocyte growth.',
    next: 'LH Surge: Pre-ovulatory hormonal trigger breaking dictyate meiotic arrest.',
    keyChange: 'Enormous cytoplasmic volume expansion and maternal mRNA transcription.'
  },
  LH_SURGE_RESUMPTION: {
    phase: 'LH_SURGE_RESUMPTION',
    title: 'LH Surge Resumption',
    before: 'Graafian follicle with high intra-oocyte cAMP maintaining dictyate arrest.',
    now: 'LH surge closes gap junctions; cAMP falls; CDK1/Cyclin B activates to resume meiosis.',
    next: 'GVBD: Germinal vesicle envelope dissolves and chromosomes condense.',
    keyChange: 'PDE3A activation degrades cAMP; CDK1 activates to break dictyate arrest.'
  },
  GERMINAL_VESICLE_BREAKDOWN: {
    phase: 'GERMINAL_VESICLE_BREAKDOWN',
    title: 'Germinal Vesicle Breakdown (GVBD)',
    before: 'Intact germinal vesicle nucleus containing condensed bivalents.',
    now: 'Nuclear envelope dissolves; acentrosomal microtubule organizing centers nucleate spindle.',
    next: 'Metaphase I: Spindle assembles without centrosomes and migrates to cortex.',
    keyChange: 'Acentrosomal spindle self-assembles via Ran-GTP and Augmin complexes.'
  },
  METAPHASE_I_ACENTROSOMAL: {
    phase: 'METAPHASE_I_ACENTROSOMAL',
    title: 'Acentrosomal Metaphase I',
    before: 'Centrally positioned assembling spindle without centrioles.',
    now: 'Barrel-shaped spindle migrates to cortex via actin networks (Formin-2/Spire).',
    next: 'PB1 Extrusion: Highly asymmetric division ejects first polar body.',
    keyChange: 'Actin-dependent spindle positioning ensures cytoplasm is conserved for ovum.'
  },
  FIRST_POLAR_BODY_EXTRUSION: {
    phase: 'FIRST_POLAR_BODY_EXTRUSION',
    title: 'First Polar Body (PB1) Extrusion',
    before: 'Acentrosomal spindle docked perpendicular to oocyte cortex.',
    now: 'Cortical furrow ingresses asymmetrically, ejecting PB1 (n=23, 2C) beneath zona pellucida.',
    next: 'Metaphase II Arrest: Oocyte enters Meiosis II and arrests awaiting fertilization.',
    keyChange: '99% of nutrient-rich cytoplasm preserved in the secondary oocyte.'
  },
  METAPHASE_II_ARREST: {
    phase: 'METAPHASE_II_ARREST',
    title: 'Metaphase II Arrest (CSF / Emi2)',
    before: 'Completion of Meiosis I without intervening interphase S-phase.',
    now: 'Secondary oocyte arrests at Metaphase II via Cytostatic Factor (Emi2/Erp1).',
    next: 'Fertilization Activation: Sperm entry triggers oscillatory calcium waves.',
    keyChange: 'Emi2 inhibits APC/C; spindle arrested awaiting sperm-derived activation signal.'
  },
  FERTILIZATION_ACTIVATION: {
    phase: 'FERTILIZATION_ACTIVATION',
    title: 'Fertilization Activation',
    before: 'Metaphase II arrest in ampulla of Fallopian tube.',
    now: 'Sperm introduces PLC-zeta, triggering intracellular calcium waves and APC/C release.',
    next: 'PB2 Extrusion: Completion of Meiosis II and second polar body ejection.',
    keyChange: 'Calcium oscillations activate CaMKII; Emi2 degraded; APC/C resumes meiosis.'
  },
  SECOND_POLAR_BODY_EXTRUSION: {
    phase: 'SECOND_POLAR_BODY_EXTRUSION',
    title: 'Second Polar Body (PB2) Extrusion',
    before: 'Sister chromatids separated in fertilized oocyte.',
    now: 'Second polar body (n=23, 1C) extruded asymmetrically beneath zona pellucida.',
    next: 'Pronuclear Stage (2PN): Formation of distinct maternal and paternal pronuclei.',
    keyChange: 'Definitive haploid female chromosome set (n=23, 1C) retained in zygote.'
  },
  PRONUCLEAR_STAGE_2PN: {
    phase: 'PRONUCLEAR_STAGE_2PN',
    title: 'Pronuclear Stage (2PN Zygote)',
    before: 'Decondensing haploid maternal and paternal chromatid sets.',
    now: 'Two distinct pronuclei (female & male 2PN) synthesize DNA prior to syngamy.',
    next: 'First Mitotic Division: Syngamy and cleavage into 2-cell embryo.',
    keyChange: 'Paternal genome protamines replaced by maternal histones; 2PN diploidy restored.'
  }
};

export const SPERMATOGENESIS_DELTAS: Record<string, PhaseDeltaInfo> = {
  SPERMATOGONIA_STEM_A: {
    phase: 'SPERMATOGONIA_STEM_A',
    title: 'Spermatogonial Stem Cells (Type As)',
    before: 'Quiescent stem cell niche in basal compartment of seminiferous tubule.',
    now: 'As stem cells undergo self-renewal and asymmetrical division above basal lamina.',
    next: 'Type B Spermatogonia: Mitotic expansion of committed germ cells.',
    keyChange: 'Glial cell-derived neurotrophic factor (GDNF) maintains stem cell pool.'
  },
  SPERMATOGONIA_COMMITTED_B: {
    phase: 'SPERMATOGONIA_COMMITTED_B',
    title: 'Committed Spermatogonia (Type B)',
    before: 'Self-renewing type A spermatogonia.',
    now: 'Type B spermatogonia divide mitotically; cells remain linked by cytoplasmic bridges.',
    next: 'Preleptotene: Primary spermatocytes prepare to cross Blood-Testis Barrier.',
    keyChange: 'Commitment to meiotic entry; syncytial clone formation initiated.'
  },
  PRIMARY_SPERMATOCYTE_PRELEPTOTENE: {
    phase: 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE',
    title: 'Preleptotene Primary Spermatocytes',
    before: 'Mitotic spermatogonia in basal compartment.',
    now: 'Premeiotic DNA replication occurs; cells traverse Blood-Testis Barrier tight junctions.',
    next: 'Pachytene (XY Body): Synapsis of autosomes and XY sexual chromosome inactivation.',
    keyChange: 'Blood-Testis Barrier dynamically disassembles and reforms behind migrating cell.'
  },
  PRIMARY_SPERMATOCYTE_PROPHASE_I: {
    phase: 'PRIMARY_SPERMATOCYTE_PROPHASE_I',
    title: 'Prophase I & XY Body Formation',
    before: 'Diploid primary spermatocyte entering adluminal compartment.',
    now: 'Autosomes synapse completely; X and Y pair only at pseudoautosomal regions (PAR1/PAR2).',
    next: 'Meiosis I: Reductional division forming two secondary spermatocytes.',
    keyChange: 'Meiotic Sex Chromosome Inactivation (MSCI) silences non-homologous XY chromatin.'
  },
  MEIOSIS_I_SPERMATOCYTE: {
    phase: 'MEIOSIS_I_SPERMATOCYTE',
    title: 'Meiosis I Division',
    before: 'Primary spermatocyte with 23 bivalents at metaphase plate.',
    now: 'Equal, symmetric cytoplasmic division separates homologous chromosomes.',
    next: 'Secondary Spermatocytes: Rapid intermediate haploid cells.',
    keyChange: 'Homologs segregate symmetrically; ploidy reduces to haploid (n = 23, 2C).'
  },
  SECONDARY_SPERMATOCYTE: {
    phase: 'SECONDARY_SPERMATOCYTE',
    title: 'Secondary Spermatocytes',
    before: 'Newly divided Meiosis I products.',
    now: 'Extremely short-lived haploid cells (n = 23, 2C) that skip interphase S-phase.',
    next: 'Meiosis II: Equational division of secondary spermatocytes.',
    keyChange: 'Centrioles duplicate without DNA replication; Meiosis II spindle forms.'
  },
  MEIOSIS_II_SPERMATOCYTE: {
    phase: 'MEIOSIS_II_SPERMATOCYTE',
    title: 'Meiosis II Division',
    before: 'Secondary spermatocytes entering second meiotic spindle.',
    now: 'Sister chromatids separate symmetrically into 4 round spermatids (n = 23, 1C).',
    next: 'Round Spermatids: Commencing post-meiotic spermiogenesis metamorphosis.',
    keyChange: 'Equational division produces 4 genetically distinct haploid spermatids.'
  },
  ROUND_SPERMATID: {
    phase: 'ROUND_SPERMATID',
    title: 'Round Spermatids',
    before: 'Newly cleaved Meiosis II products.',
    now: 'Haploid spherical cells attached in syncytium; Golgi apparatus forms proacrosomal granules.',
    next: 'Elongation: Flagellar axoneme grows from distal centriole; nuclear compaction begins.',
    keyChange: 'Acrosome vesicle forms on anterior pole; chromatoid body processes piRNAs.'
  },
  SPERMIOGENESIS_ELONGATION: {
    phase: 'SPERMIOGENESIS_ELONGATION',
    title: 'Spermiogenesis & Elongation',
    before: 'Spherical round spermatids.',
    now: 'Manchette microtubule sleeve elongates nucleus; 9+2 axoneme grows outward.',
    next: 'Protamination: Histones replaced by transition proteins and protamines.',
    keyChange: 'Sperm flagellum extends; mitochondria align around midpiece; cytoplasm condenses.'
  },
  PROTAMINATION_TRANSITION: {
    phase: 'PROTAMINATION_TRANSITION',
    title: 'Histone-to-Protamine Transition',
    before: 'Nucleosome-bound chromatin in elongating spermatid.',
    now: 'Histones hyperacetylated and replaced by Protamine 1 and 2, compacting DNA into toroids.',
    next: 'Spermatozoon Release: Spermiation into seminiferous tubule lumen.',
    keyChange: 'DNA packaged to 1/6th somatic volume; transcription ceases completely.'
  },
  SPERMATOZOON_RELEASE: {
    phase: 'SPERMATOZOON_RELEASE',
    title: 'Spermatozoon Release (Spermiation)',
    before: 'Elongated spermatid anchored to Sertoli cell crypts.',
    now: 'Residual body cytoplasm phagocytosed by Sertoli cell; mature sperm enters lumen.',
    next: 'Epididymal transit and progressive acquisition of forward motility.',
    keyChange: 'Hydrodynamic mature spermatozoon released into tubular lumen (n = 23, 1C).'
  }
};

export const getPhaseDelta = (process: BiologicalProcess, phase: SimulationPhase): PhaseDeltaInfo => {
  switch (process) {
    case 'OOGENESIS':
      return OOGENESIS_DELTAS[phase] || OOGENESIS_DELTAS['DICTYATE_ARREST'] || {
        phase,
        title: String(phase),
        before: 'Previous developmental state.',
        now: 'Active biological phase in human oogenesis.',
        next: 'Subsequent follicular/meiotic transition.',
        keyChange: 'Oocyte maturation and chromosome segregation.'
      };
    case 'SPERMATOGENESIS':
      return SPERMATOGENESIS_DELTAS[phase] || SPERMATOGENESIS_DELTAS['SPERMATOGONIA_STEM_A'] || {
        phase,
        title: String(phase),
        before: 'Previous developmental state.',
        now: 'Active biological phase in human spermatogenesis.',
        next: 'Subsequent meiotic/spermiogenic transition.',
        keyChange: 'Spermatogenic maturation and flagellar metamorphosis.'
      };
    case 'MEIOSIS':
      return MEIOSIS_DELTAS[phase] || MEIOSIS_DELTAS['PREMEIOTIC_G1'] || {
        phase,
        title: String(phase),
        before: 'Preceding meiotic stage.',
        now: 'Active meiotic division phase.',
        next: 'Upcoming meiotic segregation stage.',
        keyChange: 'Homolog/sister chromosome regulation.'
      };
    default:
      return MITOSIS_DELTAS[phase] || MITOSIS_DELTAS['INTERPHASE_G2'] || {
        phase,
        title: String(phase),
        before: 'Previous mitotic stage.',
        now: 'Active somatic cell division phase.',
        next: 'Upcoming mitotic transition.',
        keyChange: 'Chromosome dynamics and spindle tension.'
      };
  }
};
