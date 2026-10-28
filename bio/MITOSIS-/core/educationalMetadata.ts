/**
 * CANONICAL EDUCATIONAL & ANATOMICAL METADATA (UNIFIED CELLULAR PLATFORM)
 * 
 * Comprehensive pedagogical repository for:
 * 1. Somatic Mitosis (8 stages)
 * 2. General Eukaryotic Meiosis (15 stages)
 * 3. Human Female Oogenesis (11 stages)
 * 4. Human Male Spermatogenesis (11 stages)
 * 
 * Plus:
 * - Structural entity inspection dictionaries (Organ, tissue, cellular, subcellular, molecular)
 * - 6-Axis Mitosis vs Meiosis I comparison matrix
 * - 9-Axis Human Oogenesis vs Spermatogenesis comparison matrix
 * - Scientific Evidence & Provenance registry (Human-direct vs Model-derived)
 */

import type { 
  MitosisPhase, 
  MeiosisPhase, 
  OogenesisPhase,
  SpermatogenesisPhase,
  EducationalPhaseMetadata,
  EvidenceProvenanceRecord 
} from './types.ts';

export const MITOSIS_PHASE_METADATA: Record<MitosisPhase, EducationalPhaseMetadata> = {
  INTERPHASE_G2: {
    stage: 'INTERPHASE_G2',
    title: 'Interphase G2',
    subtitle: 'Pre-Mitotic Growth & DNA Integrity Verification',
    description: 'The cell has completed DNA replication during S phase (genome is 4C, diploid 2n=46). In G2, centrosomes complete duplication, cell mass expands, and the G2/M DNA damage checkpoint verifies replication fidelity before committing to mitosis.',
    keyStructures: ['Duplicated Centrosomes', 'Decondensed Euchromatin', 'Intact Nuclear Envelope', 'Active Nucleoli'],
    whyItMatters: 'Guarantees that broken or uncopied DNA never enters division, preventing catastrophic chromosome fragmentation.',
    molecularMilestone: 'Accumulation of Cyclin B1 and activation of CDK1-Cyclin B (MPF) triggers mitotic entry.'
  },
  PROPHASE: {
    stage: 'PROPHASE',
    title: 'Prophase',
    subtitle: 'Chromatin Condensation & Centrosome Separation',
    description: 'Condensin complexes progressively fold diffuse chromatin into identifiable 46 duplicated chromosome pairs. Centrosomes push apart driven by kinesin-5 motors to establish the two spindle poles.',
    keyStructures: ['Condensed Heterochromatin', 'Separating Centrosomes', 'Apolar Spindle Asters', 'Phosphorylated Lamins'],
    whyItMatters: 'Condensing tangled 2-meter DNA strands into compact cylinders prevents catastrophic mechanical snagging during segregation.',
    molecularMilestone: 'Phosphorylation of condensin complexes by CDK1; Eg5/kinesin-5 pushes antiparallel microtubules apart.'
  },
  PROMETAPHASE: {
    stage: 'PROMETAPHASE',
    title: 'Prometaphase',
    subtitle: 'Nuclear Envelope Breakdown & Kinetochore Capture',
    description: 'Phosphorylation of nuclear lamins dissolves the nuclear envelope. Dynamic microtubule plus-ends probe the cytoplasm (search-and-capture), attaching to trilaminar kinetochores assembled on centromeres.',
    keyStructures: ['Fragmented Nuclear Lamina', 'Dynamic Microtubules', 'Mad2 Corona on Kinetochores', 'Congressing Chromosomes'],
    whyItMatters: 'Direct physical linkage between spindle microtubules and chromosome centromeres is established for the first time.',
    molecularMilestone: 'Kinetochore-microtubule attachments activate the Spindle Assembly Checkpoint (SAC).'
  },
  METAPHASE: {
    stage: 'METAPHASE',
    title: 'Metaphase',
    subtitle: 'Equatorial Alignment & Checkpoint Verification',
    description: 'All 46 chromosomes achieve stable amphitelic (bipolar) attachment and align precisely along the equatorial metaphase plate under bidirectional microtubule tension.',
    keyStructures: ['Metaphase Plate', 'Amphitelic K-Fibers', 'Depleted Mad2 Corona', 'Intact Centromeric Cohesin'],
    whyItMatters: 'The Spindle Assembly Checkpoint (SAC) acts as a molecular kill-switch, blocking division until every single chromosome is under tension.',
    molecularMilestone: 'Mechanical tension strips Mad2/Mad1 from kinetochores, inactivating MCC and releasing the APC/C.'
  },
  ANAPHASE_A: {
    stage: 'ANAPHASE_A',
    title: 'Anaphase A',
    subtitle: 'Synchronous Cohesin Cleavage & K-Fiber Shortening',
    description: 'Active APC/C ubiquitinates Securin, releasing Separase. Separase cleaves cohesin rings synchronously across all 46 centromeres. Sister chromatids split into 92 independent chromosomes and move poleward.',
    keyStructures: ['92 Separating Chromosomes', 'Depolymerizing K-Fibers (Ndc80)', 'Cleaved Cohesin', 'Spindle Midzone'],
    whyItMatters: 'Physical separation of identical sister genomes. Failure leads directly to aneuploidy, down syndrome, or tumor progression.',
    molecularMilestone: 'Cohesin cleavage by separase; Pac-man depolymerization of k-fibers via Kinetochore-bound Kinesin-13 / MCAK.'
  },
  ANAPHASE_B: {
    stage: 'ANAPHASE_B',
    title: 'Anaphase B',
    subtitle: 'Spindle Pole Separation & Overlap Sliding',
    description: 'Interpolar microtubules push opposing spindle poles further apart via kinesin-5 crosslinking motors, while astral microtubules pull poles toward the cortex via dynein.',
    keyStructures: ['Elongating Interpolar Microtubules', 'Cortical Dynein Anchors', 'Initiating Cleavage Furrow'],
    whyItMatters: 'Doubles physical clearance distance between segregated daughter genomes, guaranteeing neither gets trapped by cytokinesis.',
    molecularMilestone: 'Sliding of antiparallel interpolar microtubules mediated by Kinesin-5 (Eg5).'
  },
  TELOPHASE: {
    stage: 'TELOPHASE',
    title: 'Telophase',
    subtitle: 'Nuclear Reconstitution & Chromatin Decondensation',
    description: 'Separated chromosomes arrive at opposite poles. Dephosphorylated nuclear lamins and envelope vesicles reassemble around chromatin clusters, forming two identical daughter nuclei.',
    keyStructures: ['Two Reforming Nuclear Envelopes', 'Decondensing Chromatin', 'Midbody Remnant', 'Re-emerging Nucleoli'],
    whyItMatters: 'Restores the protected nuclear compartment and prepares chromosomes for gene transcription in daughter cells.',
    molecularMilestone: 'CDK1 inactivation allows protein phosphatases (PP1/PP2A) to dephosphorylate lamins and nuclear pore complexes.'
  },
  CYTOKINESIS: {
    stage: 'CYTOKINESIS',
    title: 'Cytokinesis',
    subtitle: 'Actomyosin Furrow Constriction & Abscission',
    description: 'An equatorial contractile ring composed of antiparallel actin filaments and non-muscle myosin II constricts the plasma membrane into a cleavage furrow, culminating in ESCRT-III abscission.',
    keyStructures: ['Actomyosin Contractile Ring', 'Cleavage Furrow', 'Midbody (Flemming Body)', 'ESCRT-III Helical Polymers'],
    whyItMatters: 'Physically partitions cytoplasm, organelles, and cell membrane into two autonomous living daughter cells.',
    molecularMilestone: 'RhoA-GTP activates Formin and Myosin Light Chain Kinase; ESCRT-III drives membrane scission.'
  },
  DAUGHTER_G1: {
    stage: 'DAUGHTER_G1',
    title: 'Daughter Cells (G1)',
    subtitle: 'Metabolic Growth & Genomic Quiescence',
    description: 'Division is complete. Two genetically identical daughter cells emerge in G1 phase, each with diploid 2n=46 single-chromatid chromosomes and a 2C DNA content.',
    keyStructures: ['Two Intact Diploid Cells', 'Interphase Euchromatin', 'Centrosome (Single Pair)', 'Active Transcription'],
    whyItMatters: 'Ensures somatic tissue homeostasis, cellular replacement, and faithful genetic continuity across generations.',
    molecularMilestone: 'Pre-replication complexes assemble at origins of replication, licensing DNA for the next cell cycle.'
  }
};

