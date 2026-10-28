/**
 * WHAT-IF EXPERIMENTAL LAB SCENARIO SPECIFICATION (PHASE 5)
 * 
 * Provides a structured experimental laboratory for simulating controlled perturbations,
 * molecular defects, and failure states across all four biological processes.
 */

import type { BiologicalProcess, FailureScenario, SimulationPhase } from './types.ts';

export interface WhatIfScenarioInfo {
  readonly id: string;
  readonly scenarioKey: FailureScenario;
  readonly process: BiologicalProcess;
  readonly title: string;
  readonly subtitle: string;
  readonly affectedMolecule: string;
  readonly baselinePhase: SimulationPhase;
  readonly hypothesis: string;
  readonly perturbationDescription: string;
  readonly observedConsequence: string;
  readonly clinicalRelevance: string;
  readonly scientificExplanation: string;
  readonly severity: 'HIGH' | 'CATASTROPHIC' | 'PATHOLOGICAL';
}

export const WHAT_IF_SCENARIOS: WhatIfScenarioInfo[] = [
  // 1. MITOSIS SCENARIOS
  {
    id: 'scen-sac-bypass',
    scenarioKey: 'SAC_INHIBITED_NOCODAZOLE',
    process: 'MITOSIS',
    title: 'Spindle Assembly Checkpoint (SAC) Inactivation',
    subtitle: 'Bypassing Mitotic Arrest with Unattached Kinetochores',
    affectedMolecule: 'Mad2 / BubR1 / MCC Complex',
    baselinePhase: 'PROMETAPHASE',
    hypothesis: 'If Mad2 is inhibited, the cell will prematurely enter Anaphase despite unattached kinetochores.',
    perturbationDescription: 'Mitotic Checkpoint Complex (MCC) is disabled; APC/C-Cdc20 is constitutively active even with unattached kinetochores.',
    observedConsequence: 'Premature cohesin cleavage occurs while chromosomes are still congressionally misaligned. Massive lagging chromosomes and aneuploid daughter cells.',
    clinicalRelevance: 'Hallmark of chromosomal instability (CIN) in solid malignant tumors (e.g. colorectal carcinomas).',
    scientificExplanation: 'The SAC normally blocks APC/C by generating MCC at unattached kinetochores. Without MCC, securin and Cyclin B are degraded immediately, precipitating catastrophic chromosome breakage.',
    severity: 'CATASTROPHIC'
  },
  {
    id: 'scen-precocious-cohesin',
    scenarioKey: 'PREMATURE_COHESIN_CLEAVAGE',
    process: 'MITOSIS',
    title: 'Precocious Cohesin Cleavage',
    subtitle: 'Premature Arm and Centromere Separation in Prophase',
    affectedMolecule: 'Separase / Rad21 / Cohesin Rings',
    baselinePhase: 'PROPHASE',
    hypothesis: 'Premature activation of separase will destroy cohesion before spindle assembly, preventing equatorial alignment.',
    perturbationDescription: 'Cohesin rings (Rad21/Scc1) are cleaved in early Prophase before chromosomes can be captured by microtubules.',
    observedConsequence: 'Chromosomes drift apart as loose individual chromatids. The bipolar spindle forms but cannot establish bipolar tension, causing permanent mitotic arrest or multipolar chaos.',
    clinicalRelevance: 'Models Cornelia de Lange Syndrome and Roberts Syndrome (cohesinopathies) causing severe developmental malformations.',
    scientificExplanation: 'Sister chromatid cohesion is required to resist spindle pulling forces. Without cohesion, opposing kinetochores cannot generate amphotelic tension.',
    severity: 'CATASTROPHIC'
  },

  // 2. MEIOSIS SCENARIOS
  {
    id: 'scen-no-crossover',
    scenarioKey: 'RECOMBINATION_DEFICIENT_SPO11',
    process: 'MEIOSIS',
    title: 'Complete Crossover Failure (Asynapsis / Achiasmate)',
    subtitle: 'Failure of Homologous Recombination in Prophase I',
    affectedMolecule: 'SPO11 / MLH1-MLH3 Recombinases',
    baselinePhase: 'PACHYTENE',
    hypothesis: 'Without double-strand breaks and crossovers, homologous chromosomes cannot form chiasmata and will missegregate in Meiosis I.',
    perturbationDescription: 'SPO11 endonuclease is blocked, preventing programmed double-strand breaks; no reciprocal crossovers or chiasmata form.',
    observedConsequence: 'Bivalents fall apart into 46 univalents at Diplotene. In Metaphase I, univalents align haphazardly without tension, triggering high meiotic non-disjunction or apoptotic germ cell death.',
    clinicalRelevance: 'Direct cause of azoospermia (male sterility) and premature ovarian insufficiency (POI) in humans.',
    scientificExplanation: 'At least one physical chiasma per chromosome arm is mechanically required to link homologs so spindle tension can orient them to opposite poles.',
    severity: 'PATHOLOGICAL'
  },
  {
    id: 'scen-sgo1-loss',
    scenarioKey: 'SGO1_DEPLETION_PREMATURE_SEPARATION',
    process: 'MEIOSIS',
    title: 'Loss of Centromeric Shugoshin (Sgo1) Protection',
    subtitle: 'Precocious Sister Separation in Meiosis I',
    affectedMolecule: 'Shugoshin-1 (Sgo1) / PP2A Phosphatase',
    baselinePhase: 'ANAPHASE_I',
    hypothesis: 'Depleting Sgo1 will leave centromeric REC8 vulnerable to separase during Anaphase I, causing premature sister chromatid separation.',
    perturbationDescription: 'Sgo1-PP2A complex is absent from the centromeric domain during Meiosis I.',
    observedConsequence: 'In Anaphase I, separase cleaves BOTH arm and centromeric REC8. Sister chromatids split apart prematurely in Meiosis I, leaving no intact chromatid pairs for Meiosis II and generating rampant aneuploidy.',
    clinicalRelevance: 'Primary mechanism underlying age-related aneuploidies (e.g. maternal non-disjunction in Trisomy 21).',
    scientificExplanation: 'Sgo1 recruits PP2A to centromeres, opposing Polo-like kinase phosphorylation of REC8. Phosphorylated REC8 is cleaved by separase; unphosphorylated centromeric REC8 is protected.',
    severity: 'CATASTROPHIC'
  },

  // 3. OOGENESIS SCENARIOS
  {
    id: 'scen-dictyate-decay',
    scenarioKey: 'DICTYATE_ARREST_DISRUPTION',
    process: 'OOGENESIS',
    title: 'Age-Related Cohesin Deterioration in Dictyate Arrest',
    subtitle: 'Multi-Decade Oocyte Aging & Maternal Aneuploidy',
    affectedMolecule: 'REC8 / SMC1beta / Cohesin Complex',
    baselinePhase: 'DICTYATE_ARREST',
    hypothesis: 'Long-term dormant oocytes (age > 42) experience non-enzymatic loss of cohesin, leading to chiasma terminalization and chromosome missegregation.',
    perturbationDescription: 'Developmental age is advanced to 45 years; cohesin integrity drops below 45% of baseline levels.',
    observedConsequence: 'Homologs prematurely dissociate into univalents before the LH surge. Upon resumption, SAC is compromised, and aneuploid polar body segregation occurs (>45% aneuploidy).',
    clinicalRelevance: 'The biological foundation of the human maternal age effect: steep increases in Trisomy 21 (Down), Trisomy 18 (Edwards), and spontaneous miscarriage after age 35.',
    scientificExplanation: 'Cohesin is loaded exclusively during fetal life and is not replenished. Over decades, spontaneous hydrolysis degrades cohesin rings, allowing chiasmata to slip off chromosome ends.',
    severity: 'HIGH'
  },
  {
    id: 'scen-plcz-deficiency',
    scenarioKey: 'PLCZ_DEFICIENCY_FERTILIZATION_FAILURE',
    process: 'OOGENESIS',
    title: 'Sperm PLC-zeta Deficiency & Fertilization Failure',
    subtitle: 'Oocyte Remains Permanently Arrested in Metaphase II',
    affectedMolecule: 'Phospholipase C-zeta (PLCζ) / IP3 Receptor 1',
    baselinePhase: 'METAPHASE_II_ARREST',
    hypothesis: 'Sperm with mutant or absent PLCζ will fail to trigger cytosolic calcium oscillations, leaving the oocyte permanently arrested at MII.',
    perturbationDescription: 'Sperm enters the ooplasm but lacks catalytically active PLCζ. No IP3 is generated from PIP2 hydrolysis.',
    observedConsequence: 'Cytosolic [Ca2+] remains flat at baseline (<0.08 µM). Emi2 is never degraded. The oocyte fails to resume meiosis, never extrudes the second polar body (PB2), and undergoes apoptotic fragmentation.',
    clinicalRelevance: 'Cause of total fertilization failure in clinical Assisted Reproductive Technology (IVF/ICSI); successfully rescued by artificial oocyte activation (AOA) with calcium ionophores.',
    scientificExplanation: 'PLCζ is the sole physiological factor required to generate prolonged calcium oscillations in mammal oocytes. Ca2+ activates CaMKIIγ to destroy Emi2, releasing APC/C to complete Meiosis II.',
    severity: 'PATHOLOGICAL'
  },

  // 4. SPERMATOGENESIS SCENARIOS
  {
    id: 'scen-btb-leak',
    scenarioKey: 'BLOOD_TESTIS_BARRIER_DISRUPTION',
    process: 'SPERMATOGENESIS',
    title: 'Blood-Testis Barrier (BTB) Disruption',
    subtitle: 'Autoimmune Attack on Post-Meiotic Germ Cells',
    affectedMolecule: 'Claudin-11 / Occludin Tight Junctions',
    baselinePhase: 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE',
    hypothesis: 'Disrupting Claudin-11 tight junctions between Sertoli cells allows systemic antibodies to infiltrate the adluminal compartment, killing spermatocytes.',
    perturbationDescription: 'Claudin-11 tight junctions are degraded, collapsing the physical and immunological barrier between basal and adluminal compartments.',
    observedConsequence: 'Circulating IgG/IgM and cytotoxic T cells target novel meiotic and haploid neo-antigens, causing autoimmune orchitis, germ cell apoptosis, and severe non-obstructive azoospermia.',
    clinicalRelevance: 'Observed after testicular trauma, vasectomy reversals, or testicular torsion, resulting in anti-sperm antibody-mediated infertility.',
    scientificExplanation: 'Post-meiotic germ cells develop years after the neonatal immune system establishes self-tolerance. The BTB is mandatory to sequester immunogenic haploid cells from systemic surveillance.',
    severity: 'PATHOLOGICAL'
  },
  {
    id: 'scen-protamine-block',
    scenarioKey: 'BLOCKED_PROTAMINATION',
    process: 'SPERMATOGENESIS',
    title: 'Defective Histone-to-Protamine Transition',
    subtitle: 'Failure of Chromatin Compaction & Sperm Deformity',
    affectedMolecule: 'Protamines (PRM1 / PRM2) / Transition Proteins',
    baselinePhase: 'PROTAMINATION_TRANSITION',
    hypothesis: 'Failure to replace somatic histones with protamines results in abnormal round sperm heads, DNA fragmentation, and immotility.',
    perturbationDescription: 'Protamine synthesis or transition protein clearance is blocked; chromatin retains >60% somatic histones.',
    observedConsequence: 'Sperm nuclei fail to condense into crystalline toroids. Heads remain swollen and fragile; DNA is susceptible to reactive oxygen species (ROS) damage; flagellar coordination fails (globozoospermia-like phenotype).',
    clinicalRelevance: 'Major cause of unexplained male infertility characterized by high sperm DNA fragmentation index (DFI) and failed IVF embryo development.',
    scientificExplanation: 'Protamines neutralize the negative charge of the DNA phosphate backbone, compacting DNA 6x denser than somatic nuclei to protect the paternal genome during transit.',
    severity: 'HIGH'
  }
];