export const MEIOSIS_PHASE_METADATA: Record<MeiosisPhase, EducationalPhaseMetadata> = {
  PREMEIOTIC_G1: {
    stage: 'PREMEIOTIC_G1',
    title: 'Premeiotic G1',
    subtitle: 'Commitment to Meiotic Program',
    description: 'A specialized diploid germline progenitor cell (2n = 46, 2C DNA) responds to developmental signals committing it to meiotic division rather than mitotic cycling.',
    keyStructures: ['Diploid Interphase Nucleus', 'Unreplicated Chromatin', 'Single Centrosome Pair'],
    whyItMatters: 'Irreversible developmental decision redirecting the cell from somatic self-renewal to gamete creation.',
    molecularMilestone: 'Upregulation of meiotic transcriptional activators (Stra8 in mammals) and downregulation of mitotic cyclins.'
  },
  PREMEIOTIC_S: {
    stage: 'PREMEIOTIC_S',
    title: 'Premeiotic S Phase',
    subtitle: 'Replication with Meiotic Cohesin Loading',
    description: 'Complete replication of genomic DNA (2C to 4C). Crucially, the meiosis-specific cohesin complex containing REC8 and STAG3 is loaded alongside sister chromatids, replacing mitotic Rad21.',
    keyStructures: ['Replicated DNA (4C)', 'Meiotic Cohesin (REC8, STAG3)', 'Duplicating Centrosomes'],
    whyItMatters: 'REC8 cohesin is structurally required for subsequent synaptonemal complex assembly and two-step cohesin cleavage.',
    molecularMilestone: 'Co-transcriptional loading of REC8 cohesin complexes along chromosome arms and centromeres.'
  },
  LEPTOTENE: {
    stage: 'LEPTOTENE',
    title: 'Leptotene',
    subtitle: 'Prophase I: Chromosome Condensation & DSB Formation',
    description: 'Chromosomes begin condensation along single axial protein cores formed by SYCP2 and SYCP3. Simultaneously, the meiosis-specific transesterase SPO11 introduces hundreds of programmed double-strand breaks (DSBs).',
    keyStructures: ['Axial Element Cores (SYCP2/3)', 'Spo11 Double-Strand Breaks', 'Dmc1 / Rad51 Foci', 'Nuclear Envelope Telomere Anchors'],
    whyItMatters: 'SPO11 double-strand breaks are the deliberate initiating lesions required for genetic crossing-over.',
    molecularMilestone: 'SPO11-mediated DNA cleavage followed by 5-to-3 resection producing single-stranded DNA tails bound by RAD51 and DMC1.'
  },
  ZYGOTENE: {
    stage: 'ZYGOTENE',
    title: 'Zygotene',
    subtitle: 'Prophase I: Meiotic Bouquet & Synaptonemal Zippering',
    description: 'Telomeres cluster at the inner nuclear membrane to form the meiotic bouquet, accelerating homology searching. The tripartite Synaptonemal Complex (SC) begins progressive zippering.',
    keyStructures: ['Meiotic Telomere Bouquet', 'Zippering Synaptonemal Complex', 'Transverse Filaments (SYCP1)', 'Presynaptic Homolog Alignments'],
    whyItMatters: 'The synaptonemal complex physically holds homologous chromosomes exactly 100 nm apart along their entire length.',
    molecularMilestone: 'Homology recognition mediated by DMC1 filament invasion followed by nucleation of SYCP1 transverse filaments.'
  },
  PACHYTENE: {
    stage: 'PACHYTENE',
    title: 'Pachytene',
    subtitle: 'Prophase I: Complete Synapsis & Crossover Resolution',
    description: 'Synapsis is 100% complete along all 23 chromosome pairs (Bivalents / Tetrads). Recombination machinery repairs DSBs into double Holliday junctions (dHJs) resolved as reciprocal crossovers.',
    keyStructures: ['23 Fully Synapsed Bivalents', 'Complete Central Element (SYCE1/2, TEX12)', 'MLH1 / MLH3 Recombination Nodules'],
    whyItMatters: 'Physical crossing-over breaks maternal and paternal allele linkage, creating millions of novel genetic combinations.',
    molecularMilestone: 'Resolution of double Holliday junctions by MLH1-MLH3 endonuclease into obligate reciprocal crossovers.'
  },
  DIPLOTENE: {
    stage: 'DIPLOTENE',
    title: 'Diplotene',
    subtitle: 'Prophase I: Desynapsis & Chiasmata Visualization',
    description: 'The synaptonemal complex disassembles, allowing homologous chromosomes to pull slightly apart. Homologs remain physically connected exclusively at crossover sites, now visible as X-shaped chiasmata.',
    keyStructures: ['Disassembled SC', 'Visible Chiasmata (1–3 per Bivalent)', 'Rec8 Arm Cohesion Distal to Chiasmata'],
    whyItMatters: 'Chiasmata provide the essential mechanical tether holding homologous pairs together against spindle pulling forces.',
    molecularMilestone: 'Phosphorylation and degradation of central element proteins (SYCP1, TEX12) while REC8 cohesin holds chromatids.'
  },
  DIAKINESIS: {
    stage: 'DIAKINESIS',
    title: 'Diakinesis',
    subtitle: 'Prophase I: Terminalization & Spindle I Assembly',
    description: 'Chromosomes attain maximum compaction. Chiasmata terminalize toward telomeres. The nuclear envelope breaks down and centrosomes nucleate the Meiosis I bipolar spindle.',
    keyStructures: ['Highly Compacted Bivalents', 'Fragmented Nuclear Envelope', 'Forming Meiosis I Spindle', 'Terminalized Chiasmata'],
    whyItMatters: 'Final structural preparation for bivalent alignment on the Meiosis I metaphase plate.',
    molecularMilestone: 'Nuclear lamina phosphorylation by CDK1-Cyclin B drives nuclear envelope breakdown in primary germ cells.'
  },
  METAPHASE_I: {
    stage: 'METAPHASE_I',
    title: 'Metaphase I',
    subtitle: 'Bivalent Alignment & Co-Orientation (Syntelic)',
    description: '23 Bivalents align at the spindle equator. Crucially, sister kinetochores undergo CO-ORIENTATION (syntelic attachment), attaching to microtubules from the SAME spindle pole.',
    keyStructures: ['23 Equatorial Bivalents', 'Co-Oriented Sister Kinetochores', 'Tension Across Chiasmata', 'Sgo1-PP2A Centromeric Shields'],
    whyItMatters: 'Syntelic orientation ensures whole replicated chromosomes move to one pole, executing REDUCTIONAL DIVISION.',
    molecularMilestone: 'Monopolin complex / meiotic kinetochore clamps fuse sister kinetochores; Sgo1 recruits PP2A to protect centromeric REC8.'
  },
  ANAPHASE_I: {
    stage: 'ANAPHASE_I',
    title: 'Anaphase I',
    subtitle: 'Reductional Division: Homolog Disjunction',
    description: 'Separase cleaves ARM REC8 cohesin, dissolving chiasmata. Homologous chromosomes segregate to opposite poles. INVARIANT: Centromeric REC8 is PROTECTED by Sgo1-PP2A; sister chromatids stay joined!',
    keyStructures: ['23 Segregating Chromosomes per Pole', 'Intact Sister Centromeres', 'Protected Centromeric REC8', 'Elongating Spindle'],
    whyItMatters: 'Reduces ploidy from diploid (2n) to haploid (n). Independent assortment of maternal/paternal homologs occurs here.',
    molecularMilestone: 'APC/C activation cleaves securin; separase cleaves arm REC8; Sgo1-PP2A dephosphorylates centromeric REC8 to resist cleavage.'
  },
  TELOPHASE_I_CYTOKINESIS_I: {
    stage: 'TELOPHASE_I_CYTOKINESIS_I',
    title: 'Telophase I & Cytokinesis I',
    subtitle: 'First Meiotic Division Cleavage',
    description: 'Homologous chromosomes reach opposite poles. Cytokinesis divides the cell into two haploid intermediate daughter cells. Each daughter cell contains n = 23 chromosomes, 46 chromatids, and 2C DNA content.',
    keyStructures: ['Two Haploid Daughter Cells', 'Contractile Ring Furrow', 'Recombinant Chromatids', 'Midbody Remnant'],
    whyItMatters: 'Completes reductional segregation. Each daughter cell is now genetically haploid in chromosome complement.',
    molecularMilestone: 'Partial dephosphorylation of mitotic substrates; cleavage furrow completion by actomyosin contraction.'
  },
  INTERKINESIS: {
    stage: 'INTERKINESIS',
    title: 'Interkinesis',
    subtitle: 'Transient Pause: STRICTLY NO DNA REPLICATION',
    description: 'A brief transitional period between Meiosis I and Meiosis II. Chromosomes may partially decondense. CRITICAL INVARIANT: THERE IS NO S-PHASE AND ZERO DNA REPLICATION! Metrics remain: n, 23 chromosomes, 46 chromatids, 2C DNA.',
    keyStructures: ['Partial Euchromatin', 'Transient Nuclear Envelopes', 'Unreplicated Genome'],
    whyItMatters: 'Absolute biological necessity: DNA replication must NOT occur; otherwise, genetic reduction would be cancelled out.',
    molecularMilestone: 'Absence of licensing factors (Cdt1/Cdc6) blocks pre-RC assembly, preventing re-replication.'
  },
  PROPHASE_II: {
    stage: 'PROPHASE_II',
    title: 'Prophase II',
    subtitle: 'Equational Spindle Assembly in Haploid Cells',
    description: 'In both haploid cells, chromosomes re-condense. Centrosomes migrate to form two new spindle apparatuses oriented orthogonally (at 90 degrees) to the Meiosis I spindle axis.',
    keyStructures: ['Two Orthogonal Spindles', '23 Recondensed Chromosomes per Cell', 'Sister Chromatid Centromeres'],
    whyItMatters: 'Prepares the 23 replicated chromosomes for equational separation of sister chromatids.',
    molecularMilestone: 'Re-activation of CDK1-Cyclin B drives meiotic spindle II assembly.'
  },
  METAPHASE_II: {
    stage: 'METAPHASE_II',
    title: 'Metaphase II',
    subtitle: 'Bipolar Alignment of Sister Kinetochores',
    description: 'The 23 chromosomes align on the metaphase II plate. Unlike Metaphase I, sister kinetochores now BI-ORIENT toward OPPOSITE spindle poles (amphitelic attachment, exactly like mitosis).',
    keyStructures: ['Metaphase II Plate', 'Bi-Oriented Amphitelic Sister Kinetochores', 'Opposing Spindle Poles'],
    whyItMatters: 'Verifies correct bi-orientation before final sister chromatid separation.',
    molecularMilestone: 'Degradation of Sgo1 leaves centromeric REC8 vulnerable to separase upon SAC satisfaction.'
  },
  ANAPHASE_II: {
    stage: 'ANAPHASE_II',
    title: 'Anaphase II',
    subtitle: 'Equational Division: Sister Chromatid Separation',
    description: 'Separase cleaves the remaining centromeric REC8 cohesin. Sister chromatids synchronously separate and are pulled to opposite poles as 23 independent single-chromatid chromosomes. DNA content drops to 1C per pole.',
    keyStructures: ['23 Separated Single Chromatids per Pole', 'Depolymerizing K-Fibers', 'Cleaved Centromeric REC8'],
    whyItMatters: 'Executes EQUATIONAL DIVISION. Resolves sister chromatids (including recombinant chromatids) into distinct future gametes.',
    molecularMilestone: 'Cleavage of centromeric cohesin allows Ndc80-mediated poleward migration of single chromatids.'
  },
  TELOPHASE_II_CYTOKINESIS_II: {
    stage: 'TELOPHASE_II_CYTOKINESIS_II',
    title: 'Telophase II & Cytokinesis II',
    subtitle: 'Nuclear Reconstitution & Four-Cell Cleavage',
    description: 'Nuclear envelopes reform around the four clusters of 23 single chromosomes. Chromatin decondenses into euchromatin, nucleoli reappear, and cytokinesis cleaves each cell, generating four distinct cell compartments.',
    keyStructures: ['Four Reforming Nuclei', 'Decondensing Chromatin', 'Dual Cleavage Furrows'],
    whyItMatters: 'Concludes meiotic cellular division, compartmentalizing the four haploid products.',
    molecularMilestone: 'ESCRT-III abscission completes physical membrane division across both dividing cells.'
  },
  FOUR_HAPLOID_PRODUCTS: {
    stage: 'FOUR_HAPLOID_PRODUCTS',
    title: 'Four Distinct Haploid Products (Gametes)',
    subtitle: 'Genetically Unique Germ Cells',
    description: 'Meiosis is complete. The process yields four autonomous haploid gametes. Each cell has exactly 23 single-chromatid chromosomes and a 1C DNA content. Due to crossing-over and independent assortment, all four gametes are genetically unique.',
    keyStructures: ['Four Haploid Gamete Cells', '23 Single Chromosomes per Cell', 'Unique Recombinant Genomes', '1C DNA Content'],
    whyItMatters: 'Provides the evolutionary engine of genetic diversity and ensures that fertilization restores the correct diploid (2n = 46) chromosome count in the zygote.',
    molecularMilestone: 'Re-entry into G1 with pre-replication complex licensing inhibited until post-fertilization.'
  }
};

// --- PHASE 4: HUMAN OOGENESIS METADATA ---
export const OOGENESIS_PHASE_METADATA: Record<OogenesisPhase, EducationalPhaseMetadata> = {
  OOGONIA_EXPANSION: {
    stage: 'OOGONIA_EXPANSION',
    title: 'Oogonial Mitotic Expansion',
    subtitle: 'Prenatal Germ Cell Proliferation in Fetal Ovary',
    description: 'Primordial germ cells colonize the embryonic genital ridge at weeks 4–5 of gestation. Between weeks 9 and 20, oogonia divide mitotically in syncytial nests, peaking at 6 to 7 million germ cells. By late second trimester, apoptosis reduces this pool as oogonia commit to meiosis.',
    keyStructures: ['Syncytial Germ Cell Nests', 'Intercellular Cytoplasmic Bridges', 'Mitotic Spindles'],
    whyItMatters: 'Establishes the finite lifetime pool of germ cells. In human females, no new oocytes are generated after birth.',
    molecularMilestone: 'Downregulation of pluripotency factors (OCT4, NANOG) and upregulation of meiotic inducer STRA8.',
    anatomicalLocation: 'Fetal Ovary (Gestational Weeks 9–20)',
    humanAgeTimeframe: 'Prenatal: 2–5 Months Gestation'
  },
  DICTYATE_ARREST: {
    stage: 'DICTYATE_ARREST',
    title: 'Diplotene / Dictyate Arrest (GV Stage)',
    subtitle: 'Multi-Decade Dormancy in Primordial Follicles',
    description: 'Primary oocytes complete leptotene, zygotene, and pachytene prenatally and arrest at diplotene in the dictyate stage. Chromosomes decondense into a transcriptionally active Germinal Vesicle (GV). The oocyte is enclosed by a single layer of flattened pre-granulosa somatic cells, forming a primordial follicle. This arrest lasts 12 to 50 years.',
    keyStructures: ['Germinal Vesicle (GV)', 'Primordial Follicle somatic envelope', 'Chiasmata preserved for decades', 'Intact REC8 Cohesin'],
    whyItMatters: 'The longest cellular arrest in human biology. Gradual decay of REC8 cohesin over 40+ years is the primary cause of maternal age-related aneuploidy (Down syndrome).',
    molecularMilestone: 'Constitutive GPR3/12 signaling elevates cAMP; mural granulosa CNP stimulates NPR2 producing cGMP, which inhibits PDE3A and blocks MPF activation.',
    anatomicalLocation: 'Ovarian Cortex (Primordial Follicle Pool)',
    humanAgeTimeframe: 'Birth to Puberty & Beyond (12–50 Years Duration)'
  },
  FOLLICULAR_RECRUITMENT: {
    stage: 'FOLLICULAR_RECRUITMENT',
    title: 'Folliculogenesis & Follicular Growth',
    subtitle: 'Progression from Primordial to Preovulatory Graafian Follicle',
    description: 'Upon recruitment, flattened granulosa cells become cuboidal (Primary Follicle), secrete the protective glycoprotein Zona Pellucida (ZP1–4), proliferate into multilayered granulosa surrounded by theca cells (Secondary Follicle), develop a fluid-filled cavity (Antral Follicle), and culminate in a massive 20 mm Preovulatory Graafian Follicle.',
    keyStructures: ['Theca Interna & Externa', 'Mural Granulosa Cells', 'Antral Fluid Cavity', 'Cumulus Oophorus', 'Zona Pellucida (~13 µm)'],
    whyItMatters: 'Follicular somatic cells nourish the oocyte via transzonal cytoplasmic projections and synthesize estradiol.',
    molecularMilestone: 'FSH stimulation upregulates aromatase (CYP19A1) and LHCGR; local CNP/NPR2 pathway maintains dictyate arrest.',
    anatomicalLocation: 'Ovarian Cortex (Antral & Graafian Follicles)',
    humanAgeTimeframe: 'Adult Reproductive Life (~85–120 Days per Follicular Cohort)'
  },
  LH_SURGE_RESUMPTION: {
    stage: 'LH_SURGE_RESUMPTION',
    title: 'Mid-Cycle LH Surge & Paracrine Cascade',
    subtitle: 'Signaling Cascade Driving Meiotic Resumption',
    description: 'The anterior pituitary releases a massive surge of Luteinizing Hormone (LH). Because oocytes lack LH receptors, LH binds mural granulosa LHCGR, triggering EGF-like ligands (amphiregulin). This inactivates NPR2, closes gap junctions, stops cGMP supply, disinhibits PDE3A to degrade cAMP, and abruptly activates CDK1-Cyclin B (MPF).',
    keyStructures: ['LHCGR on Mural Granulosa', 'EGF-like Peptides', 'Closing Connexin-43 Gap Junctions', 'Active Oocyte PDE3A'],
    whyItMatters: 'The definitive endocrine switch that breaks the 12–50 year dictyate arrest and orders the oocyte to resume Meiosis I.',
    molecularMilestone: 'Intra-oocyte cGMP drops below threshold -> PDE3A hydrolyzes cAMP -> PKA inactivated -> Cdc25B activates CDK1.',
    anatomicalLocation: 'Preovulatory Graafian Follicle',
    humanAgeTimeframe: 'Mid-Cycle (Day 14 of Menstrual Cycle; ~18–24 Hours Pre-Ovulation)'
  },
  GERMINAL_VESICLE_BREAKDOWN: {
    stage: 'GERMINAL_VESICLE_BREAKDOWN',
    title: 'Germinal Vesicle Breakdown (GVBD)',
    subtitle: 'Nuclear Dissolution & Chromatin Re-Condensation',
    description: 'Active MPF phosphorylates nuclear pore complexes and lamins, driving rapid dissolution of the massive Germinal Vesicle envelope (GVBD). The 23 bivalents recondense into heterochromatin and individualize within the central ooplasm.',
    keyStructures: ['Dispersing GV Membrane', 'Compacting Bivalents', 'Acentrosomal Microtubule Asters'],
    whyItMatters: 'Marks irreversible entry into active M-phase division after decades of dormancy.',
    molecularMilestone: 'Phosphorylation of nuclear pore proteins and lamin A/C by CDK1-Cyclin B.',
    anatomicalLocation: 'Preovulatory Oocyte Interior',
    humanAgeTimeframe: '18–24 Hours post-LH Surge'
  },
  METAPHASE_I_ACENTROSOMAL: {
    stage: 'METAPHASE_I_ACENTROSOMAL',
    title: 'Acentrosomal Spindle I & Cortical Migration',
    subtitle: 'Centrosome-Free Spindle Assembly & Asymmetric Positioning',
    description: 'Human oocytes naturally eliminate their centrioles prenatally. Spindle assembly is initiated acentrosomally by a chromatin-driven Ran-GTP gradient and Aurora A. The barrel-shaped spindle forms in the center of the oocyte and is actively pulled to the cell cortex by a dynamic actin filament meshwork (Formin-2 and Spire).',
    keyStructures: ['Barrel-Shaped Acentrosomal Spindle', 'Ran-GTP Chromatin Halo', 'Actin Meshwork (Formin-2/Spire)', 'Cortical Spindle Anchor'],
    whyItMatters: 'Positioning the spindle at the cortex is the structural mechanism enabling extreme asymmetric cytokinesis.',
    molecularMilestone: 'RCC1 generates Ran-GTP -> TPX2 activates Aurora A -> Motor clustering of acentrosomal poles.',
    anatomicalLocation: 'Oocyte Subcortex',
    humanAgeTimeframe: '24–30 Hours post-LH Surge'
  },
  FIRST_POLAR_BODY_EXTRUSION: {
    stage: 'FIRST_POLAR_BODY_EXTRUSION',
    title: 'Asymmetric Cytokinesis I & First Polar Body (PB1)',
    subtitle: 'Reductional Cleavage with Cytoplasm Preservation',
    description: 'Separase cleaves arm REC8, dissolving chiasmata while Sgo1-PP2A protects centromeric REC8. The cortically positioned spindle drives extreme asymmetric cytokinesis, pinching off a tiny First Polar Body (PB1) containing 23 duplicated chromosomes into the perivitelline space, while preserving >95% of cytoplasm in the Secondary Oocyte.',
    keyStructures: ['First Polar Body (PB1)', 'Secondary Oocyte (~120 µm)', 'Perivitelline Space', 'Intact Zona Pellucida'],
    whyItMatters: 'Preserves the entire maternal nutrient, mitochondrial, and metabolic store needed to sustain embryo cleavage prior to implantation.',
    molecularMilestone: 'Cortical actomyosin contractile ring ingression directed by RhoA at the oocyte cortex.',
    anatomicalLocation: 'Ovarian Cortex to Perivitelline Space',
    humanAgeTimeframe: '32–36 Hours post-LH Surge (Immediately Pre-Ovulation)'
  },
  METAPHASE_II_ARREST: {
    stage: 'METAPHASE_II_ARREST',
    title: 'Metaphase II Arrest & Cytostatic Factor (CSF)',
    subtitle: 'Arrested Ovulated Egg Awaiting Fertilization',
    description: 'The secondary oocyte immediately enters Meiosis II without DNA replication and arrests at Metaphase II. The Cytostatic Factor (CSF) pathway (Mos-MEK-MAPK-p90Rsk) phosphorylates and stabilizes Emi2, which directly inhibits the APC/C. The mature egg is ovulated into the Fallopian tube ampulla arrested at Metaphase II.',
    keyStructures: ['Metaphase II Spindle', 'CSF / Emi2 Complex', 'Inhibited APC/C-Cdc20', 'Corona Radiata Layer'],
    whyItMatters: 'Prevents the unfertilized egg from executing Meiosis II and degenerating; egg viability is limited to 12–24 hours post-ovulation.',
    molecularMilestone: 'Emi2 (Erp1) binds and locks APC/C-Cdc20 in an inactive state, maintaining high MPF levels.',
    anatomicalLocation: 'Fallopian Tube (Ampulla)',
    humanAgeTimeframe: 'Ovulation Day (12–24 Hour Fertilization Window)'
  },
  FERTILIZATION_ACTIVATION: {
    stage: 'FERTILIZATION_ACTIVATION',
    title: 'Fertilization & Calcium Oscillations',
    subtitle: 'Sperm-Delivered PLC-Zeta Triggers Meiotic Completion',
    description: 'A capacitated sperm binds JUNO via IZUMO1 and fuses with the oolemma, delivering soluble Phospholipase C-zeta (PLCζ). PLCζ generates repetitive intracellular Ca2+ spikes from the ER. Elevated Ca2+ activates CaMKIIγ, which phosphorylates Emi2 for ubiquitin-mediated destruction, releasing APC/C to complete Meiosis II.',
    keyStructures: ['Sperm Fusion Pore', 'Repetitive Ca2+ Waves', 'Active CaMKIIgamma', 'Degraded Emi2'],
    whyItMatters: 'Fertilization is the absolute physiological requirement for completing human female meiosis.',
    molecularMilestone: 'PLCζ triggers IP3 generation -> Ca2+ oscillations -> CaMKIIγ phosphorylates Emi2 -> APC/C degrades Cyclin B & Securin.',
    anatomicalLocation: 'Fallopian Tube Ampulla (Fertilization Site)',
    humanAgeTimeframe: 'Within 24 Hours Post-Ovulation'
  },
  SECOND_POLAR_BODY_EXTRUSION: {
    stage: 'SECOND_POLAR_BODY_EXTRUSION',
    title: 'Asymmetric Cytokinesis II & Second Polar Body (PB2)',
    subtitle: 'Equational Cleavage of Single Chromatids',
    description: 'Separase cleaves the remaining centromeric REC8 cohesin. Sister chromatids disjoin to opposite poles. The cortical spindle drives a second asymmetric cytokinetic cleavage, extruding the Second Polar Body (PB2) containing 23 single chromatids into the perivitelline space.',
    keyStructures: ['Second Polar Body (PB2)', 'Perivitelline Space', 'Extruded Single Chromatids', 'Cortical Granule Exocytosis (ZP block)'],
    whyItMatters: 'Concludes female meiotic division, leaving exactly 23 maternal single-chromatid chromosomes in the fertilized oocyte.',
    molecularMilestone: 'Centromeric REC8 cleaved by separase; cortical actin ring pinches off PB2.',
    anatomicalLocation: 'Fallopian Tube Ampulla',
    humanAgeTimeframe: '1–2 Hours Post-Sperm Fusion'
  },
  PRONUCLEAR_STAGE_2PN: {
    stage: 'PRONUCLEAR_STAGE_2PN',
    title: 'Pronuclear Stage Zygote (2PN)',
    subtitle: 'Separate Maternal & Paternal Haploid Pronuclei Before Syngamy',
    description: 'The 23 maternal chromosomes decondense and form the Female Pronucleus. Concurrently, the sperm nucleus exchanges protamines for maternal histones, decondensing to form the Male Pronucleus. The two pronuclei migrate toward each other driven by sperm-derived centrioles but DO NOT fuse into a single interphase nucleus (2PN stage).',
    keyStructures: ['Female Pronucleus (n=23, 1C)', 'Male Pronucleus (n=23, 1C)', 'Sperm-Derived Centrosome', 'Extruded PB1 & PB2'],
    whyItMatters: 'Clinical hallmark of successful human in vitro fertilization (IVF). Syngamy occurs only upon nuclear envelope breakdown in the first mitotic division.',
    molecularMilestone: 'Protamine-to-histone exchange (HIRA chaperone); nuclear envelope assembly around both haploid pronuclei.',
    anatomicalLocation: 'Fallopian Tube Ampulla to Isthmus',
    humanAgeTimeframe: '16–20 Hours Post-Fertilization'
  }
};

// --- PHASE 4: HUMAN SPERMATOGENESIS METADATA ---
export const SPERMATOGENESIS_PHASE_METADATA: Record<SpermatogenesisPhase, EducationalPhaseMetadata> = {
  SPERMATOGONIA_STEM_A: {
    stage: 'SPERMATOGONIA_STEM_A',
    title: 'Spermatogonia Type A (Stem Cell Self-Renewal)',
    subtitle: 'Quiescent & Active Stem Cells in Basal Compartment',
    description: 'Located on the basement membrane of the seminiferous tubule in the basal compartment. Type A-dark (Ad) acts as a reserve quiescent stem cell; Type A-pale (Ap) divides mitotically to maintain the stem cell niche and produce Type B committed progenitors.',
    keyStructures: ['Tubule Basement Membrane', 'Type A-dark Spermatogonium', 'Type A-pale Spermatogonium', 'Basal Compartment'],
    whyItMatters: 'Provides an inexhaustible, lifelong stem cell reserve, enabling men to produce sperm continuously into old age.',
    molecularMilestone: 'GDNF signaling via RET/GFRa1 receptor complex maintains stem cell self-renewal.',
    anatomicalLocation: 'Seminiferous Tubule (Basal Compartment)',
    humanAgeTimeframe: 'Puberty to Senescence (Continuous Production)'
  },
  SPERMATOGONIA_COMMITTED_B: {
    stage: 'SPERMATOGONIA_COMMITTED_B',
    title: 'Spermatogonia Type B (Committed Mitosis)',
    subtitle: 'Clonal Expansion & Syncytial Cytoplasmic Bridges',
    description: 'Type B spermatogonia undergo committed mitotic transit-amplifying divisions. Incomplete cytokinesis preserves intercellular cytoplasmic bridges connecting clone cohorts, ensuring synchronous development and sharing of haploid gene products later.',
    keyStructures: ['Type B Spermatogonia', 'Syncytial Cytoplasmic Bridges', 'Basal Compartment Matrix'],
    whyItMatters: 'Expands the germ cell pool by factors of 16-32 and links cohort cells in a synchronized developmental syncytium.',
    molecularMilestone: 'Downregulation of stem cell markers; induction of premeiotic differentiation by Retinoic Acid (RA).',
    anatomicalLocation: 'Seminiferous Tubule (Basal Compartment)',
    humanAgeTimeframe: 'Continuous Cycle (~16 Days per Cycle Association)'
  },
  PRIMARY_SPERMATOCYTE_PRELEPTOTENE: {
    stage: 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE',
    title: 'Preleptotene Primary Spermatocyte & BTB Transit',
    subtitle: 'Premeiotic Replication & Traversal of Blood-Testis Barrier',
    description: 'Type B cells replicate their DNA (2C to 4C) to become preleptotene primary spermatocytes. Concurrently, they migrate from the basal compartment into the adluminal compartment through the Blood-Testis Barrier without breaching its tight junction seal (Claudin-11).',
    keyStructures: ['Blood-Testis Barrier (Claudin-11 tight junctions)', 'Preleptotene Spermatocytes', 'Sertoli Cell Arms'],
    whyItMatters: 'Traverses into the immunoprivileged adluminal compartment before expressing novel meiotic neo-antigens.',
    molecularMilestone: 'Sertoli tight junctions dissemble above the migrating cell and reform underneath in a coordinated dance.',
    anatomicalLocation: 'Blood-Testis Barrier Junctions',
    humanAgeTimeframe: 'Continuous Cycle (Day 16 of 64-Day Cycle)'
  },
  PRIMARY_SPERMATOCYTE_PROPHASE_I: {
    stage: 'PRIMARY_SPERMATOCYTE_PROPHASE_I',
    title: 'Primary Spermatocyte Prophase I (Pachytene)',
    subtitle: 'Prolonged Meiotic Recombination in Adluminal Compartment',
    description: 'In the immune-shielded adluminal compartment, primary spermatocytes proceed through Prophase I. Pachytene lasts approximately 16 days in human males. All 23 bivalents form synaptonemal complexes, and the X and Y heterochromosomes pair at their pseudoautosomal regions in the specialized XY body.',
    keyStructures: ['23 Bivalents', 'Full Synaptonemal Complex', 'XY Sex Body (MSUC)', 'Adluminal Fluid Matrix'],
    whyItMatters: 'Executes genetic crossing-over and transcriptionally silences the sex chromosomes (Meiotic Sex Chromosome Inactivation).',
    molecularMilestone: 'SPO11-mediated DSB repair into crossovers; ATR-mediated phosphorylation of gamma-H2AX in the XY body.',
    anatomicalLocation: 'Seminiferous Tubule (Adluminal Compartment)',
    humanAgeTimeframe: 'Pachytene Duration: ~16 Days'
  },
  MEIOSIS_I_SPERMATOCYTE: {
    stage: 'MEIOSIS_I_SPERMATOCYTE',
    title: 'Primary Spermatocyte Division (Meiosis I)',
    subtitle: 'Symmetric Reductional Segregation',
    description: 'Primary spermatocytes complete Metaphase I and Anaphase I. Unlike oocytes, cytokinesis is completely SYMMETRIC, dividing the cytoplasm equally into two secondary spermatocytes connected by a cytoplasmic bridge.',
    keyStructures: ['Symmetric Meiotic Spindle', 'Equally Segregated Homologs', 'Symmetric Cleavage Furrow'],
    whyItMatters: 'Reduces ploidy from 2n to n while producing two viable, equivalent daughter germ cells.',
    molecularMilestone: 'Cleavage of arm REC8 cohesin by separase; centromeric REC8 protected by Sgo1-PP2A.',
    anatomicalLocation: 'Seminiferous Tubule (Middle Adluminal Layer)',
    humanAgeTimeframe: 'Rapid Division (~7–8 Hours)'
  },
  SECONDARY_SPERMATOCYTE: {
    stage: 'SECONDARY_SPERMATOCYTE',
    title: 'Secondary Spermatocytes',
    subtitle: 'Transient Haploid Intermediates (n=23, 2C)',
    description: 'Short-lived haploid cells containing 23 duplicated chromosomes. Secondary spermatocytes spend only a few hours in interkinesis (strictly no DNA replication) before assembling Meiosis II spindles.',
    keyStructures: ['Two Secondary Spermatocytes', 'Haploid 23 Replicated Chromosomes', 'Cytoplasmic Bridge Connection'],
    whyItMatters: 'Immediate stepping stone to equational division without pausing.',
    molecularMilestone: 'Rapid reactivation of CDK1-Cyclin B driving immediate entry into Meiosis II.',
    anatomicalLocation: 'Seminiferous Tubule (Inner Adluminal Layer)',
    humanAgeTimeframe: 'Duration: ~8 Hours'
  },
  MEIOSIS_II_SPERMATOCYTE: {
    stage: 'MEIOSIS_II_SPERMATOCYTE',
    title: 'Secondary Spermatocyte Division (Meiosis II)',
    subtitle: 'Equational Cleavage Producing 4 Spermatids',
    description: 'Secondary spermatocytes execute Metaphase II and Anaphase II. Centromeric REC8 cohesin is cleaved, and sister chromatids segregate equational. Symmetric cytokinesis yields four haploid round spermatids from the original primary spermatocyte.',
    keyStructures: ['Four Round Spermatids Cohort', '23 Single Chromatids per Cell', 'Intercellular Syncytial Bridges'],
    whyItMatters: 'Produces 4 viable haploid gamete precursors (unlike female meiosis which yields 1 oocyte and 2 polar bodies).',
    molecularMilestone: 'Cleavage of centromeric REC8 by separase upon APC/C activation.',
    anatomicalLocation: 'Seminiferous Tubule (Inner Adluminal Layer)',
    humanAgeTimeframe: 'Duration: ~8 Hours'
  },
  ROUND_SPERMATID: {
    stage: 'ROUND_SPERMATID',
    title: 'Round Spermatids (Post-Meiotic Haploid)',
    subtitle: 'Spherical Cells Before Morphological Metamorphosis',
    description: 'Haploid, spherical germ cells with standard eukaryotic organelles and an active Golgi complex. They possess 23 single chromosomes (1C DNA) and are ready to undergo spermiogenesis without further cell division.',
    keyStructures: ['Round Spherical Nucleus', 'Active Golgi Apparatus', 'Proximal & Distal Centrioles', 'Mitochondrial Cloud'],
    whyItMatters: 'The starting material for the most dramatic cytological metamorphosis in mammalian biology: spermiogenesis.',
    molecularMilestone: 'Expression of spermiogenesis-specific structural genes (protamines, outer dense fiber proteins).',
    anatomicalLocation: 'Seminiferous Tubule (Adluminal Crypts of Sertoli Cells)',
    humanAgeTimeframe: 'Day 26–32 of 64-Day Cycle'
  },
  SPERMIOGENESIS_ELONGATION: {
    stage: 'SPERMIOGENESIS_ELONGATION',
    title: 'Spermiogenesis: Elongation & Axoneme Assembly',
    subtitle: 'Acrosome Capping & Flagellar Biogenesis',
    description: 'The Golgi apparatus produces proacrosomal granules that coalesce into the acrosomal cap over the nucleus. The distal centriole nucleates the 9+2 axoneme flagellum. The nucleus elongates, and mitochondria migrate toward the proximal flagellum.',
    keyStructures: ['Spreading Acrosomal Cap', '9+2 Doublet Axoneme', 'Outer Dense Fibers', 'Manchette Microtubule Cage'],
    whyItMatters: 'Builds the propulsion motor (flagellum) and the enzymatic drill (acrosome) needed to penetrate the egg coat.',
    molecularMilestone: 'Intra-flagellar transport (IFT) complexes assemble the axoneme; manchette microfilaments shape the nucleus.',
    anatomicalLocation: 'Sertoli Cell Deep Apical Pockets',
    humanAgeTimeframe: 'Day 32–48 of 64-Day Cycle'
  },
  PROTAMINATION_TRANSITION: {
    stage: 'PROTAMINATION_TRANSITION',
    title: 'Epigenetic Protamination & Nuclear Condensation',
    subtitle: 'Histone-to-Protamine Transition (Toroidal DNA Packaging)',
    description: 'Histones are hyperacetylated and degraded. Transition nuclear proteins (TNP1/2) temporarily bind DNA, followed by replacement with Protamines (PRM1/2). Protamines crosslink via disulfide bonds, condensing chromatin into an inert crystalline toroidal state 6x denser than mitosis.',
    keyStructures: ['Crystalline Condensed Chromatin', 'Protamine Toroids', 'Mitochondrial Spiral Midpiece', 'Extruding Residual Body'],
    whyItMatters: 'Compacts the paternal genome to fit inside a streamlined hydrodynamic head and protects DNA from oxidative damage.',
    molecularMilestone: 'In humans, 85–95% of histones are replaced by protamines; 5–15% remain at developmental promoters.',
    anatomicalLocation: 'Sertoli Cell Apical Border',
    humanAgeTimeframe: 'Day 48–60 of 64-Day Cycle'
  },
  SPERMATOZOON_RELEASE: {
    stage: 'SPERMATOZOON_RELEASE',
    title: 'Spermiation & Mature Spermatozoon',
    subtitle: 'Cytoplasm Elimination & Release into Tubule Lumen',
    description: 'Surplus cytoplasm and organelles are pinched off as a residual body and phagocytosed by Sertoli cells. The mature spermatozoon is released into the seminiferous tubule lumen (spermiation). It then travels to the epididymis for a 10–14 day maturation process.',
    keyStructures: ['Mature Sperm Head (~5 µm)', 'Mitochondrial Midpiece (~5 µm)', 'Principal Piece Flagellum (~45 µm)', 'Tubule Lumen Fluid'],
    whyItMatters: 'Concludes the 64-day spermatogenic cycle, launching ~100 million motile sperm per day into the male tract.',
    molecularMilestone: 'Disassembly of tubulobulbar complexes; acquisition of progressive motility in the epididymis.',
    anatomicalLocation: 'Seminiferous Tubule Lumen -> Rete Testis -> Epididymis',
    humanAgeTimeframe: 'Total Cycle: 64 ± 2 Days + 10–14 Days Epididymal Transit'
  }
};

// --- PHASE 4: REPRODUCTIVE ENTITY INSPECTION METADATA ---
export interface BiologicalEntityInspectionInfo {
  readonly id: string;
  readonly name: string;
  readonly location: string;
  readonly biologicalLevel: string;
  readonly function: string;
  readonly whyItMatters: string;
  readonly molecularComponents: string[];
}

export const ENTITY_INSPECTION_METADATA: Record<string, BiologicalEntityInspectionInfo> = {
  cell: {
    id: 'cell',
    name: 'Human Germline / Somatic Cell',
    location: 'Gonad / Somatic Tissue',
    biologicalLevel: 'Level 5 — Cellular Scale (~20 µm)',
    function: 'Executes regulated division programs (Mitosis for somatic maintenance; Meiosis for gametogenesis).',
    whyItMatters: 'Errors in meiotic division cause aneuploidies such as Trisomy 21 (Down syndrome), Turner syndrome, and spontaneous miscarriage.',
    molecularComponents: ['Plasma membrane bilayer', 'Cortical cytoskeleton', 'Cytoplasm', 'Spindle apparatus']
  },
  nucleus: {
    id: 'nucleus',
    name: 'Cell Nucleus & Nuclear Envelope',
    location: 'Cell Center (Interphase / Prophase I / Telophase)',
    biologicalLevel: 'Level 6 — Organelle Scale (~8 µm)',
    function: 'Encloses genomic DNA; during Prophase I, nuclear envelope anchors telomeres to form the meiotic bouquet.',
    whyItMatters: 'Nuclear envelope telomere clustering accelerates homologous chromosome alignment during Zygotene.',
    molecularComponents: ['Inner & outer nuclear membranes', 'SUN-KASH domain LINC complexes', 'Nuclear lamina']
  },
  bivalent: {
    id: 'bivalent',
    name: 'Homologous Bivalent / Tetrad',
    location: 'Meiosis I Spindle Equator',
    biologicalLevel: 'Level 7 — Chromosome Complex Scale (~4–6 µm)',
    function: 'Pair of homologous replicated chromosomes (one maternal, one paternal, totaling 4 chromatids) physically linked by chiasmata.',
    whyItMatters: 'Fundamental functional unit of Meiosis I; allows homologous genomes to be segregated to opposite poles.',
    molecularComponents: ['Maternal chromosome (2 sisters)', 'Paternal chromosome (2 sisters)', 'Synaptonemal complex remnants', 'Chiasmata']
  },
  synaptonemalComplex: {
    id: 'synaptonemalComplex',
    name: 'Tripartite Synaptonemal Complex (SC)',
    location: 'Between Homolog Axes (Zygotene/Pachytene)',
    biologicalLevel: 'Level 10 — Supramolecular Protein Scaffold (~100 nm width)',
    function: 'Proteinaceous ladder-like structure that zips homologous chromosomes together along their entire length during Prophase I.',
    whyItMatters: 'Provides the precise 100 nm physical spacing required for double-strand break repair into reciprocal crossovers.',
    molecularComponents: ['Lateral Elements: SYCP2, SYCP3', 'Transverse Filaments: SYCP1', 'Central Element: SYCE1, SYCE2, TEX12']
  },
  chiasma: {
    id: 'chiasma',
    name: 'Chiasma (Physical Genetic Crossover Point)',
    location: 'Non-Sister Chromatid Junction (Diplotene to Metaphase I)',
    biologicalLevel: 'Level 10 — Recombination Domain (~50–100 nm)',
    function: 'X-shaped cytological manifestation of a reciprocal crossover event between non-sister chromatids.',
    whyItMatters: 'Generates mechanical tension on the Meiosis I spindle, preventing chromosome missegregation and aneuploidy.',
    molecularComponents: ['Crossed DNA strands (resolved dHJ)', 'REC8 cohesin distal to chiasma', 'Histone octamers']
  },
  meioticKinetochore: {
    id: 'meioticKinetochore',
    name: 'Meiotic Kinetochore Complex',
    location: 'Centromeric Region of Homologs',
    biologicalLevel: 'Level 9 — Supramolecular Protein Machine (~100–300 nm)',
    function: 'In Meiosis I, sister kinetochores co-orient toward the same pole; in Meiosis II, they bi-orient toward opposite poles.',
    whyItMatters: 'Monopolar attachment in Meiosis I ensures whole replicated homologs segregate without premature sister separation.',
    molecularComponents: ['Inner Plate: CCAN, CENP-C', 'Outer Plate: KMN Network, Ndc80', 'Meiotic Clamps: Monopolin / Mam1', 'Mad2, Sgo1-PP2A']
  },
  chromosome: {
    id: 'chromosome',
    name: 'Chromosome (Replicated or Single)',
    location: 'Nuclear / Spindle Space',
    biologicalLevel: 'Level 7 — Chromosome Scale (~2–6 µm)',
    function: 'Packages genomic DNA into structural chromatin cylinders for segregation.',
    whyItMatters: 'Must be segregated with 100% fidelity to maintain diploid or haploid gene dosage.',
    molecularComponents: ['DNA', 'Histones', 'Condensins', 'Cohesins (REC8 / Rad21)']
  },
  chromatid: {
    id: 'chromatid',
    name: 'Chromatid (Non-recombinant or Recombinant)',
    location: 'Chromosomal Arm',
    biologicalLevel: 'Level 8 — Chromatid Scale (~1 µm)',
    function: 'Individual DNA molecule; in meiosis, non-sister chromatids exchange segments during crossing-over.',
    whyItMatters: 'Recombinant chromatids carry novel combinations of maternal and paternal alleles.',
    molecularComponents: ['Chromatin loops', 'Recombination junctions', 'Telomeres']
  },
  centromere: {
    id: 'centromere',
    name: 'Centromere & Cohesin Protection Domain',
    location: 'Primary Constriction',
    biologicalLevel: 'Level 8 — Sub-chromosomal Domain (~500 nm)',
    function: 'Directs kinetochore assembly; in Meiosis I, recruits Shugoshin-1 (Sgo1) to shield centromeric REC8 from separase.',
    whyItMatters: 'Loss of Sgo1 causes premature sister chromatid separation in Anaphase I, causing catastrophic non-disjunction.',
    molecularComponents: ['CENP-A nucleosomes', 'Shugoshin-1 (Sgo1)', 'Protein Phosphatase 2A (PP2A)', 'REC8 cohesin rings']
  },
  spindle: {
    id: 'spindle',
    name: 'Meiotic / Mitotic Spindle Apparatus',
    location: 'Intracellular Matrix',
    biologicalLevel: 'Level 6 — Macromolecular Machine (~20 µm)',
    function: 'Coordinates chromosome alignment and mechanical segregation via microtubule polymer dynamics.',
    whyItMatters: 'Spindle defects lead directly to meiotic non-disjunction and gamete inviability.',
    molecularComponents: ['alpha/beta-Tubulin', 'Kinesin-5', 'Dynein', 'Centrosomes / Acentrosomal MTOCs']
  },
  contractileRing: {
    id: 'contractileRing',
    name: 'Actomyosin Contractile Ring',
    location: 'Equatorial Cortex',
    biologicalLevel: 'Level 6 — Cytoskeletal Machine',
    function: 'Constricts to divide cytoplasm. In male meiosis, division is symmetric; in female meiosis, division is extremely asymmetric.',
    whyItMatters: 'Asymmetric cytokinesis in oogenesis preserves maternal cytoplasm and nutrients for the developing embryo.',
    molecularComponents: ['F-Actin', 'Myosin II', 'Anillin', 'RhoA GTPase']
  },
  haploidGamete: {
    id: 'haploidGamete',
    name: 'Haploid Gamete Product',
    location: 'Post-Meiotic Compartment',
    biologicalLevel: 'Level 5 — Cellular Scale',
    function: 'Specialized haploid germ cell carrying 23 unique chromosomes (1C DNA) designed for fertilization.',
    whyItMatters: 'Merges with partner gamete during fertilization to restore diploidy with unique genetic variation.',
    molecularComponents: ['Haploid genome (23 chromosomes)', 'Nuclear envelope', 'Haploid cytoplasm']
  },

  // --- PHASE 4 REPRODUCTIVE STRUCTURES ---
  ovarianCortex: {
    id: 'ovarianCortex',
    name: 'Ovarian Cortex & Follicular Stroma',
    location: 'Outer Ovarian Shell',
    biologicalLevel: 'Level 3 — Tissue Architecture (~1–2 cm)',
    function: 'Collagen-rich stroma that embeds the lifelong resting pool of primordial follicles and hosts growing follicular cohorts.',
    whyItMatters: 'Provides the biophysical rigidity and local paracrine factors regulating primordial follicle dormancy vs. activation.',
    molecularComponents: ['Collagen types I and III', 'Fibroblasts', 'Primordial Follicles', 'Stromal blood vessels']
  },
  primordialFollicle: {
    id: 'primordialFollicle',
    name: 'Primordial Follicle (Resting Niche)',
    location: 'Superficial Ovarian Cortex',
    biologicalLevel: 'Level 4 — Functional Somatic-Germline Unit (~35 µm)',
    function: 'Encloses a primary oocyte arrested in dictyate stage within a single layer of flattened pre-granulosa somatic cells.',
    whyItMatters: 'The fundamental ovarian reserve unit. At birth ~1–2 million exist; at menopause exhaustion triggers reproductive senescence.',
    molecularComponents: ['Dictyate Primary Oocyte', 'Flattened Pre-granulosa cells', 'Basement membrane']
  },
  preovulatoryFollicle: {
    id: 'preovulatoryFollicle',
    name: 'Preovulatory Graafian Follicle',
    location: 'Ovarian Cortex / Surface',
    biologicalLevel: 'Level 4 — Micro-Organ Unit (~20 mm)',
    function: 'Mature follicle housing the fully grown oocyte, massive estrogen-rich antrum, theca cells, and cumulus oophorus.',
    whyItMatters: 'Responds to the pituitary LH surge by rupturing during ovulation and releasing the oocyte into the fallopian tube.',
    molecularComponents: ['Theca interna/externa', 'Mural granulosa', 'Antrum fluid', 'Cumulus cells', 'Zona pellucida', 'Oocyte']
  },
  cumulusOophorus: {
    id: 'cumulusOophorus',
    name: 'Cumulus Oophorus & Corona Radiata',
    location: 'Eccentric mound inside Antral Follicle',
    biologicalLevel: 'Level 4 — Specialized Somatic Mantle',
    function: 'Specialized granulosa cells immediately surrounding the oocyte; send transzonal projections (TZPs) to supply nutrients and cGMP.',
    whyItMatters: 'Directly mediates the LH surge meiotic resumption cascade by shutting down cGMP transfer.',
    molecularComponents: ['Granulosa cells', 'Hyaluronic acid matrix', 'Connexin-37 gap junctions', 'NPR2 guanylyl cyclase']
  },
  zonaPellucida: {
    id: 'zonaPellucida',
    name: 'Zona Pellucida Glycoprotein Matrix',
    location: 'Perivitelline Space Envelope (~13 µm thick)',
    biologicalLevel: 'Level 4 — Extracellular Coat',
    function: 'Porous extracellular matrix composed of four glycoproteins (ZP1, ZP2, ZP3, ZP4) surrounding the oocyte and early embryo.',
    whyItMatters: 'Mediates species-specific sperm binding, triggers the acrosome reaction, and hardens post-fertilization to prevent polyspermy.',
    molecularComponents: ['ZP1 (crosslinker)', 'ZP2 (primary cleavage receptor)', 'ZP3 (sperm docking)', 'ZP4']
  },
  firstPolarBody: {
    id: 'firstPolarBody',
    name: 'First Polar Body (PB1)',
    location: 'Perivitelline Space (beneath Zona Pellucida)',
    biologicalLevel: 'Level 5 — Micro-Cellular Byproduct (~10 µm)',
    function: 'Small byproduct cell containing 23 duplicated homologous chromosomes extruded during Asymmetric Cytokinesis I.',
    whyItMatters: 'Discards 23 pairs of duplicated chromosomes with negligible cytoplasm, preserving egg reserves for the embryo.',
    molecularComponents: ['23 Replicated Chromosomes (46 chromatids, 2C)', 'Minimal cytoplasm', 'Extruded plasma membrane']
  },
  secondPolarBody: {
    id: 'secondPolarBody',
    name: 'Second Polar Body (PB2)',
    location: 'Perivitelline Space adjacent to PB1',
    biologicalLevel: 'Level 5 — Micro-Cellular Byproduct (~8 µm)',
    function: 'Tiny byproduct cell containing 23 single chromatids extruded upon sperm-induced completion of Meiosis II.',
    whyItMatters: 'Discards 23 excess single chromatids upon fertilization, completing the reduction to a 1C haploid maternal genome.',
    molecularComponents: ['23 Single Chromatids (1C DNA)', 'Minimal cytoplasm']
  },
  femalePronucleus: {
    id: 'femalePronucleus',
    name: 'Female Pronucleus (Maternal Genome)',
    location: 'Fertilized Zygote Ooplasm',
    biologicalLevel: 'Level 6 — Haploid Nucleus (~25 µm)',
    function: 'Haploid nuclear envelope formed around the 23 maternal single-chromatid chromosomes following Meiosis II completion.',
    whyItMatters: 'Reconstitutes the maternal genome in an interphase state awaiting first mitotic replication alongside the male pronucleus.',
    molecularComponents: ['Maternal chromatin (23 chromosomes, 1C)', 'Nuclear lamina', 'Nuclear pore complexes']
  },
  malePronucleus: {
    id: 'malePronucleus',
    name: 'Male Pronucleus (Paternal Genome)',
    location: 'Fertilized Zygote Ooplasm',
    biologicalLevel: 'Level 6 — Haploid Nucleus (~30 µm)',
    function: 'Haploid nucleus formed by decondensation of the sperm head after maternal cytoplasmic factors replace protamines with histones.',
    whyItMatters: 'Provides the paternal genomic contribution and the sperm-derived centriole that organizes the first mitotic spindle.',
    molecularComponents: ['Paternal chromatin (23 chromosomes, 1C)', 'Maternal histones (H3, H4)', 'Nuclear envelope']
  },
  calciumOscillation: {
    id: 'calciumOscillation',
    name: 'Intracellular Calcium Oscillations',
    location: 'Zygotic Cytosol & Endoplasmic Reticulum',
    biologicalLevel: 'Level 11 — Biochemical Signal Dynamics',
    function: 'Repetitive spikes of free cytosolic Ca2+ triggered by sperm-delivered Phospholipase C-zeta (PLCζ) at 10–20 minute intervals.',
    whyItMatters: 'Activates CaMKIIγ to destroy Emi2, releasing APC/C to complete Meiosis II, and triggers cortical granule exocytosis.',
    molecularComponents: ['PLC-zeta (sperm)', 'IP3 Receptor 1 (ER)', 'Ca2+ ions', 'CaMKII-gamma']
  },
  seminiferousTubule: {
    id: 'seminiferousTubule',
    name: 'Seminiferous Tubule & Epithelium',
    location: 'Testicular Lobules (Testis)',
    biologicalLevel: 'Level 3 — Tissue Architecture (~200 µm diameter)',
    function: 'Convoluted loop tubule where continuous human spermatogenesis takes place over a 64-day cycle.',
    whyItMatters: 'The exclusive biological factory producing ~100 million mature spermatozoa daily throughout adult male life.',
    molecularComponents: ['Peritubular myoid cells', 'Basement membrane', 'Sertoli cells', 'Germ cell cohorts']
  },
  sertoliCell: {
    id: 'sertoliCell',
    name: 'Sertoli Somatic Nurse Cell',
    location: 'Seminiferous Epithelium (Basal to Lumen)',
    biologicalLevel: 'Level 5 — Somatic Nurse Cell (~80 µm tall)',
    function: 'Extends from basal lamina to lumen, nurturing developing germ cells, forming the blood-testis barrier, and phagocytosing residual bodies.',
    whyItMatters: 'Essential for spermatogenesis; each Sertoli cell can support only a fixed number of developing germ cells.',
    molecularComponents: ['Claudin-11 tight junctions', 'Androgen Binding Protein (ABP)', 'FSH receptors', 'F-actin cytoskeleton']
  },
  bloodTestisBarrier: {
    id: 'bloodTestisBarrier',
    name: 'Blood-Testis Barrier (BTB)',
    location: 'Between Adjacent Sertoli Cells',
    biologicalLevel: 'Level 10 — Specialized Junction Complex',
    function: 'Tight junctions (claudin-11, occludin) dividing the seminiferous epithelium into basal and adluminal compartments.',
    whyItMatters: 'Shields post-mitotic meiotic cells (which express novel meiotic neo-antigens) from systemic autoimmune destruction.',
    molecularComponents: ['Claudin-11', 'Occludin', 'JAM-A', 'Zonula Occludens-1 (ZO-1)']
  },
  spermHeadAcrosome: {
    id: 'spermHeadAcrosome',
    name: 'Sperm Head & Acrosome Cap',
    location: 'Anterior Spermatozoon (~5 µm)',
    biologicalLevel: 'Level 5 — Specialized Cellular Sub-domain',
    function: 'Membrane-bound cap derived from Golgi apparatus packaging proteolytic enzymes (hyaluronidase, acrosin) over crystalline DNA.',
    whyItMatters: 'Enables sperm to digest a path through the cumulus matrix and zona pellucida to fuse with the oolemma.',
    molecularComponents: ['Acrosin', 'Hyaluronidase', 'Crystalline Protamine-DNA', 'IZUMO1 fusion protein']
  },
  spermMidpiece: {
    id: 'spermMidpiece',
    name: 'Sperm Midpiece & Mitochondrial Sheath',
    location: 'Directly posterior to neck (~5 µm length)',
    biologicalLevel: 'Level 5 — Metabolic Engine Sub-domain',
    function: 'Helical sheath of tightly packed mitochondria wrapped around the proximal axoneme.',
    whyItMatters: 'Produces ATP through oxidative phosphorylation to power flagellar beating and progressive motility.',
    molecularComponents: ['Mitochondrial spiral (75–80 mitochondria)', 'Outer Dense Fibers (ODF)', 'Axoneme']
  },
  spermAxoneme: {
    id: 'spermAxoneme',
    name: 'Flagellar Axoneme (9+2 Microtubule Motor)',
    location: 'Principal Piece of Sperm Tail (~45 µm)',
    biologicalLevel: 'Level 10 — Macromolecular Motor Complex',
    function: 'Classic 9 doublet + 2 central singlet microtubule arrangement driven by dynein motor arms, producing sinusoidal bending waves.',
    whyItMatters: 'Powers forward progressive motility required to swim from vagina through cervix and uterus to the Fallopian ampulla.',
    molecularComponents: ['alpha/beta-Tubulin doublets', 'Axonemal Dynein ATPases', 'Nexin links', 'Fibrous sheath']
  }
};

/**
 * AUTHORITATIVE 9-AXIS REPRODUCTIVE COMPARISON MATRIX
 * Human Oogenesis vs. Human Spermatogenesis
 */
export interface ReproductiveComparisonAxis {
  axis: string;
  oogenesis: string;
  spermatogenesis: string;
  significance: string;
}

export const OOGENESIS_VS_SPERMATOGENESIS_COMPARISON: ReproductiveComparisonAxis[] = [
  {
    axis: '1. Biological Origin & Onset',
    oogenesis: 'Prenatal: Starts in fetal ovary (week 11–12 gestation). Oogonial mitosis ceases before birth; pool of ~1–2 million is finite.',
    spermatogenesis: 'Pubertal: Initiates at puberty (~age 12–14) and continues continuously throughout adult life from self-renewing stem cells.',
    significance: 'Females have a non-renewable biological clock; males produce new germ cells continuously for decades.'
  },
  {
    axis: '2. Meiotic Continuity & Arrests',
    oogenesis: 'Discontinuous with TWO prolonged arrests: 1) Dictyate arrest in Prophase I (12–50 years); 2) Metaphase II arrest (until fertilization).',
    spermatogenesis: 'Completely continuous without prolonged arrest: once a spermatogonium commits, meiosis proceeds smoothly in ~24 days.',
    significance: 'Multi-decade dictyate arrest causes cohesin decay, predisposing older eggs to aneuploid non-disjunction.'
  },
  {
    axis: '3. Cytokinetic Division Symmetry',
    oogenesis: 'Extreme ASYMMETRY: Both Meiosis I and II extrude tiny polar bodies (PB1, PB2), preserving >95% cytoplasm in the egg.',
    spermatogenesis: 'Complete SYMMETRY: Cytoplasm is divided equally; cells remain linked by syncytial cytoplasmic bridges.',
    significance: 'Oogenesis concentrates all maternal ribosomes, mitochondria, and nutrients into a single egg for early embryogenesis.'
  },
  {
    axis: '4. Functional Gametes per Primary Cell',
    oogenesis: 'ONE functional ovum (plus 2–3 non-functional polar bodies that degenerate).',
    spermatogenesis: 'FOUR functional spermatozoa from every primary spermatocyte.',
    significance: 'Reflects reproductive strategy: quality/resource concentration in female vs. massive numerical output in male.'
  },
  {
    axis: '5. Total Timeline & Production Rate',
    oogenesis: '12 to 50 years to complete; approximately 400–500 oocytes ovulated over a female lifetime (~1 per 28 days).',
    spermatogenesis: '64 ± 2 days per cycle; continuous production yielding ~100 million spermatozoa daily (~1,000 per heartbeat).',
    significance: 'Massive numerical difference necessary to overcome attrition during sperm transport through female tract.'
  },
  {
    axis: '6. Spindle Pole Architecture',
    oogenesis: 'ACENTROSOMAL: Centrioles are eliminated in fetal ovary. Spindle is assembled via Ran-GTP/Aurora A and cortical actin.',
    spermatogenesis: 'CENTROSOMAL: Spindles possess canonical centrioles; the sperm retains a centriole to deliver to the zygote.',
    significance: 'Paternal inheritance provides the zygote its first functional centrosome; egg provides all mitochondria.'
  },
  {
    axis: '7. Meiotic Completion Trigger',
    oogenesis: 'Conditional on FERTILIZATION: Secondary oocyte never completes Meiosis II unless activated by sperm PLC-zeta.',
    spermatogenesis: 'Autonomous: Meiosis I and II complete spontaneously inside the seminiferous epithelium without external cues.',
    significance: 'Prevents wasteful completion of second meiotic division in unfertilized eggs.'
  },
  {
    axis: '8. Chromatin & Epigenetic Packaging',
    oogenesis: 'Standard histone octamer packaging; transcriptionally active GV; preserves maternal methylation imprints.',
    spermatogenesis: 'Histones are 85–95% replaced by PROTAMINES into crystalline toroids; 5–15% histones retained at developmental promoters.',
    significance: 'Protamination condenses sperm nucleus 6x denser than somatic nuclei to fit inside a hydrodynamic head.'
  },
  {
    axis: '9. Anatomical Niche & Immunoprivilege',
    oogenesis: 'Ovarian follicle: Avascular granulosa layer enclosed by theca; no specialized tight-junction immune barrier needed.',
    spermatogenesis: 'Seminiferous tubule: Blood-Testis Barrier (Claudin-11 tight junctions) isolates haploid cells from autoimmune attack.',
    significance: 'Sperm express novel post-meiotic surface antigens that would trigger catastrophic autoimmune orchitis if exposed to blood.'
  }
];

/**
 * SCIENTIFIC EVIDENCE & PROVENANCE REGISTRY
 * Authoritative citations, confidence ratings, and model organism derivations
 */
export const EVIDENCE_PROVENANCE_REGISTRY: Record<string, EvidenceProvenanceRecord> = {
  DICTYATE_ARREST_COHESIN_DECAY: {
    claimId: 'EVID_01',
    topic: 'Dictyate Arrest & Age-Related Cohesin Deterioration',
    confidence: 'CONFIRMED',
    species: 'HUMAN_DIRECT',
    description: 'Human primary oocytes arrest in diplotene (dictyate) for up to 50 years. Age-related deterioration of REC8 cohesin rings causes premature chiasma resolution and aneuploidy.',
    citation: 'Chiang et al., 2010 (Curr Biol); Herbert et al., 2015 (Nat Rev Mol Cell Biol); Webster & Schuh, 2017 (Science).'
  },
  OOCYTE_ACENTROSOMAL_SPINDLE: {
    claimId: 'EVID_02',
    topic: 'Acentrosomal Spindle Assembly in Human Oocytes',
    confidence: 'CONFIRMED',
    species: 'HUMAN_DIRECT',
    description: 'Human oocytes naturally eliminate centrioles prenatally. Meiotic spindle bipolarity is assembled without centrosomes via chromatin-driven Ran-GTP and Aurora A gradients.',
    citation: 'Schuh & Ellenberg, 2007 (Cell); Holubcova et al., 2015 (Science); Clift & Schuh, 2013 (Nat Rev Mol Cell Biol).'
  },
  LH_SURGE_PARACRINE_CASCADE: {
    claimId: 'EVID_03',
    topic: 'CNP / NPR2 / cGMP / PDE3A Meiotic Resumption Circuit',
    confidence: 'STRONGLY_SUPPORTED',
    species: 'HUMAN_DIRECT',
    description: 'LH binds mural granulosa LHCGR, causing EGF-like signaling that inactivates cumulus NPR2, stopping cGMP diffusion into the oocyte and disinhibiting PDE3A.',
    citation: 'Conti et al., 2012 (Nat Rev Mol Cell Biol); Zhang et al., 2010 (Science); Jaffe & Egbert, 2017 (Physiol Rev).'
  },
  PLC_ZETA_CALCIUM_OSCILLATIONS: {
    claimId: 'EVID_04',
    topic: 'Sperm-Derived PLC-Zeta & Oocyte Activation',
    confidence: 'CONFIRMED',
    species: 'HUMAN_DIRECT',
    description: 'Sperm delivers soluble Phospholipase C-zeta (PLCζ) upon gamete fusion, generating repetitive IP3-dependent Ca2+ oscillations that trigger Emi2 degradation and Meiosis II exit.',
    citation: 'Saunders et al., 2002 (Development); Swann et al., 2006 (Semin Cell Dev Biol); Nomikos et al., 2017 (Hum Reprod Update).'
  },
  HUMAN_SPERMATOGENESIS_64DAY_CYCLE: {
    claimId: 'EVID_05',
    topic: '64-Day Spermatogenic Cycle & Asynchronous Epithelium',
    confidence: 'CONFIRMED',
    species: 'HUMAN_DIRECT',
    description: 'A complete spermatogenic cycle in human testes requires 64 ± 2 days, plus 10–14 days for epididymal transit. Organized into six distinct cellular associations.',
    citation: 'Clermont, 1963 (Am J Anat); Heller & Clermont, 1964 (Recent Prog Horm Res); Amann, 2008 (J Androl).'
  },
  BLOOD_TESTIS_BARRIER_CLAUDIN11: {
    claimId: 'EVID_06',
    topic: 'Blood-Testis Barrier & Claudin-11 Tight Junctions',
    confidence: 'CONFIRMED',
    species: 'HUMAN_DIRECT',
    description: 'Adjacent Sertoli cells form specialized tight junctions (Claudin-11, occludin) dividing the epithelium into basal and adluminal compartments, shielding meiotic neo-antigens.',
    citation: 'Gow et al., 1999 (Cell); Mital et al., 2011 (Biol Reprod); Cheng & Mruk, 2012 (Physiol Rev).'
  },
  PROTAMINE_HISTONE_RETENTION: {
    claimId: 'EVID_07',
    topic: 'Human Protamination & 5–15% Histone Retention',
    confidence: 'CONFIRMED',
    species: 'HUMAN_DIRECT',
    description: 'During spermiogenesis, 85–95% of histones are replaced by protamines (PRM1/2). 5–15% of histones are selectively retained at developmental promoter genes.',
    citation: 'Hammoud et al., 2009 (Nature); Brykczynska et al., 2010 (Nat Struct Mol Biol); Carrell, 2012 (Nat Rev Urol).'
  }
};

/**
 * AUTHORITATIVE COMPARISON MATRIX: MITOSIS VS. MEIOSIS I
 */
export interface ComparisonAxis {
  axis: string;
  mitosis: string;
  meiosis1: string;
  significance: string;
}

export const MITOSIS_VS_MEIOSIS_COMPARISON: ComparisonAxis[] = [
  {
    axis: 'Homolog Pairing & Synapsis',
    mitosis: 'None. Homologous chromosomes act entirely independently.',
    meiosis1: 'Extensive. All 46 chromosomes pair into 23 Bivalents linked by the Synaptonemal Complex.',
    significance: 'Enables homologous chromosome interaction and bivalent-level segregation.'
  },
  {
    axis: 'Crossing-Over & Recombination',
    mitosis: 'Rare accidental mitotic recombination; suppressive repair favored.',
    meiosis1: 'Programmed and obligate (at least 1–3 crossovers per chromosome pair).',
    significance: 'Generates millions of novel genetic allele combinations.'
  },
  {
    axis: 'Kinetochore Spindle Orientation',
    mitosis: 'BIPOLAR (Amphitelic): Sister kinetochores face opposite spindle poles.',
    meiosis1: 'MONOPOLAR (Syntelic Co-orientation): Sister kinetochores face the same spindle pole.',
    significance: 'Ensures whole replicated chromosomes move to one pole instead of splitting.'
  },
  {
    axis: 'Anaphase Segregation Target',
    mitosis: 'Sister chromatids separate. 46 replicated chromosomes split into 92 daughter chromosomes.',
    meiosis1: 'Homologous chromosomes separate. Sister chromatids remain bound together!',
    significance: 'Reductional division: ploidy decreases from diploid (2n) to haploid (n).'
  },
  {
    axis: 'Cohesin Cleavage Pattern',
    mitosis: 'All centromeric and arm cohesin cleaved synchronously in one step.',
    meiosis1: 'Two-step release: Arm REC8 cohesin cleaved, while centromeric REC8 is protected by Sgo1-PP2A.',
    significance: 'Preserves sister chromatid cohesion through Meiosis I until Meiosis II.'
  },
  {
    axis: 'Genetic & Ploidy Outcome',
    mitosis: 'Two genetically identical diploid daughter cells (2n = 46, 2C).',
    meiosis1: 'Two haploid cells (n = 23, 2C) with recombinant chromosomes, leading to 4 haploid gametes (n = 23, 1C).',
    significance: 'Maintains genome constancy in soma; generates diversity and halves ploidy in germline.'
  }
];
