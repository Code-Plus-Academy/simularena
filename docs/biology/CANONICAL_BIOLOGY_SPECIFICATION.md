# Phase 0 — Scientific Audit & Canonical Biology Specification

**Document Version:** 1.0.0-CANONICAL  
**Status:** Approved Biological Ground Truth (Implementation-Ready)  
**Scope:** Human Somatic Mitosis, Eukaryotic Meiosis, Human Oogenesis, Human Spermatogenesis, Reproductive Anatomy & Cross-Cutting Simulation Architecture  
**Target Systems:** Interactive 3D Educational Simulation Engine, State Machine Architecture, 3D Asset/Animation Pipeline, UX/UI Design Layer  
**Technology Constraints:** Engine-Agnostic, Framework-Agnostic (No WebGL/Three.js/WebGPU/Unity/Unreal dependencies specified)

---

## 1. Executive Summary

This specification represents the authoritative biological state machine, structural taxonomy, event engine, and visual behavior model for an interactive 3D educational simulation covering **mitosis, meiosis, human oogenesis, human spermatogenesis, and human reproductive anatomy**.

### 1.1 Purpose and Mandate
The primary objective of Phase 0 is to translate descriptive biological research into an explicit, mathematically sound, state-driven model of cell division and gametogenesis. Educational simulations frequently suffer from critical biological conflations (e.g., conflating homologous chromosomes with sister chromatids, confusing chromosome number with DNA mass, depicting centrosomes in female oocytes, or treating meiosis II as identical in ploidy to mitosis). This document establishes strict definitions, verifiable state transitions, physical object hierarchies, and visual guidelines to ensure total scientific rigor before any rendering code is written.

### 1.2 Core Architectural Principles
1. **State-Driven, Not Animation-Driven:** Visual representations derive strictly from underlying discrete biological states. The simulation engine is fundamentally a finite state machine (FSM) where time, regulatory checkpoints, and user perturbations drive state transitions.
2. **Strict Metric Separation:** Chromosome count ($N_{chr}$), sister chromatid count ($N_{chr'd}$), DNA mass/content ($C$), and ploidy ($n$) are maintained as independent state variables. They are never merged or inferred from a single scalar.
3. **Dual-Division Meiotic Mechanics:** Meiosis is explicitly specified as a two-stage process: a reductional division (Meiosis I) driven by homolog pairing, chiasmata, sister-kinetochore mono-orientation, and selective arm-cohesin cleavage, followed by an equational division (Meiosis II) characterized by bi-orientation and centromeric cohesin cleavage.
4. **Human Biological Context:** Human gametogenesis is modeled with anatomical, cellular, and temporal accuracy, explicitly capturing the multi-decade dictyate arrest in females, the LH-surge meiotic resumption cascade, acentrosomal spindle dynamics in oocytes, sperm-derived PLC$\zeta$ calcium oscillations at fertilization, the blood-testis barrier, and the 64-day continuous cycle of spermatogenesis.
5. **Species-Provenance Transparency:** Every mechanism is tagged with its empirical origin (human direct observation vs. rodent/invertebrate model), preventing false assumptions of human-conserved biology.

```
                    BIOLOGICAL GROUND TRUTH
                               ↓
                   CANONICAL STATE VECTORS
            (Ploidy, Chromosomes, Chromatids, DNA C)
                               ↓
              PHYSICAL 3D OBJECTS & SCENE GRAPH
             (Cell, Spindle, Chromatin, Kinetochore)
                               ↓
                  DISCRETE BIOLOGICAL EVENTS
         (Condensation, NEBD, Biorientation, Cleavage)
                               ↓
                  VISUAL & INTERACTION MODEL
            (Zoom Levels, Context Labels, Camera UI)
                               ↓
              DOWNSTREAM IMPLEMENTATION & TECH
```

---

## 2. Existing Specification Audit

A comprehensive scientific audit was conducted on the existing four-phase biological specification (`mitosis.txt`). The existing material provided an exceptional conceptual baseline, including detailed molecular descriptions of the Spindle Assembly Checkpoint (SAC), condensin loop arrays, the five cytological substages of Prophase I, the dual-division meiotic logic, the C-type natriuretic peptide (CNP) follicular arrest cascade, and the blood-testis barrier.

However, the audit identified several critical biological gaps, implicit assumptions, and terminological ambiguities that must be corrected to make the specification implementation-ready:

### 2.1 Identified Deficiencies in Existing Specification
1. **Acentrosomal Meiotic Spindle Assembly in Human Oocytes:**
   - *Existing Text:* Implicitly treated spindle assembly across all divisions as centrosome-driven.
   - *Audit Finding:* Human and mammalian oocytes naturally degrade their centrioles during fetal oogenesis. The Meiosis I and Meiosis II spindles in human oocytes are strictly **acentrosomal**, assembled through chromatin-driven Ran-GTP gradients and microtubule-organizing centers (MTOCs/aMTOCs) without canonical centriolar centrosomes. Centrioles are reintroduced to the zygote paternally via the spermatozoon.
2. **Mitotic Cohesin Removal Dual Pathways:**
   - *Existing Text:* Attributed cohesin loss exclusively to separase cleavage at anaphase onset.
   - *Audit Finding:* In mitotic human cells, ~90% of cohesin along chromosome arms is removed during prophase and prometaphase via the non-proteolytic **prophase pathway** (driven by Plk1, Aurora B, CDK1 phosphorylation of sororin/SA2 and Wapl-Pds5 mediated ring opening). Only centromeric cohesin (protected by Sgo1-PP2A) and a minor fraction of arm cohesin persist until anaphase, where they are cleaved proteolytically by separase. Omitting the prophase pathway leaves 3D artists unable to explain why chromosome arms appear physically resolved and X-shaped at metaphase while still cohered at the centromere.
3. **Inner vs. Outer Kinetochore Architecture:**
   - *Existing Text:* Focused primarily on the outer KMN network (KNL1-Mis12-Ndc80) and CENP-A.
   - *Audit Finding:* The structural bridge between centromeric heterochromatin and the KMN network—the 16-protein **Constitutive Centromere-Associated Network (CCAN)**, specifically CENP-C and CENP-T—was missing. This bridge is essential for modeling tension-dependent elongation across the kinetochore.
4. **Heteromorphic Sex Chromosome Pairing (X-Y) in Male Meiosis:**
   - *Existing Text:* Outlined pairing and synapsis for autosomes but omitted sex chromosomes.
   - *Audit Finding:* In human males, X and Y chromosomes are largely non-homologous and share homology only at terminal **Pseudoautosomal Regions (PAR1 and PAR2)**. They undergo specialized synapsis, form the transcriptionally silenced **Sex Vesicle (XY body)** via Meiotic Sex Chromosome Inactivation (MSCI), and require an obligate single crossover within PAR1 for proper segregation.
5. **Recombination Resolution Pathways (Class I vs. Class II):**
   - *Existing Text:* Simplified crossing-over into a single generic pathway.
   - *Audit Finding:* Mammalian meiotic double-strand breaks (DSBs) resolve into two distinct crossover classes: **Class I** (~90–95%, interfering, dependent on ZMM proteins and MLH1-MLH3) and **Class II** (~5–10%, non-interfering, dependent on structure-selective endonucleases like MUS81-EME1). The obligate crossover relies on the Class I pathway.
6. **Histone-to-Protamine Transition Dynamics in Spermiogenesis:**
   - *Existing Text:* Described protamine replacement as total.
   - *Audit Finding:* In human sperm, histone replacement is incomplete: **85–95%** of histones are replaced by protamines (PRM1 and PRM2), but **5–15%** of nucleosomes are retained specifically at promoters of developmentally critical genes, imprinting loci, and microRNAs.
7. **Ploidy and Chromosome Counting Conventions at Anaphase:**
   - *Existing Text:* Stated that mitotic anaphase is "transiently 4n equivalent".
   - *Audit Finding:* In rigorous human cytogenetics, ploidy is defined by the number of complete chromosomal sets ($n$). A somatic cell in mitotic anaphase remains **diploid ($2n$)** with 92 single-chromatid chromosomes and $4C$ DNA content. Labeling it $4n$ implies tetraploidy (four homologous sets), which conflicts with meiotic and pathological definitions.

---

## 3. Scientific Corrections

The following specific scientific corrections are formally incorporated into this canonical specification:

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│                                SCIENTIFIC CORRECTION MATRIX                              │
├──────────────────────────────┬─────────────────────────────┬─────────────────────────────┤
│ Biological Phenomenon        │ Baseline Formulation        │ Corrected Canonical Model   │
├──────────────────────────────┼─────────────────────────────┼─────────────────────────────┤
│ Oocyte Spindle Poles         │ Centrosomal / Centriolar    │ Acentrosomal (Ran-GTP/MTOC) │
│ Mitotic Arm Cohesin Removal  │ Cleaved by Separase         │ Prophase Pathway (Wapl/Plk1)│
│ Kinetochore-Chromatin Bridge │ Direct CENP-A to KMN        │ CCAN Complex (CENP-C/T)     │
│ Male Meiotic Sex Chromosomes │ Autosome-like synapsis      │ PAR1/PAR2 + XY Body (MSCI)  │
│ Crossover Pathways           │ Unitary crossover model     │ Class I (ZMM) & Class II    │
│ Sperm Chromatin Packaging    │ 100% protamine replacement  │ 85-95% Protamine, 5-15% Hist│
│ Anaphase Ploidy State        │ "Transiently 4n"            │ 2n (Diploid, 92 chr, 4C)    │
│ Merotelic Attachment SAC     │ Triggers SAC delay          │ Evades SAC (Tension OK)     │
└──────────────────────────────┴─────────────────────────────┴─────────────────────────────┘
```

### Correction Details:
1. **Oocyte Spindle Assembly Checkpoint & Polarity:** The human oocyte lacks canonical centrosomes. Spindle bipolarity is established by clustering multiple acentrosomal microtubule organizing centers (aMTOCs) in an actin- and Ran-GTP-dependent manner. Paternal inheritance provides the centrosome to the zygote at fertilization.
2. **Mitotic Cohesin Dynamics:** Separase cleavage is restricted to the centromeric cohesin pool (and residual arm cohesin) at the metaphase-to-anaphase transition. Bulk arm cohesin is unloaded during prophase by the Wapl/Pds5 complex following phosphorylation of sororin and SA2 by Plk1 and CDK1. Centromeric cohesin is dephosphorylated and shielded by Shugoshin 1 (Sgo1) bound to Protein Phosphatase 2A (PP2A-B56).
3. **Kinetochore Force Transduction:** Kinetochores comprise two distinct functional layers: the inner kinetochore (CCAN) constitutively bound to CENP-A nucleosomes, and the outer kinetochore (KMN network: KNL1, Mis12, Ndc80 complex). Aurora B phosphorylates the N-terminus of Ndc80 under low tension to promote microtubule detachment.
4. **Merotelic Kinetochore Biorientation:** Merotelic attachments (a single kinetochore bound to microtubules from both spindle poles) generate physical tension across the kinetochore. Consequently, **merotelic attachments do not activate the Spindle Assembly Checkpoint (SAC)**. This explains why merotely is the predominant mechanism underlying lagging chromosomes and somatic aneuploidy in human cells.

---

## 4. Confidence & Evidence Framework

To prevent the conversion of scientific hypothesis or simplified models into false biological certainty, every biological entity, state, event, and mechanism within this specification is tagged with one of five standard confidence levels:

### 4.1 Confidence Classification Standards
* `CONFIRMED`: Directly observed and verified across human somatic cells, clinical gamete/embryo studies, and validated eukaryotic models. Unanimous consensus across authoritative textbooks and primary peer-reviewed literature.
* `STRONGLY SUPPORTED`: Rigorously validated in mammalian systems (Mus musculus, Bos taurus, Sus domesticus) with human genetic orthology and consistent human clinical/in vitro observations. Molecular details highly conserved.
* `ACTIVE RESEARCH AREA`: Competing biochemical, biophysical, or structural models currently debated in peer-reviewed literature (e.g., within 2020–2026). Multiple mechanistic hypotheses exist without definitive resolution.
* `SIMPLIFIED MODEL`: A deliberate pedagogical abstraction of a continuous, stochastic, or variable biological process designed to enable clear visual comprehension without misrepresenting core principles.
* `UNKNOWN`: Recognized gap in current biological science. The operational phenomenon is documented, but the underlying molecular mechanism is uncharacterized.

### 4.2 Application Matrix across Core Phenomena
```
┌────────────────────────────────────────────────────────┬─────────────────────────┐
│ Biological Mechanism                                   │ Canonical Confidence    │
├────────────────────────────────────────────────────────┼─────────────────────────┤
│ S-Phase Semiconservative DNA Replication               │ CONFIRMED               │
│ Centrosome Duplication & Cartwheel Assembly            │ CONFIRMED               │
│ Condensin I vs II Temporal Compartmentalization        │ CONFIRMED               │
│ Search-and-Capture Microtubule Kinetochore Binding     │ CONFIRMED               │
│ SAC Activation via Unattached Kinetochores (MCC)       │ CONFIRMED               │
│ Separase Cleavage of Cohesin Kleisin Subunit (RAD21)   │ CONFIRMED               │
│ Actomyosin Contractile Ring & RhoA-ECT2 Furrowing      │ CONFIRMED               │
│ Prophase Pathway of Arm Cohesin Removal (Wapl/Pds5)    │ CONFIRMED               │
│ Meiosis I Homolog Separation vs Meiosis II Sister Sep  │ CONFIRMED               │
│ Synaptonemal Complex Tripartite Structure              │ CONFIRMED               │
│ SPO11 Programmed Double-Strand Break Catalysis         │ CONFIRMED               │
│ Diplotene/Dictyate Arrest in Human Oogenesis           │ CONFIRMED               │
│ Human Follicular CNP-NPR2-cGMP-PDE3A Meiotic Arrest    │ CONFIRMED               │
│ Human PLCζ-Driven Intracellular Ca2+ Oscillations      │ CONFIRMED               │
│ Human Spermatogenesis 64-Day Cycle & BTB Architecture  │ CONFIRMED               │
├────────────────────────────────────────────────────────┼─────────────────────────┤
│ Aurora B Spatial Separation Tension-Sensing Model      │ STRONGLY SUPPORTED      │
│ Mammalian Sister Kinetochore Mono-Orientation (MEIKIN) │ STRONGLY SUPPORTED      │
│ SGO2-PP2A Centromeric Cohesin Protection at Meiosis I  │ STRONGLY SUPPORTED      │
│ Actin-Driven Spindle Migration in Mammalian Oocytes    │ STRONGLY SUPPORTED      │
│ Emi2/CSF Maintenance of Metaphase II Arrest            │ STRONGLY SUPPORTED      │
│ Age-Dependent Depletion of Oocyte Cohesin Complexes   │ STRONGLY SUPPORTED      │
├────────────────────────────────────────────────────────┼─────────────────────────┤
│ Condensin Loop Extrusion 3D Architecture               │ ACTIVE RESEARCH AREA    │
│ Mitotic Checkpoint Complex (MCC) Exact Stoichiometry   │ ACTIVE RESEARCH AREA    │
│ Long-Range Homolog Search & Pairing Mechanics          │ ACTIVE RESEARCH AREA    │
│ ESCRT-III Abscission Checkpoint Molecular Signaling    │ ACTIVE RESEARCH AREA    │
│ Human Folliculogenesis Exact Biological Duration       │ ACTIVE RESEARCH AREA    │
├────────────────────────────────────────────────────────┼─────────────────────────┤
│ Fixed Stage Duration Timers in Simulation UI           │ SIMPLIFIED MODEL        │
│ Uniform Kinetochore Microtubule Bundle Counts (15-25)  │ SIMPLIFIED MODEL        │
│ Discrete Crossover vs Non-Crossover Decision Branch    │ SIMPLIFIED MODEL        │
│ Linear Chiasma "Terminalization" Movement              │ SIMPLIFIED MODEL        │
├────────────────────────────────────────────────────────┼─────────────────────────┤
│ Biophysical Basis of Crossover Interference            │ UNKNOWN                 │
│ Exact Signaling Trigger for Human Fetal Meiotic Entry  │ UNKNOWN                 │
└────────────────────────────────────────────────────────┴─────────────────────────┘
```

---

## 5. Canonical Cell-Cycle State Model

The cell cycle governs cellular life from division to division. The simulation state engine tracks the somatic cell cycle as an ordered progression through five primary phases: $\text{G}_1$, $\text{S}$, $\text{G}_2$, $\text{M}$ (Mitosis), and $\text{G}_0$ (Quiescence/Arrest).

### 5.1 Cell-Cycle State Variables
Every cell-cycle state is defined by the state vector:
$$\mathbf{S}_{cycle} = \langle \text{Phase}, V_{cell}, \text{CdkAct}, \text{OriginLic}, \text{RepState}, \text{DNA}_{dam}, \text{CentState}, \text{NEB}_{state} \rangle$$

* $\text{Phase} \in \{\text{G}_0, \text{G}_1\text{-Early}, \text{G}_1\text{-Late/Post-R}, \text{S}\text{-Early}, \text{S}\text{-Mid}, \text{S}\text{-Late}, \text{G}_2, \text{M}\text{-Pro}, \text{M}\text{-Prometa}, \text{M}\text{-Meta}, \text{M}\text{-Ana}, \text{M}\text{-Telo}, \text{Cytokinesis}\}$
* $V_{cell}$: Normalized cellular volume ($1.0 \to 2.0$)
* $\text{CdkAct} \in \{\text{Low}, \text{Cdk4/6-Dom}, \text{Cdk2-Dom}, \text{Cdk1-Dom}\}$
* $\text{OriginLic} \in \{\text{Unlicensed}, \text{Licensed (Pre-RC)}, \text{Firing (Pre-IC)}, \text{Inactivated}\}$
* $\text{RepState}$: Replication completion percentage ($0\% \to 100\%$)
* $\text{DNA}_{dam} \in \{\text{Clear}, \text{ATM/ATR-Active}, \text{p53-Arrested}\}$
* $\text{CentState} \in \{\text{Single Centrosome}, \text{Duplicating}, \text{Duplicated-Tethered}, \text{Separating}, \text{Bipolar}\}$
* $\text{NEB}_{state} \in \{\text{Intact}, \text{Phosphorylating}, \text{Dispersed}, \text{Reforming}\}$

### 5.2 Transition Logic and Checkpoint Gates
```mermaid
stateDiagram-v2
    [*] --> G1_Early
    G1_Early --> G1_Late : Growth Factors + Nutrient Sufficiency
    G1_Late --> S_Phase : Restriction Point (Rb Hyperphosphorylation / E2F Release)
    G1_Late --> G0 : Withdrawal of Mitogens / Contact Inhibition
    G0 --> G1_Early : Mitogenic Stimulation
    
    S_Phase --> G2_Phase : 100% DNA Replicated (Intra-S Checkpoint Cleared)
    
    G2_Phase --> Prophase : G2/M Checkpoint (Cdc25 Dephosphorylates Cdk1-Cyclin B)
    
    state Mitosis {
        Prophase --> Prometaphase : Nuclear Envelope Breakdown (NEBD)
        Prometaphase --> Metaphase : Congression & Biorientation Complete
        Metaphase --> Anaphase : Spindle Assembly Checkpoint (SAC Cleared -> APC/C-Cdc20 Active)
        Anaphase --> Telophase : Poleward Segregation Complete
        Telophase --> Cytokinesis : Contractile Ring Cleavage Furrow Ingression
    }
    
    Cytokinesis --> G1_Early : Abscission Complete (2 Daughter Cells)
```

1. **G1 Restriction Point (R-Point):**
   - *Upstream:* Mitogens stimulate Cyclin D-CDK4/6 expression.
   - *Substrate:* Retinoblastoma protein (pRb) is mono-phosphorylated, then hyper-phosphorylated by Cyclin E-CDK2.
   - *Trigger:* Hyper-phosphorylated pRb dissociates from E2F transcription factors. Free E2F drives transcription of Cyclin A, Cyclin E, and replisome components.
   - *Irreversibility:* Once passed, the cell is committed to S-phase entry independent of mitogen withdrawal.
   - *DNA Damage Arrest:* Double-strand breaks activate ATM/Chk2; single-stranded/replication stress activates ATR/Chk1. p53 is phosphorylated and stabilized, transcribing p21 (CIP1/WAF1), which binds and inhibits CDK2/4/6, halting cells prior to R-point.
2. **Replication Origin Licensing & Firing:**
   - *G1 Licensing (Low CDK activity):* ORC1-6 binds origins, recruits Cdc6 and Cdt1, loading the MCM2-7 double hexamer in an inactive state (Pre-Replication Complex, Pre-RC).
   - *S-Phase Firing (High CDK2 + DDK activity):* DDK phosphorylates MCM2-7; CDK2 recruits Sld2/3, Dpb11, GINS, and Cdc45, activating the CMG (Cdc45-MCM-GINS) helicase. Geminin accumulates, binding and inactivating Cdt1 to strictly prevent re-licensing in S, G2, and M phases.
3. **G2/M Transition Checkpoint:**
   - *Molecular Switch:* Cyclin B accumulates and binds CDK1. Wee1 kinase and Myt1 kinase phosphorylate CDK1 on Thr14 and Tyr15, maintaining an inactive pool.
   - *Activation Switch:* When replication is complete and undamaged, Cdc25B and Cdc25C phosphatases are activated (partially via Plk1) while Wee1 is inhibited. Cdc25 dephosphorylates Thr14/Tyr15, unleashing active CDK1-Cyclin B. Active CDK1 phosphorylates and activates more Cdc25 and inhibits Wee1, forming a bistable, irreversible positive-feedback switch.

---

## 6. Canonical Mitosis State Model

Mitosis divides a duplicated somatic genome ($2n, 4C \to 2 \times 2n, 2C$) through a single nuclear division.

### 6.1 Stage-by-Stage Mitotic State Breakdown

#### 6.1.1 Prophase (Mitotic)
* **Biological Objective:** Condense interphase chromatin into discrete structural rod chromosomes; establish bipolar centrosome trajectory outside the nucleus.
* **Cell State:** Somatic cell, $2n = 46$ chromosomes, 92 chromatids, $4C$ DNA content. Cell begins rounding up due to actin cortical remodeling.
* **Nuclear State:** Nuclear envelope fully intact. Nucleolus undergoes progressive disassembly as RNA Pol I transcription is inhibited by CDK1 phosphorylation of SL1/TIF-IA.
* **Chromatin/Chromosome State:**
  - Condensin II (constitutively nuclear) organizes chromatin loops along an axial scaffold.
  - Sister chromatids resolve into parallel visible cylindrical structures.
  - Centromeric heterochromatin remains tightly constricted.
  - **Prophase Pathway:** Plk1 and Aurora B phosphorylate sororin and SA2, allowing Wapl-Pds5 to open cohesin rings along chromosome arms, shedding ~90% of arm cohesin. Centromeric cohesin is dephosphorylated by Sgo1-PP2A, protecting it from dissociation.
* **Centrosome/Spindle State:**
  - Centrosomes have completed duplication.
  - Centrosomes separate along the outer nuclear membrane, driven by kinesin-5 (Eg5/KIF11) pushing interpolar microtubules apart and dynein-dynactin complexes anchored at the nuclear envelope and cell cortex pulling astral microtubules.
  - Asters nucleate dynamic microtubules pointing toward the nucleus and cell cortex.

#### 6.1.2 Prometaphase (Mitotic)
* **Biological Objective:** Dissolve nuclear barrier; capture kinetochores by dynamic microtubules; achieve chromosome congression and amphitelic biorientation.
* **Cell State:** $2n = 46$ chromosomes, 92 chromatids, $4C$ DNA content. Maximally rounded cell geometry.
* **Nuclear State:** **Nuclear Envelope Breakdown (NEBD)** occurs. CDK1-Cyclin B phosphorylates nuclear lamins (Lamin A, B, C) and nucleoporins (Nup98, Nup107-160), driving lamina disassembly and nuclear pore complex dissociation. Nuclear envelope fragments into ER-associated membrane sheets.
* **Chromatin/Chromosome State:**
  - Condensin I (cytoplasmic during interphase) gains access to chromosomes, driving maximal cross-sectional compaction and axial shortening.
  - Kinetochores mature: outer kinetochore KMN network (KNL1, Mis12, Ndc80 complexes) fully assembles upon CCAN.
  - Highly chaotic spatial distribution: chromosomes oscillate stochastically between poles and cell center.
* **Spindle & Attachment State:**
  - Search-and-capture: dynamic microtubule plus-ends probe space; lateral contacts via CENP-E/dynein convert to end-on Ndc80-microtubule attachments.
  - **Error Correction Engine:**
    - *Syntelic Attachment:* Both sister kinetochores bind microtubules from the same pole. Tension = 0.
    - *Monotelic Attachment:* Only one sister kinetochore is bound. Tension = 0.
    - *Amphitelic Attachment (Target):* Sisters bound to opposite poles. Tension = High.
    - *Aurora B Tension Sensor:* Inner centromeric Aurora B phosphorylates the Ndc80 basic tail under low tension, lowering MT binding affinity and causing detachment. Under amphitelic pulling forces, kinetochores stretch away from inner centromeric Aurora B, preventing phosphorylation and stabilizing k-fibers (15–25 microtubules per human kinetochore).
  - Chromokinesins (kinesin-4/KIF4A, kinesin-10/KID) exert polar ejection forces (PEFs) on chromosome arms, pushing chromosomes toward the equatorial plate (congression).

#### 6.1.3 Metaphase (Mitotic)
* **Biological Objective:** Form a stable, tension-equilibrated metaphase plate; verify complete amphitelic biorientation across all 46 chromosomes prior to irreversible anaphase commitment.
* **Cell State:** $2n = 46$ chromosomes, 92 chromatids, $4C$ DNA content.
* **Nuclear State:** Nuclear envelope absent. Nucleoplasm and cytoplasm fully confluent.
* **Chromatin/Chromosome State:**
  - All 46 chromosomes align in a planar configuration (metaphase plate) equidistant between poles.
  - Sister chromatids face opposite poles along the spindle axis.
  - Sister centromeres are stretched apart by poleward forces, demonstrating inter-kinetochore tension (~1–2 $\mu\text{m}$ inter-kinetochore distance vs. ~0.5–0.8 $\mu\text{m}$ resting).
* **Spindle & Checkpoint State:**
  - Bipolar spindle fully symmetric, consisting of astral MTs (cortex-anchoring), interpolar MTs (interdigitated at the midzone), and kinetochore MT bundles (k-fibers).
  - **Spindle Assembly Checkpoint (SAC) Monitoring:**
    - At any unattached kinetochore, Mps1 kinase phosphorylates Knl1, recruiting Bub3-Bub1 and Mad1-Mad2.
    - Mad1-Mad2 converts open Mad2 (O-Mad2) to closed Mad2 (C-Mad2).
    - C-Mad2, BubR1, Bub3, and Cdc20 form the **Mitotic Checkpoint Complex (MCC)**.
    - MCC diffuses into the cytoplasm and binds APC/C, inhibiting its ubiquitin ligase activity.
    - Once the 92nd kinetochore achieves amphitelic attachment under tension, Mps1 is displaced, MCC assembly halts, p31(comet) disassembles existing MCC, and free Cdc20 activates the APC/C.

#### 6.1.4 Anaphase (Mitotic)
* **Biological Objective:** Cleave centromeric cohesin synchronously; segregate 46 sister chromatid pairs to opposite poles as independent daughter chromosomes.
* **Cell State:** $2n = 46$ duplicated chromosomes split into **92 independent single-chromatid chromosomes** ($2 \times 46$ moving to opposing poles); overall cellular DNA mass is $4C$ ($2C$ per pole). Cell begins axial elongation along the spindle vector.
* **Trigger Mechanism:**
  1. APC/C-Cdc20 targets **securin** and **cyclin B** for polyubiquitination via Lys48-linked ubiquitin chains, leading to their rapid 26S proteasomal degradation.
  2. Degradation of securin frees **separase** (cysteine protease).
  3. Separase cleaves the kleisin subunit **RAD21/SCC1** of the remaining centromeric cohesin rings at specific Arg residues (Arg172 and Arg450).
  4. Destruction of Cyclin B inactivates CDK1, triggering mitotic exit cascades.
* **Movement Dynamics:**
  - **Anaphase A:** K-fibers depolymerize at their kinetochore-attached plus ends (driven by kinesin-13/MCAK and Ndc80 tracking) and minus ends (microtubule flux), pulling kinetochores poleward at ~1–2 $\mu\text{m/min}$. Chromosome arms lag behind centromeres, forming characteristic V- and J-shaped morphologies.
  - **Anaphase B:** Spindle poles move further apart. Kinesin-5 motors walk toward plus-ends of overlapping interpolar microtubules at the spindle midzone, pushing poles apart. Concurrently, cortical dynein-dynactin complexes pull on astral microtubules.

#### 6.1.5 Telophase (Mitotic)
* **Biological Objective:** Reconstitute two functional daughter nuclei around segregated chromosome clusters; inactivate mitotic kinases; reverse chromatin condensation.
* **Cell State:** Single binucleated cell undergoing equatorial constriction, containing two identical chromosome sets ($46$ single-chromatid chromosomes, $2C$ DNA content each).
* **Nuclear State:**
  - CDK1 inactivation permits cellular phosphatases (PP1, PP2A) to dephosphorylate nuclear lamins, nucleoporins, and envelope proteins.
  - Membrane vesicles derived from the endomembrane/ER wrap around individual chromosomes and coalesce into a continuous inner and outer nuclear membrane.
  - Nuclear pore complexes reassemble and initiate active nucleocytoplasmic transport.
  - Nucleoli reform around Nucleolar Organizer Regions (NORs) located on acrocentric chromosomes (13, 14, 15, 21, 22); RNA Pol I transcription of rRNA resumes.
* **Chromatin State:** Condensin I and II are inactivated and released from chromatin. Chromosomes decondense from dense rod forms into diffuse euchromatin and heterochromatin domains.
* **Spindle State:** K-fibers completely depolymerize. Interpolar microtubules are compacted into a dense antiparallel bundle called the **central spindle**.

#### 6.1.6 Cytokinesis (Mitotic)
* **Biological Objective:** Physically partition the cytoplasm, organelles, and plasma membrane, yielding two genetically identical, mechanically independent daughter cells.
* **Stages of Cytokinesis:**
  1. *Cleavage Furrow Specification:* In early anaphase, the central spindle recruits the **centralspindlin complex** (MKLP1 kinesin-6 + MgcRacGAP/CYK4). Centralspindlin recruits the Rho-GEF **ECT2**, which locally activates **RhoA-GTP** in a narrow equatorial band at the cell cortex.
  2. *Contractile Ring Assembly:* RhoA-GTP activates formins (mDia1/DIAPH1) to nucleate parallel actin filaments and activates ROCK (Rho-associated kinase) to phosphorylate the regulatory light chain of Myosin II. A circumferential actomyosin contractile ring forms beneath the plasma membrane.
  3. *Furrow Ingression:* Myosin II filaments slide along actin filaments in a purse-string mechanism, constricting the equatorial cortex and drawing the plasma membrane inward into an hourglass geometry.
  4. *Midbody Formation:* Ingression compacts the central spindle microtubules and associated matrix into a dense electron-opaque structure: the **midbody** (diameter ~1 $\mu\text{m}$, bridge length ~2–5 $\mu\text{m}$).
  5. *Abscission Checkpoint (NoCut):* If lagging chromatin bridges persist across the cleavage furrow, the Aurora B kinase abscission checkpoint remains active, phosphorylating CHMP4C to prevent abscission.
  6. *Abscission Execution:* Once chromatin clears, the **ESCRT-III machinery** (CHMP4B, CHMP2A) polymerizes into spiral filaments at the midbody flank. The microtubule-severing AAA-ATPase **Spastin** severs underlying midbody microtubules, and ESCRT-III drives final plasma membrane scission, generating two separate G1 daughter cells ($2n = 46, 2C$).

---

## 7. Canonical Meiosis State Model

Meiosis transforms a diploid germline progenitor ($2n, 4C$ post-replication) into four genetically distinct haploid gametes ($n, 1C$) via two sequential nuclear divisions without an intervening round of DNA replication.

### 7.1 Meiosis I: Reductional Division
Meiosis I segregates **homologous chromosome pairs** while preserving sister chromatid cohesion at the centromere.
* **Ploidy Transition:** Diploid ($2n$) $\to$ Haploid ($n$).
* **Chromosome Number Transition:** 46 duplicated chromosomes $\to$ 23 duplicated chromosomes per daughter nucleus.
* **DNA Content Transition:** $4C \to 2C$ per daughter nucleus.
* **Key Chromosomal Unit:** The **Bivalent** (or Tetrad), comprising two paired homologous chromosomes, four sister chromatids, and at least one physical chiasma.
* **Kinetochore Geometry:** **Mono-Orientation**. Sister kinetochores of each homolog are physically co-oriented and fused by meiosis-specific complexes (MEIKIN, Plk1) so that both sisters bind microtubules emanating from the **same** spindle pole.
* **Cohesin Cleavage:** **Two-Step Release (Step 1)**. APC/C-Cdc20 activates separase, which cleaves the meiosis-specific kleisin **REC8** along chromosome arms only. Centromeric REC8 is shielded by SGO2-PP2A and survives Anaphase I. Arm cohesin destruction resolves chiasmata, allowing homologous chromosomes to disjoin.

### 7.2 Meiosis II: Equational Division
Meiosis II segregates **sister chromatids**, structurally mirroring a somatic mitosis executed on a haploid chromosome set.
* **Interkinesis:** Brief intermediate interphase without an S-phase; DNA replication origins remain unlicensed (Geminin and residual CDK prevent licensing).
* **Ploidy Transition:** Haploid ($n$) $\to$ Haploid ($n$).
* **Chromosome Number Transition:** 23 duplicated chromosomes $\to$ 23 single-chromatid chromosomes per gamete.
* **DNA Content Transition:** $2C \to 1C$ per gamete.
* **Kinetochore Geometry:** **Amphitelic Bi-Orientation**. Sister kinetochores revert to facing opposite poles, attaching to k-fibers from opposing spindle poles.
* **Cohesin Cleavage:** **Two-Step Release (Step 2)**. Centromeric SGO2-PP2A protection is abolished. Separase cleaves the remaining centromeric REC8 cohesin. Sister chromatids split and travel to opposite poles.

```
                    PREMEIOTIC REPLICATION
                      (2n, 46 chr, 2C -> 4C)
                                ↓
                           PROPHASE I
             (Leptotene -> Zygotene -> Pachytene ->
                      Diplotene -> Diakinesis)
               Homolog Pairing, Synapsis, Crossing-Over
                                ↓
                           METAPHASE I
              23 Bivalents Align (Mono-Orientation)
                                ↓
                           ANAPHASE I
         Homologs Separate (Arm REC8 Cleaved, Chiasmata Resolved)
                     Sister Chromatids Stay Joined!
                                ↓
                      TELOPHASE / CYTOKINESIS I
                2 Cells: Haploid (n, 23 chr, 2C)
                                ↓
                   INTERKINESIS (NO S-PHASE!)
                                ↓
                          PROPHASE II
                                ↓
                          METAPHASE II
             23 Replicated Chromosomes Align (Bi-Orientation)
                                ↓
                          ANAPHASE II
            Sister Chromatids Separate (Centromeric REC8 Cleaved)
                                ↓
                     TELOPHASE / CYTOKINESIS II
                4 Gametes: Haploid (n, 23 chr, 1C)
```

---

## 8. Canonical Prophase I Model

Prophase I is the structural and genetic foundation of meiosis. It is formally modeled as five progressive, non-instantaneous cytological substages:

```mermaid
graph LR
    L[1. Leptotene<br/>Axis Assembly & DSBs] --> Z[2. Zygotene<br/>Bouquet & Synapsis]
    Z --> P[3. Pachytene<br/>Full SC & Recombination]
    P --> D[4. Diplotene<br/>Desynapsis & Chiasmata]
    D --> K[5. Diakinesis<br/>Compaction & NEBD Prep]
```

### 8.1 Leptotene ("Thin Threads")
* **Axis Formation:** Meiosis-specific cohesin rings containing **REC8**, **RAD21L**, **SMC1$\beta$**, and **STAG3** load onto chromatin loops. Along these cohesin axes, axial elements assemble, primarily composed of **SYCP2** and **SYCP3**, scaffolded by **HORMAD1** and **HORMAD2**. Chromatin projects outward as lateral loop arrays.
* **Programmed Double-Strand Breaks (DSBs):** The topoisomerase-like transesterase complex **SPO11-TOP6BL**, targeted by auxiliary factors (REC114, MEI4, IHO1/HORMAD1), introduces 200–300 programmed DSBs per human cell. SPO11 becomes covalently attached to the 5′ DNA terminus.
* **Telomere-Nuclear Envelope Attachment:** Telomeres tether to the inner nuclear membrane via the **LINC complex** (SUN1/SUN2 in the inner nuclear membrane interacting with KASH-domain proteins Nesprin-1/2 in the outer nuclear membrane). Cytoplasmic dynein-dynactin complexes connect to the KASH domain, walking along cytoplasmic microtubules to oscillate chromosome ends.

### 8.2 Zygotene ("Paired Threads")
* **Telomere Bouquet Formation:** Dynein-driven movement along the nuclear envelope sweeps chromosome ends toward a single clustered zone adjacent to the centrosome/microtubule-organizing center on the nuclear membrane. This transient **bouquet configuration** restricts the search space from three dimensions to two dimensions, accelerating homologous chromosome alignment.
* **Homology Testing & Strand Invasion:** Endonucleases (MRE11-RAD50-NBS1 with CtIP) cleave SPO11-oligonucleotide complexes. Exonucleases (EXO1) resect 5′ ends, generating long 3′ single-stranded DNA tails (ssDNA). ssDNA is coated by the recombinases **RAD51** and the meiosis-specific **DMC1**. DMC1 actively searches for and invades homologous DNA on the non-sister homologous chromatid (inter-homolog bias, mediated by HORMAD1 and meiotic cohesin), forming a displacement loop (D-loop).
* **Synapsis Initiation:** At sites of stable homologous pairing, the **Synaptonemal Complex (SC)** initiates assembly. The transverse filament protein **SYCP1** dimerizes, its C-termini anchoring to the lateral axes (SYCP2/3) and its N-termini extending inward to overlap and form the central element, which is stabilized by **SYCE1**, **SYCE2**, **SYCE3**, and **TEX12**. Synapsis proceeds in a zipper-like fashion.

### 8.3 Pachytene ("Thick Threads")
* **Full Synapsis:** The SC is fully assembled end-to-end along all 22 autosomes, locking homologous axes ~100 nm apart. The 23 bivalents appear as distinct thick cables under light/electron microscopy.
* **Meiotic Sex Chromosome Inactivation (MSCI):** In human males, the non-homologous regions of chromosomes X and Y fail to form an SC. They are compartmentalized into a dense subnuclear structure called the **Sex Vesicle (XY Body)**. Unsynapsed axes recruit ATR kinase, which phosphorylates histone H2AX ($\gamma\text{H2AX}$), epigenetically silencing transcription of X- and Y-linked genes.
* **Crossover Designation & Resolution:**
  - Most DSBs (~90%) are repaired via Synthesis-Dependent Strand Annealing (SDSA) to yield **non-crossovers (NCOs)** without reciprocal chromosome exchange (resulting in localized gene conversion).
  - A designated subset of DSB sites (1–3 per chromosome pair) recruit the "ZMM" protein network (MSH4-MSH5, etc.) and form double Holliday junctions (dHJs).
  - In late pachytene, the mutL endonuclease heterodimer **MLH1-MLH3** localizes specifically to crossover-designated sites, visible as discrete fluorescent **MLH1 foci**. MLH1-MLH3 resolves dHJs into **Class I reciprocal crossovers**.
  - **Crossover Assurance & Interference:** Every bivalent achieves at least one "obligate crossover" (crossover assurance). The placement of a crossover inhibits the formation of additional crossovers nearby (crossover interference).

### 8.4 Diplotene ("Double Threads")
* **Desynapsis:** The central element proteins (SYCP1, SYCE1-3, TEX12) disassemble and strip away from the chromosome axes. The homologous chromosomes actively separate and push apart due to intrinsic chromatin repulsion.
* **Chiasmata Visibility:** Homologous chromosomes remain physically tethered exclusively at sites of completed reciprocal crossing-over: the **Chiasmata** (singular: Chiasma). At each chiasma, physical exchange between non-sister chromatids combined with sister chromatid arm cohesion distal to the crossover point prevents homolog dissociation.
* **Female Meiotic Arrest (Dictyate Stage):** In human females, oocytes enter a specialized, prolonged diplotene arrest known as the **dictyate stage** (see Section 9). In human males, primary spermatocytes proceed through diplotene to diakinesis in ~1–2 days without pausing.

### 8.5 Diakinesis ("Moving Through")
* **Maximal Bivalent Compaction:** Chromosomes reach peak prophase compaction. Bivalents contract into thick cross-shaped, ring-shaped, or figure-eight geometries depending on whether they contain one, two, or multiple chiasmata.
* **Chiasma Remodeling:** As chromosomes condense, chiasmata appear to reposition toward chromosome arm ends ("terminalization"), an illusion driven by the shedding of remaining arm cohesin proximal to the chiasma.
* **Nuclear Envelope Breakdown:** Nucleoli completely dissolve. The nuclear envelope disperses via lamin phosphorylation, releasing the 23 bivalents into the developing spindle matrix.

---

## 9. Canonical Oogenesis Model

Human female gametogenesis is characterized by extreme temporal extension (up to 50 years), acentrosomal spindle dynamics, and total cytokinetic asymmetry.

```mermaid
sequenceDiagram
    autonumber
    participant Embryo as Fetal Ovary (Wk 4-20)
    participant Arrest as Primordial Follicle (Birth - 50y)
    participant Follicle as Preovulatory Follicle
    participant Oocyte as Human Oocyte
    participant Sperm as Spermatozoon
    
    Embryo->>Arrest: PGCs -> Oogonia -> Prophase I Entry -> Dictyate Arrest (GV Stage)
    Note over Arrest: Up to 50 Years Dormancy (Rec8 Cohesin Maintained)
    Follicle->>Oocyte: LH Surge: Mural Granulosa shut down CNP/cGMP supply
    Oocyte->>Oocyte: Intra-oocyte cAMP drops -> PDE3A Active -> MPF Activates
    Oocyte->>Oocyte: GVBD -> Acentrosomal Spindle -> Asymmetric Cytokinesis I -> First Polar Body (PB1)
    Oocyte->>Oocyte: Metaphase II Arrest via CSF (Emi2 inhibits APC/C)
    Oocyte->>Oocyte: Ovulation to Fallopian Tube Ampulla
    Sperm->>Oocyte: Gamete Fusion -> PLCzeta Delivered
    Oocyte->>Oocyte: Ca2+ Oscillations -> CaMKIIgamma -> Emi2 Degraded -> APC/C Active
    Oocyte->>Oocyte: Centromeric Rec8 Cleaved -> Sister Chromatids Segregate
    Oocyte->>Oocyte: Asymmetric Cytokinesis II -> Second Polar Body (PB2) + Female Pronucleus
```

### 9.1 Developmental Timeline & Stages
1. **Embryonic Origin & Migration:** Primordial Germ Cells (PGCs) are specified in the post-implantation epiblast at week 2–3, migrate through the dorsal mesentery of the hindgut, and colonize the genital ridges at weeks 4–5 of gestation.
2. **Mitotic Oogonial Expansion:** Oogonia proliferate mitotically within syncytial germ cell nests (interconnected by incomplete cytokinesis bridges) from weeks 9 to 20, peaking at approximately **6 to 7 million germ cells** at 20 weeks of gestation.
3. **Meiotic Entry & Nest Breakdown:** Beginning at week 11–12, oogonia asynchronously exit mitosis and enter meiotic Prophase I, transforming into primary oocytes. During the late second and third trimesters, germ cell nests break down; approximately two-thirds of oocytes undergo programmed apoptosis. Surviving primary oocytes become enveloped by a single layer of flattened pre-granulosa somatic cells, forming **primordial follicles** (~1 to 2 million present at birth; declining to ~300,000–400,000 by menarche).
4. **Dictyate (Germinal Vesicle) Arrest:** Primary oocytes complete leptotene, zygotene, and pachytene prenatally and arrest at diplotene in the **dictyate stage**. The nucleus expands into a transcriptionally active, prominent structure termed the **Germinal Vesicle (GV)**. This arrest persists for 12 to 50 years until individual follicles are recruited and stimulated by the mid-cycle LH surge.

### 9.2 Folliculogenesis Hierarchy
From puberty onward, cohorts of resting primordial follicles are recruited continuously into folliculogenesis:
* **Primordial Follicle:** Oocyte (~30–35 $\mu\text{m}$) surrounded by a single layer of flattened granulosa cells; gonadotropin-independent.
* **Primary Follicle:** Granulosa cells transition to cuboidal morphology; zona pellucida glycoproteins (ZP1, ZP2, ZP3, ZP4) begin secretion.
* **Secondary (Preantral) Follicle:** Multilayered cuboidal granulosa cells; stromal cells condense into theca interna and theca externa.
* **Early Antral (Tertiary) Follicle:** Granulosa cells secrete follicular fluid, forming an anatomical fluid-filled cavity (antrum). Follicle becomes responsive to FSH.
* **Preovulatory (Graafian) Follicle:** Massive antrum; oocyte expands to ~110–120 $\mu\text{m}$, situated eccentrically within a mound of specialized granulosa cells: the **cumulus oophorus**. Mural granulosa cells line the follicle wall.

### 9.3 The LH Surge Signaling Cascade (Meiotic Resumption)
The molecular mechanism maintaining dictyate arrest and mediating meiotic resumption is an indirect paracrine circuit:

```
[Mural Granulosa Cells]
        ↓ FSH / Estradiol
   Produces CNP (NPPC gene)
        ↓ diffuses locally
[Cumulus Cells]
   Binds NPR2 Receptor (Guanylyl Cyclase)
        ↓ converts GTP to cGMP
   High cGMP
        ↓ diffuses via Connexin 37 / Connexin 43 Gap Junctions
[Oocyte Interior]
   High cGMP competitively inhibits PDE3A
        ↓
   Constitutive GPR3/12-Gs signaling keeps cAMP elevated
        ↓
   High cAMP activates Protein Kinase A (PKA)
        ↓
   PKA phosphorylates Wee1B (Active) & Cdc25B (Inactive)
        ↓
   CDK1-Cyclin B (MPF) maintained in INACTIVE phosphorylated state
   =================> DICTYATE ARREST MAINTAINED (GV STAGE)
```

**Upon the Mid-Cycle Luteinizing Hormone (LH) Surge:**
1. LH binds LH receptors (LHCGR) on **mural granulosa cells** (oocytes lack LH receptors).
2. LH activates MAPK signaling, stimulating production of EGF-like ligands (Amphiregulin, Epiregulin, Betacellulin).
3. EGF ligands bind EGFR on cumulus cells, triggering **dephosphorylation and inactivation of NPR2**, and downregulating *NPPC* transcription.
4. Concurrently, gap junctions close via phosphorylation of Connexin 43.
5. In the oocyte, cGMP influx abruptly stops. Residual cGMP is rapidly metabolized.
6. Disinhibited **PDE3A degrades cAMP**, dropping intra-oocyte cAMP levels.
7. PKA is inactivated, allowing **Cdc25B activation and Wee1B inhibition**.
8. **CDK1-Cyclin B (MPF) is dephosphorylated and turns on abruptly**.
9. Active MPF phosphorylates nuclear lamins, driving **Germinal Vesicle Breakdown (GVBD)** within 18–24 hours post-LH surge.

### 9.4 Acentrosomal Spindle Dynamics & Asymmetric Division I
* **Acentrosomal Assembly:** Human oocytes eliminate their centrosomes during fetal development. Spindle assembly is initiated by Ran-GTP generated by the chromatin-bound GEF RCC1. Ran-GTP releases spindle assembly factors (TPX2) from importins, activating Aurora A and nucleating microtubules around chromosomes. Microtubule motor proteins (dynein, KIFC1) cluster these fibers into a bipolar spindle devoid of centrioles.
* **Cortical Spindle Migration:** The assembled Meiosis I spindle assembles near the center of the oocyte and is transported to the oocyte cortex by an active, dynamic **actin filament meshwork** nucleated by Formin-2 and Spire, rather than microtubule motors.
* **Extreme Asymmetric Cytokinesis I:** At Anaphase I, arm REC8 is cleaved, homologous chromosomes segregate, and the spindle rotates perpendicularly to the cortex. Cytokinesis pinches off a minimal volume of cytoplasm, extruding the **First Polar Body (PB1)** ($n = 23$ duplicated chromosomes) into the perivitelline space beneath the zona pellucida, while preserving >95% of maternal cytoplasm, ribosomes, and mitochondria in the **Secondary Oocyte**.

### 9.5 Metaphase II Arrest & Cytostatic Factor (CSF)
The secondary oocyte immediately enters Meiosis II without interphase decondensation or DNA replication. Upon reaching Metaphase II, the oocyte arrests a second time:
* **The CSF Mechanism:** The oocyte-specific kinase Mos activates the MEK1-ERK1/2-p90Rsk signaling pathway. p90Rsk and Plk1 phosphorylate and stabilize **Emi2 (Erp1/Fbxo43)**.
* **Target:** Emi2 directly binds and inhibits the APC/C cofactor **Cdc20**.
* **Outcome:** The APC/C cannot ubiquitinate Cyclin B or Securin. MPF activity remains elevated, locking the secondary oocyte in Metaphase II with aligned chromosomes and stable k-fibers. The oocyte is ovulated into the fallopian tube in this arrested state.

### 9.6 Fertilization Trigger & Completion of Meiosis II
Fertilization is the obligate physiological event that breaks the Metaphase II CSF block:
1. **Sperm-Oocyte Binding:** The capacitated sperm penetrates the cumulus oophorus and binds the zona pellucida (primary ligand ZP2). Acrosome-reacted sperm binds the oocyte plasma membrane via interaction between sperm-surface **IZUMO1** and oocyte receptor **JUNO** (CD9 facilitates).
2. **Delivery of PLC$\zeta$:** Upon membrane fusion, the sperm delivers its soluble cytoplasmic factor: **Phospholipase C zeta (PLC$\zeta$)** directly into the ooplasm.
3. **Intracellular Calcium Oscillations:** PLC$\zeta$ hydrolyzes phosphatidylinositol 4,5-bisphosphate ($\text{PIP}_2$) to produce inositol 1,4,5-trisphosphate ($\text{IP}_3$) and diacylglycerol (DAG). $\text{IP}_3$ binds $\text{IP}_3\text{R1}$ receptors on the endoplasmic reticulum, releasing repetitive spikes of intracellular calcium ($\text{Ca}^{2+}$). These calcium oscillations persist for several hours at 10–20 minute intervals.
4. **CSF Destruction:** Elevated cytosolic $\text{Ca}^{2+}$ binds calmodulin, activating **CaMKII$\gamma$**. CaMKII$\gamma$ phosphorylates Emi2, creating a phosphodegron recognized by the $\text{SCF}^{\beta\text{-TrCP}}$ ubiquitin ligase, which targets Emi2 for rapid proteasomal destruction.
5. **Meiotic Exit II:** Loss of Emi2 releases APC/C-Cdc20. Securin and Cyclin B are degraded. Separase is activated and cleaves the centromeric REC8 cohesin rings. Sister chromatids disjoin to opposite poles.
6. **Asymmetric Cytokinesis II:** The cortical spindle directs actomyosin constriction, extruding the **Second Polar Body (PB2)** ($n = 23$ single-chromatid chromosomes).
7. **Pronuclear Formation:** The remaining 23 maternal single chromatids decondense and assemble the **Female Pronucleus**. Concurrently, the sperm nucleus decondenses (protamines are exchanged for maternal histones) to form the **Male Pronucleus**. The fertilized zygote enters interphase of its first mitotic cycle containing two distinct haploid pronuclei ($2\text{PN}$).

---

## 10. Canonical Spermatogenesis Model

Human spermatogenesis is a continuous, lifelong process executing symmetric divisions, extensive epigenetic remodeling, and radical cellular morphing within an immunologically privileged testicular niche.

```mermaid
graph TD
    A[Type A Spermatogonia<br/>Stem Cell Self-Renewal] -->|Mitosis| B[Type B Spermatogonia<br/>Committed Differentiation]
    B -->|Mitosis| C[Preleptotene Primary Spermatocytes<br/>Basal Compartment]
    C -->|Traverse Blood-Testis Barrier| D[Adluminal Compartment<br/>Leptotene/Zygotene/Pachytene Primary Spermatocytes]
    D -->|Meiosis I Division| E[Secondary Spermatocytes<br/>Haploid n=23, 2C]
    E -->|Meiosis II Division| F[Round Spermatids<br/>Haploid n=23, 1C]
    F -->|Spermiogenesis| G[Elongated Spermatids<br/>Histone->Protamine Replacement]
    G -->|Spermiation| H[Spermatozoa<br/>Released into Tubule Lumen]
```

### 10.1 Anatomical Architecture & The Blood-Testis Barrier
Spermatogenesis occurs within the **seminiferous tubules** of the testes:
* **Sertoli Cells:** Somatic nurse cells that extend from the tubule basal lamina to the central lumen. Adjacent Sertoli cells form specialized tight junctions (claudin-11, occludin, JAM-A), dividing the seminiferous epithelium into:
  1. *Basal Compartment:* Open to systemic interstitial fluid; houses mitotic spermatogonia.
  2. *Adluminal Compartment:* Sealed from systemic circulation and immune surveillance; houses all primary spermatocytes undergoing meiosis, secondary spermatocytes, and spermatids.
* **The Blood-Testis Barrier (BTB):** Essential for maintaining a distinct hypertonic, potassium- and steroid-rich microenvironment and shielding recombining/haploid germ cells (which express novel meiotic antigens) from autoimmune destruction. Preleptotene spermatocytes traverse the BTB without breaching barrier integrity through coordinated disassembly of tight junctions above the cell and reassembly beneath it.
* **Leydig Cells:** Situated in the interstitial stroma between tubules. Under stimulation by LH from the anterior pituitary, Leydig cells synthesize and secrete **testosterone**, which diffuses into the tubules to support Sertoli cell function and meiotic progression.

### 10.2 Cellular Lineage Sequence
1. **Spermatogonia ($2n, 2C$):**
   - *Type A-dark ($\text{A}_d$):* Reserve stem cells with quiescent, condensed chromatin.
   - *Type A-pale ($\text{A}_p$):* Active stem cells dividing mitotically to self-renew and produce Type B cells.
   - *Type B:* Committed progenitors dividing mitotically with incomplete cytokinesis, forming syncytial cysts joined by intercellular cytoplasmic bridges.
2. **Primary Spermatocytes ($2n, 4C$):**
   - Type B daughters undergo premeiotic DNA replication to become **preleptotene primary spermatocytes**.
   - Cells migrate across the BTB into the adluminal compartment and proceed through leptotene, zygotene, pachytene (~16 days in humans), diplotene, and diakinesis.
   - Complete Meiosis I via symmetric cytokinesis, yielding two secondary spermatocytes.
3. **Secondary Spermatocytes ($n, 2C$):**
   - Short-lived cells (~8 hours) with 23 duplicated chromosomes. Rapidly enter Meiosis II without pause.
4. **Round Spermatids ($n, 1C$):**
   - Haploid, spherical cells containing 23 single-chromatid chromosomes. Four viable spermatids arise from each initiating primary spermatocyte.

### 10.3 Spermiogenesis: Cytological Metamorphosis
Round spermatids undergo extensive structural differentiation (**spermiogenesis**) without further division:
1. **Acrosome Assembly:** The Golgi apparatus produces proacrosomal granules that coalesce into a single membrane-bound acrosomal vesicle. The vesicle spreads over the anterior two-thirds of the condensing nucleus, packaging hyaluronidase and acrosin (proteolytic enzymes required for zona pellucida penetration).
2. **Flagellar Biogenesis:** The centriole pair migrates to the pole opposite the acrosome. The distal centriole serves as the basal body, polymerizing microtubules into the classic **axoneme** ($9+2$ doublet microtubule arrangement). Outer dense fibers and a fibrous sheath encase the axoneme.
3. **Mitochondrial Sheath Compaction:** Mitochondria migrate from the general cytoplasm and align in a tight helical sheath around the proximal flagellum, forming the **midpiece** (metabolic engine producing ATP for flagellar propulsion).
4. **Epigenetic Protamination:**
   - Hyperacetylation of histones facilitates their removal by ubiquitin-dependent proteasomal degradation.
   - Transition nuclear proteins (TNP1, TNP2) temporarily replace histones.
   - **Protamines (PRM1 and PRM2)** replace TNPs. Protamines are small, highly basic arginine- and cysteine-rich proteins that bind DNA minor grooves and crosslink via disulfide bridges, condensing sperm chromatin into an inert crystalline toroidal state ~6 times denser than mitotic chromosomes.
   - **Retention of Histones:** In humans, **85–95%** of histones are replaced; **5–15%** of histones remain bound at specific genomic promoters, preserving paternal epigenetic marks for early embryo development.
5. **Cytoplasmic Elimination & Spermiation:** Surplus cytoplasm, organelles, and ribosomes are extruded into a membrane bag termed the **residual body**. Sertoli cells phagocytose the residual body. The mature spermatozoon is released into the tubule lumen (**spermiation**).

### 10.4 Timing and Logistics of Human Spermatogenesis
* **Cycle Duration:** A complete cycle from a Type B spermatogonium to an ejaculated spermatozoon requires **$64 \pm 2$ days** in the human testis.
* **Epididymal Transit:** Spermatozoa travel through the efferent ductules into the **epididymis** (caput $\to$ corpus $\to$ cauda), spending **10 to 14 days** undergoing biochemical maturation (surface glycoprotein remodeling, acquiring progressive forward motility and zona-binding capacity). Total timeline: ~74–78 days.
* **Continuous Asynchronous Wave:** Spermatogenesis is organized into six recognized cellular associations (stages I to VI of the seminiferous epithelium) along the length of the tubule. Every 16 days, a new cohort initiates division at any given anatomical location, ensuring continuous, unceasing sperm production (~100 million sperm per day in healthy adult males) throughout adult life.

---

## 11. Human Reproductive Anatomy Model

The simulation organizes female and male anatomy into nested hierarchical systems to allow seamless multi-scale navigation from whole-body scale down to cellular and chromosomal structures.

### 11.1 Female Reproductive System Hierarchy
```
Level 0: Whole Body (~1.7 m)
  ↓
Level 1: Female Pelvic Anatomy (~20 cm)
  - Bony Pelvis, Bladder, Uterus, Fallopian Tubes, Ovaries, Vagina
  ↓
Level 2: Internal Genital Organs (~5-10 cm)
  - Uterus (Fundus, Body, Cervix, Endometrium, Myometrium)
  - Fallopian Tube (Fimbriae, Infundibulum, Ampulla [Fertilization Site], Isthmus)
  - Ovary (Tunica Albuginea, Cortex, Medulla, Hilum)
  ↓
Level 3: Ovarian Cortex Functional Architecture (~1-2 cm)
  - Ovarian Stroma, Primordial Follicle Pool, Growing Follicles, Corpus Luteum
  ↓
Level 4: Ovarian Follicle Anatomy (~50 µm - 20 mm)
  - Theca Externa & Interna, Mural Granulosa, Basal Lamina
  - Antrum (Follicular Fluid), Cumulus Oophorus, Corona Radiata
  - Zona Pellucida (~10-15 µm coat)
  ↓
Level 5: The Human Oocyte (~110-120 µm)
  - Oolemma, Cortical Granules, Ooplasm, Germinal Vesicle / Meiotic Spindle
```

### 11.2 Male Reproductive System Hierarchy
```
Level 0: Whole Body (~1.7 m)
  ↓
Level 1: Male Pelvic Anatomy (~30 cm)
  - Scrotum, Testes, Epididymis, Vas Deferens, Seminal Vesicles, Prostate, Urethra
  ↓
Level 2: Testis Gross Anatomy (~4-5 cm)
  - Tunica Vaginalis, Tunica Albuginea, Testicular Lobules (200-300 lobules)
  - Rete Testis, Efferent Ductules
  ↓
Level 3: Seminiferous Tubule Microarchitecture (~200 µm diameter)
  - Peritubular Myoid Cells, Interstitial Space (Leydig Cells, Capillaries)
  - Basal Lamina, Sertoli Cell Network
  ↓
Level 4: Seminiferous Epithelium Compartments (~50-100 µm)
  - Basal Compartment (Spermatogonia, Preleptotene Spermatocytes)
  - Blood-Testis Barrier (Claudin-11 Sertoli-Sertoli Tight Junctions)
  - Adluminal Compartment (Primary/Secondary Spermatocytes, Spermatids)
  - Tubule Lumen (Released Spermatozoa)
  ↓
Level 5: The Human Spermatozoon (~50-60 µm total length)
  - Head (Acrosome, Condensed Nucleus, ~5 µm)
  - Neck (Centriole / Centrosome, ~1 µm)
  - Midpiece (Mitochondrial Sheath, Axoneme, ~5 µm)
  - Principal Piece (Fibrous Sheath, Axoneme, ~40-45 µm)
  - End Piece (~5 µm)
```

---

## 12. Chromosome / Chromatid / DNA / Ploidy Tables

To eliminate ambiguity across all modules, the following tables define the precise mathematical state of chromosomes, chromatids, DNA content, and ploidy for every stage.

### 12.1 Terminological Conventions
* **Chromosome Number ($N_{chr}$):** Count of independent, physically distinct functional chromosome units. A replicated chromosome composed of two sister chromatids joined at a single centromere counts as **ONE chromosome**. Once sister chromatids physically separate at anaphase, each is immediately counted as **ONE independent chromosome**.
* **Chromatid Number ($N_{chr'd}$):** Count of individual structural DNA-protein chromatid arms. Before replication: 1 chromatid per chromosome. After replication: 2 sister chromatids per chromosome.
* **DNA Content ($C$):** Mass of genomic DNA relative to an unreplicated haploid gamete ($1C \approx 3.3 \text{ pg DNA}$). A normal somatic G1 cell has $2C$ DNA content; a post-replication G2/metaphase cell has $4C$ DNA content.
* **Ploidy ($n$):** Number of complete sets of homologous chromosomes. Human somatic cells are diploid ($2n = 46$); mature human gametes are haploid ($n = 23$).

### 12.2 Somatic Mitosis Table (Human Diploid Cell, $2n = 46$)
```
┌─────────────────┬────────┬──────────────┬────────────┬─────────────┬──────────────────────────┬────────────────────────┐
│ Stage           │ Ploidy │ Chromosomes  │ Chromatids │ DNA Content │ Sister Chromatid State   │ Nuclear State          │
├─────────────────┼────────┼──────────────┼────────────┼─────────────┼──────────────────────────┼────────────────────────┤
│ G1 Phase        │ 2n     │ 46           │ 46         │ 2C          │ Unreplicated             │ Intact                 │
│ S Phase (Prog)  │ 2n     │ 46           │ 46 → 92    │ 2C → 4C     │ Cohesion Establishing    │ Intact                 │
│ G2 Phase        │ 2n     │ 46           │ 92         │ 4C          │ Cohered (Arms + Cent)    │ Intact                 │
│ Prophase        │ 2n     │ 46           │ 92         │ 4C          │ Arm Cohesion Shedding    │ Intact (Lamins Phosph) │
│ Prometaphase    │ 2n     │ 46           │ 92         │ 4C          │ Centromeric Cohesion     │ Dispersed (NEBD)       │
│ Metaphase       │ 2n     │ 46           │ 92         │ 4C          │ Centromeric Cohesion     │ Absent                 │
│ Anaphase        │ 2n*    │ 46 → 92      │ 92         │ 4C          │ Cleaved (Separating)     │ Absent                 │
│ Telophase       │ 2n     │ 46 (per pole)│ 46 (pole)  │ 2C (pole)   │ Disjoined                │ Reforming (Two Nuclei) │
│ Cytokinesis Out │ 2n     │ 46 (cell)    │ 46 (cell)  │ 2C (cell)   │ 1 Chromatid / Chromosome │ Complete (Two Cells)   │
└─────────────────┴────────┴──────────────┴────────────┴─────────────┴──────────────────────────┴────────────────────────┘
```
*\*Note on Anaphase Ploidy:* While the instantaneous chromosome count is 92 within a single dividing cytoplasmic volume, the cell remains biologically **diploid ($2n$)** because it contains two parental sets of 23 duplicated chromosome lineages, not four distinct homologous sets.

### 12.3 Eukaryotic Meiosis Table (Human Germline, Starting $2n = 46$)
```
┌─────────────────────┬────────┬─────────────┬────────────┬─────────────┬───────────────────────┬────────────────────────┐
│ Stage               │ Ploidy │ Chromosomes │ Chromatids │ DNA Content │ Homolog Pairing State │ Sister Cohesion State  │
├─────────────────────┼────────┼─────────────┼────────────┼─────────────┼───────────────────────┼────────────────────────┤
│ Premeiotic G1       │ 2n     │ 46          │ 46         │ 2C          │ Unpaired              │ Unreplicated           │
│ Premeiotic S (Done) │ 2n     │ 46          │ 92         │ 4C          │ Unpaired              │ Rec8 Cohesin Loaded    │
│ Leptotene           │ 2n     │ 46          │ 92         │ 4C          │ Axis Formation, DSBs  │ Cohered (REC8)         │
│ Zygotene            │ 2n     │ 46          │ 92         │ 4C          │ Synapsis In Progress  │ Cohered (REC8)         │
│ Pachytene           │ 2n     │ 46 (23 Biv) │ 92         │ 4C          │ Full Synaptonemal Cpx │ Cohered (REC8)         │
│ Diplotene / Dictyate│ 2n     │ 46 (23 Biv) │ 92         │ 4C          │ Desynapsed; Chiasmata │ Cohered (REC8)         │
│ Diakinesis          │ 2n     │ 46 (23 Biv) │ 92         │ 4C          │ Chiasmata Under Tens. │ Cohered (REC8)         │
│ Metaphase I         │ 2n     │ 46 (23 Biv) │ 92         │ 4C          │ Bivalents Aligned     │ Arm + Centromeric Rec8 │
│ Anaphase I          │ 2n → n │ 46 (23/pole)│ 92 (46/pole│ 4C (2C/pole)│ Homologs Disjoining   │ Arm REC8 Cleaved; Cent │
│                     │        │             │            │             │                       │ REC8 Protected (Sgo2)  │
│ Telophase I         │ n (ea) │ 23 (ea)     │ 46 (ea)    │ 2C (ea)     │ Disjoined             │ Centromeric Cohesion   │
│ Interkinesis        │ n      │ 23          │ 46         │ 2C          │ None                  │ Centromeric Cohesion   │
│ Prophase II         │ n      │ 23          │ 46         │ 2C          │ None                  │ Centromeric Cohesion   │
│ Metaphase II        │ n      │ 23          │ 46         │ 2C          │ None                  │ Centromeric Cohesion   │
│ Anaphase II         │ n      │ 23 → 46     │ 46 (23/pole│ 2C (1C/pole)│ None                  │ Centromeric REC8       │
│                     │        │             │            │             │                       │ Cleaved by Separase    │
│ Gametes (Final)     │ n      │ 23          │ 23         │ 1C          │ None                  │ Disjoined (Single Chr) │
└─────────────────────┴────────┴─────────────┴────────────┴─────────────┴───────────────────────┴────────────────────────┘
```

### 12.4 Human Female Oogenesis Table
```
┌─────────────────────┬──────────────────────┬─────────────┬─────────────┬─────────────┬─────────────────────────────┐
│ Developmental Stage │ Meiotic Milestone    │ Ploidy/Chr  │ Chromatids  │ DNA Content │ Physiological Context       │
├─────────────────────┼──────────────────────┼─────────────┼─────────────┼─────────────┼─────────────────────────────┤
│ PGC (Wk 4-8 Gest)   │ Mitotic Expansion    │ 2n = 46     │ 46          │ 2C          │ Migrating / Genital Ridge   │
│ Oogonium (Wk 9-20)  │ Mitotic Expansion    │ 2n = 46     │ 46 → 92     │ 2C → 4C     │ Syncytial Germ Cell Nest    │
│ Primary Oocyte      │ Leptotene / Pachytene│ 2n = 46     │ 92          │ 4C          │ Fetal Ovary (2nd Trimester) │
│ Primary Oocyte      │ Dictyate Arrest (GV) │ 2n = 46     │ 92          │ 4C          │ Primordial Follicle (Dormant│
│                     │                      │ (23 Bival)  │             │             │ for 12 to 50 Years)         │
│ Resuming Oocyte     │ GVBD → Anaphase I    │ 2n = 46     │ 92          │ 4C          │ Preovulatory Follicle post- │
│                     │                      │             │             │             │ LH Surge                    │
│ First Polar Body    │ Byproduct of Div I   │ n = 23      │ 46          │ 2C          │ Degenerates in Perivitelline│
│ Secondary Oocyte    │ Metaphase II Arrest  │ n = 23      │ 46          │ 2C          │ Ovulated Egg in Fallopian   │
│                     │                      │             │             │             │ Tube Ampulla awaiting sperm │
│ Second Polar Body   │ Byproduct of Div II  │ n = 23      │ 23          │ 1C          │ Extruded upon Fertilization │
│ Fertilized Zygote   │ Pronuclear Stage(2PN)│ 2n = 46*    │ 46          │ 2C*         │ 23 Mat + 23 Pat Unfused Chrs│
└─────────────────────┴──────────────────────┴─────────────┴─────────────┴─────────────┴─────────────────────────────┘
```
*\*Note on Pronuclear Zygote:* Prior to syngamy and first mitotic S-phase, the zygote contains two separate haploid pronuclei ($n = 23, 1C$ each), totaling $2n = 46$ chromosomes and $2C$ DNA content across the single shared zygotic cytoplasm.

### 12.5 Human Male Spermatogenesis Table
```
┌──────────────────────┬──────────────────────┬─────────────┬────────────┬─────────────┬─────────────────────────────┐
│ Cell Type            │ Meiotic Stage        │ Ploidy/Chr  │ Chromatids │ DNA Content │ Anatomical Compartment      │
├──────────────────────┼──────────────────────┼─────────────┼────────────┼─────────────┼─────────────────────────────┤
│ Spermatogonium A     │ Stem Mitosis         │ 2n = 46     │ 46         │ 2C          │ Basal Compartment           │
│ Spermatogonium B     │ Committed Mitosis    │ 2n = 46     │ 46 → 92    │ 2C → 4C     │ Basal Compartment           │
│ Primary Spermatocyte │ Preleptotene S-Phase │ 2n = 46     │ 92         │ 4C          │ Crossing Blood-Testis Barrier
│ Primary Spermatocyte │ Prophase I (Pachytene│ 2n = 46(23B)│ 92         │ 4C          │ Adluminal Compartment       │
│ Primary Spermatocyte │ Metaphase/Anaphase I │ 2n = 46     │ 92         │ 4C          │ Adluminal Compartment       │
│ Secondary Spermatoc. │ Interkinesis / M-II  │ n = 23      │ 46         │ 2C          │ Adluminal Compartment       │
│ Round Spermatid      │ Post-Meiotic Haploid │ n = 23      │ 23         │ 1C          │ Adluminal Compartment       │
│ Elongated Spermatid  │ Spermiogenesis       │ n = 23      │ 23         │ 1C          │ Crypts of Sertoli Cells     │
│ Spermatozoon         │ Mature Gamete        │ n = 23      │ 23         │ 1C          │ Tubule Lumen / Epididymis   │
└──────────────────────┴──────────────────────┴─────────────┴────────────┴─────────────┴─────────────────────────────┘
```

---

## 13. Canonical 3D Object Model

Every biological structure rendered in the simulation is defined as an entity in the scene graph with designated parent-child relationships, appearance lifecycles, and visual representations.

### 13.1 Cellular & Compartmental Entities
1. **Whole Cell (`Entity_Cell`)**
   - *Parent:* Tissue Environment (`Entity_Tissue`)
   - *Lifespan:* Persistent (cleaves into 2 daughter cells at cytokinesis).
   - *Geometry:* Deformable ellipsoid/sphere; transitions from flattened interphase geometry to rounded mitotic sphere, then dumbbells into an ingressing cleavage furrow.
   - *Selectable:* Yes. *Inspectable:* Yes.
2. **Nucleus (`Entity_Nucleus`)**
   - *Parent:* `Entity_Cell`
   - *Lifespan:* Interphase through Prophase; disperses at NEBD; re-emerges in Telophase.
   - *Geometry:* Bounded spherical volume inside cell.
3. **Nuclear Envelope (`Entity_NuclearEnvelope`)**
   - *Parent:* `Entity_Nucleus`
   - *Lifespan:* Interphase through late Prophase/Diakinesis; breaks down in Prometaphase; reassembles in Telophase.
   - *Visual Representation:* Double lipid bilayer embedded with octagonal nuclear pore complexes; disassembles into fluorescent membrane vesicles that withdraw into the ER meshwork.
4. **Nucleolus (`Entity_Nucleolus`)**
   - *Parent:* `Entity_Nucleus`
   - *Lifespan:* Interphase to mid-Prophase; reassembles in Telophase.
   - *Visual Representation:* Dense, granular subnuclear condensate.

### 13.2 Chromosomal & Genomic Entities
5. **Chromatin Fiber (`Entity_Chromatin`)**
   - *Parent:* `Entity_Nucleus`
   - *Visual Representation:* 10-nm "beads-on-a-string" nucleosome filament (DNA wrapped around histone octamers) forming loops via condensin extrusion.
6. **Mitotic Chromosome (`Entity_Chromosome`)**
   - *Parent:* `Entity_Nucleus` (Prophase) $\to$ `Entity_Spindle` (Prometaphase-Anaphase) $\to$ Daughter `Entity_Nucleus` (Telophase).
   - *Visual Representation:* Dense, cylindrical condensed chromatid pair pinched at the centromere.
7. **Sister Chromatid (`Entity_SisterChromatid`)**
   - *Parent:* `Entity_Chromosome`
   - *Visual Representation:* Longitudinal half of a replicated chromosome; contains one continuous double-stranded DNA molecule.
8. **Centromere (`Entity_Centromere`)**
   - *Parent:* `Entity_Chromosome`
   - *Visual Representation:* Primary constriction on chromosome; specialized chromatin domain containing CENP-A nucleosomes.
9. **Inner Kinetochore / CCAN (`Entity_Kinetochore_Inner`)**
   - *Parent:* `Entity_Centromere`
   - *Visual Representation:* Dense proteinaceous plaque (CENP-C, CENP-T, CENP-N) assembled directly on CENP-A chromatin.
10. **Outer Kinetochore / KMN (`Entity_Kinetochore_Outer`)**
    - *Parent:* `Entity_Kinetochore_Inner`
    - *Visual Representation:* Crescent-shaped fibrous crown and protein platform (KNL1, Mis12, Ndc80 complexes); extends Ndc80 coiled-coils outward to capture microtubule plus-ends.
11. **Bivalent / Tetrad (`Entity_Bivalent`)**
    - *Parent:* Meiotic `Entity_Nucleus` / `Entity_Spindle`
    - *Visual Representation:* Physical association of two homologous chromosomes (4 chromatids total), aligned parallel during pachytene, cross-shaped during diplotene/diakinesis with visible chiasmata.
12. **Synaptonemal Complex (`Entity_SynaptonemalComplex`)**
    - *Parent:* `Entity_Bivalent`
    - *Lifespan:* Zygotene to Diplotene.
    - *Visual Representation:* Tripartite ladder: two lateral elements (SYCP2/3, thickness ~30–50 nm) separated by a ~100 nm central space containing transverse filaments (SYCP1) and a dense longitudinal central element (SYCE1-3, TEX12).
13. **Chiasma (`Entity_Chiasma`)**
    - *Parent:* `Entity_Bivalent`
    - *Lifespan:* Diplotene to Anaphase I.
    - *Visual Representation:* X-shaped physical crossing-over point where non-sister chromatids exchange arms, maintaining bivalent cohesion under tension.

### 13.3 Cytoskeletal & Spindle Entities
14. **Centrosome (`Entity_Centrosome`)**
    - *Parent:* `Entity_Cell`
    - *Visual Representation:* Orthogonal pair of barrel-shaped centrioles (cylinders of 9 triplet microtubules, length ~450 nm, diameter ~200 nm) encased in an amorphous, cloud-like Pericentriolar Material (PCM) nucleating microtubules. (Note: absent in human oocytes).
15. **Kinetochore Microtubule / K-Fiber (`Entity_Microtubule_Kinetochore`)**
    - *Parent:* `Entity_Spindle`
    - *Visual Representation:* Parallel bundle of 15–25 hollow cylindrical microtubules (outer diameter 25 nm) extending from spindle pole to outer kinetochore.
16. **Interpolar Microtubule (`Entity_Microtubule_Interpolar`)**
    - *Parent:* `Entity_Spindle`
    - *Visual Representation:* Dynamic microtubules emanating from opposing poles that interdigitate at the spindle midzone, coated with kinesin-5 and centralspindlin.
17. **Astral Microtubule (`Entity_Microtubule_Astral`)**
    - *Parent:* `Entity_Spindle`
    - *Visual Representation:* Starburst microtubules radiating outward from centrosomes toward the cell cortex.
18. **Contractile Ring (`Entity_ContractileRing`)**
    - *Parent:* `Entity_Cell`
    - *Lifespan:* Anaphase B to late Telophase.
    - *Visual Representation:* Dense circumferential belt of antiparallel actin filaments and non-muscle myosin II bundles anchored to the plasma membrane.
19. **Midbody (`Entity_Midbody`)**
    - *Parent:* `Entity_Cell`
    - *Lifespan:* Late Telophase to Abscission.
    - *Visual Representation:* Narrow intercellular cytoplasmic bridge (length ~2–5 $\mu\text{m}$) containing tightly packed antiparallel microtubule bundles and central electron-dense matrix.

---

## 14. Object Relationship Graph

The simulation object model is structured as an explicit Directed Acyclic Graph (DAG) representing compositional hierarchies and dynamic stage-dependent parentage:

```
[Entity_Cell]
   │
   ├── [Entity_Centrosome] (Mitosis & Male Meiosis only)
   │      ├── [Centriole_Mother]
   │      ├── [Centriole_Daughter]
   │      └── [Pericentriolar_Material_PCM]
   │
   ├── [Entity_Spindle]
   │      ├── [Entity_Microtubule_Astral]
   │      ├── [Entity_Microtubule_Interpolar]
   │      └── [Entity_Microtubule_Kinetochore (k-fiber)]
   │
   ├── [Entity_Nucleus] (Interphase, Prophase, Telophase)
   │      ├── [Entity_NuclearEnvelope]
   │      │      └── [Entity_NuclearPoreComplex]
   │      ├── [Entity_Nucleolus]
   │      └── [Entity_Chromatin]
   │
   ├── [Entity_Chromosome] (or [Entity_Bivalent] in Meiosis I)
   │      │
   │      ├── [Entity_SisterChromatid_A]
   │      │      ├── [Chromatid_Arm_p]
   │      │      ├── [Chromatid_Arm_q]
   │      │      └── [Entity_Telomere]
   │      │
   │      ├── [Entity_SisterChromatid_B]
   │      │      ├── [Chromatid_Arm_p]
   │      │      ├── [Chromatid_Arm_q]
   │      │      └── [Entity_Telomere]
   │      │
   │      ├── [Entity_Centromere]
   │      │      ├── [Inner_Centromeric_Heterochromatin]
   │      │      │      └── [Cohesin_Complex_Pool] (Rec8 / Rad21)
   │      │      ├── [Entity_Kinetochore_Inner (CCAN)]
   │      │      └── [Entity_Kinetochore_Outer (KMN)]
   │      │             ├── [Ndc80_Complex]
   │      │             ├── [Mis12_Complex]
   │      │             └── [KNL1_Complex]
   │      │
   │      └── (Meiosis I Specific Attachments):
   │             ├── [Entity_SynaptonemalComplex] (Zygotene-Diplotene)
   │             │      ├── [Lateral_Element_A] (SYCP2/3)
   │             │      ├── [Lateral_Element_B] (SYCP2/3)
   │             │      ├── [Transverse_Filaments] (SYCP1)
   │             │      └── [Central_Element] (SYCE1-3, TEX12)
   │             └── [Entity_Chiasma] (Diplotene-Anaphase I)
   │
   └── [Entity_CytokinesisApparatus] (Anaphase-Telophase)
          ├── [Entity_ContractileRing] (Actin-Myosin II)
          └── [Entity_Midbody] (Central Spindle Remnant + ESCRT-III)
```

---

## 15. Canonical Event Model

Biological processes are converted into discrete simulation events. Each event specifies its prerequisite state, triggering condition, affected objects, visible behavior, molecular driver, and failure states.

### 15.1 Mitotic Event Catalog
* **`EV_M01`: Origin Licensing**
  - *Prerequisite:* Mitotic exit; G1 phase with low CDK activity.
  - *Trigger:* ORC1-6 binds origin, recruits Cdc6 and Cdt1.
  - *Action:* Loads inactive MCM2-7 double hexamer at origins (Pre-RC).
  - *Visible Behavior:* No macro-structure change; chromatin remains diffuse.
  - *Molecular Driver:* Low CDK1/CDK2; Cdt1/Cdc6 active.
* **`EV_M02`: DNA Replication & Cohesion Establishment**
  - *Prerequisite:* G1/S restriction point passed.
  - *Trigger:* CDK2-Cyclin E/A and DDK kinase activation.
  - *Action:* Replisome fires bidirectionally; ESCO1/2 acetylates SMC3 subunit of cohesin, locking sister DNA duplexes inside topological rings.
  - *Visible Behavior:* Nucleus expands slightly; DNA content doubles ($2C \to 4C$).
* **`EV_M03`: Centrosome Duplication**
  - *Prerequisite:* S-phase entry.
  - *Trigger:* Plk4 kinase phosphorylates STIL and SAS-6.
  - *Action:* Cartwheel assembly initiates orthogonal daughter centriole growth from each mother centriole.
  - *Visible Behavior:* Two tiny centriolar buds appear adjacent to mother centrioles.
* **`EV_M04`: Chromatin Condensation Initiation**
  - *Prerequisite:* G2/M checkpoint passed (CDK1-Cyclin B active).
  - *Trigger:* CDK1 and Aurora B phosphorylate condensin II.
  - *Action:* Condensin II extrudes chromatin loops into dense cylindrical arrays.
  - *Visible Behavior:* Amorphous chromatin resolves into 46 individualized, thread-like chromosomes.
* **`EV_M05`: Centrosome Separation**
  - *Prerequisite:* Prophase entry.
  - *Trigger:* Kinesin-5 (Eg5) binds antiparallel interpolar microtubules; dynein pulls on astral MTs.
  - *Action:* Centrosomes migrate along nuclear envelope to opposite sides of the nucleus.
  - *Visible Behavior:* Two vibrant microtubule asters move apart across the nuclear surface.
* **`EV_M06`: Nuclear Envelope Breakdown (NEBD)**
  - *Prerequisite:* Late Prophase; high CDK1-Cyclin B activity.
  - *Trigger:* CDK1 phosphorylates nucleoporins and Lamins A, B, C.
  - *Action:* Nuclear lamina depolymerizes; nuclear envelope fragments into ER sheets.
  - *Visible Behavior:* Nuclear perimeter rapidly dissolves; cytoplasm and nucleoplasm merge; spindle microtubules rush into the chromosome territory.
* **`EV_M07`: Kinetochore Capture & Error Correction**
  - *Prerequisite:* NEBD complete; outer kinetochore assembled.
  - *Trigger:* Dynamic microtubule plus-ends contact outer kinetochore Ndc80 complexes.
  - *Action:* Lateral attachments convert to end-on k-fibers; Aurora B tension sensing detaches syntelic/monotelic errors.
  - *Visible Behavior:* Chromosomes are dynamically yanked, oscillated, and tugged toward and away from poles.
* **`EV_M08`: Chromosome Congression & Biorientation**
  - *Prerequisite:* Kinetochores captured.
  - *Trigger:* Balanced poleward k-fiber pulling forces combined with chromokinesin polar ejection forces.
  - *Action:* All 46 chromosomes align in a flat planar disk (metaphase plate).
  - *Visible Behavior:* Chromosomes settle into a tight equatorial row; oscillating movements dampen into steady-state alignment.
* **`EV_M09`: Spindle Assembly Checkpoint (SAC) Satisfaction**
  - *Prerequisite:* Metaphase alignment; tension on all 92 kinetochores.
  - *Trigger:* Tension displaces Mps1 kinase; MCC complex disassembles.
  - *Action:* Free Cdc20 binds and activates the E3 ubiquitin ligase APC/C.
  - *Visible Behavior:* SAC status overlay switches from Red (inhibited) to Green (satisfied).
* **`EV_M10`: Cohesin Cleavage & Anaphase Onset**
  - *Prerequisite:* SAC satisfied; APC/C-Cdc20 active.
  - *Trigger:* APC/C ubiquitinates securin and cyclin B, targeting them to the 26S proteasome; separase is freed.
  - *Action:* Separase cleaves the RAD21 kleisin subunit of centromeric cohesin.
  - *Visible Behavior:* Sister chromatids simultaneously snap apart across the entire genome.
* **`EV_M11`: Anaphase A Chromosome Segregation**
  - *Prerequisite:* Cohesin cleaved.
  - *Trigger:* Plus-end k-fiber depolymerization (MCAK/Kinesin-13) and minus-end flux.
  - *Action:* Single-chromatid chromosomes travel poleward with centromeres leading and arms trailing (V-shape).
  - *Visible Behavior:* Two symmetric clusters of 46 chromosomes stream toward opposite poles.
* **`EV_M12`: Anaphase B Spindle Elongation**
  - *Prerequisite:* Anaphase A underway.
  - *Trigger:* Kinesin-5 slides interpolar microtubules; cortical dynein pulls astral microtubules.
  - *Action:* The two spindle poles physically push apart; cell elongates axially.
  - *Visible Behavior:* The entire cell body elongates into an oval geometry.
* **`EV_M13`: Cleavage Furrow Specification & Contractile Ring Assembly**
  - *Prerequisite:* Central spindle assembled; falling CDK1 activity.
  - *Trigger:* Centralspindlin (MKLP1/CYK4) recruits ECT2, generating a localized band of RhoA-GTP at the cortex.
  - *Action:* RhoA activates formin and ROCK, assembling a circumferential actin-myosin II ring.
  - *Visible Behavior:* A visible shallow indentation appears around the cell equator.
* **`EV_M14`: Nuclear Envelope Reformation & Decondensation**
  - *Prerequisite:* Chromosomes arrive at poles; CDK1 completely inactivated.
  - *Trigger:* Phosphatases dephosphorylate lamins and nucleoporins.
  - *Action:* Endomembrane vesicles fuse around chromosomes; nuclear pores reassemble; condensin is released.
  - *Visible Behavior:* Two nuclear membranes coat the chromosome clusters; dense rod chromosomes fade into diffuse chromatin.
* **`EV_M15`: Furrow Ingression & Midbody Formation**
  - *Prerequisite:* Contractile ring active.
  - *Trigger:* Myosin II motor action contracts the actomyosin ring.
  - *Action:* Plasma membrane pinches inward until it encounters the central spindle, compacting it into the midbody.
  - *Visible Behavior:* Cell body cinches into an hourglass, leaving a narrow intercellular bridge.
* **`EV_M16`: ESCRT-Mediated Abscission**
  - *Prerequisite:* Chromatin bridges cleared from midbody (NoCut checkpoint cleared).
  - *Trigger:* ESCRT-III (CHMP4B) polymerizes into cones; Spastin severs midbody microtubules.
  - *Action:* Final plasma membrane fission separates the two cells.
  - *Visible Behavior:* Intercellular bridge narrows to a point and snaps cleanly, leaving two autonomous G1 cells.

### 15.2 Meiotic & Gametogenetic Event Catalog
* **`EV_Me01`: Meiotic Cohesin Loading**
  - *Prerequisite:* Premeiotic S-phase.
  - *Trigger:* Meiotic gene expression program.
  - *Action:* Cohesin complexes containing REC8, RAD21L, SMC1$\beta$, and STAG3 load along replicating chromosomes.
* **`EV_Me02`: Programmed Double-Strand Break Catalysis**
  - *Prerequisite:* Leptotene entry; chromosome axis assembled (SYCP2/3).
  - *Trigger:* SPO11-TOP6BL transesterase activation.
  - *Action:* Introduces 200–300 DNA double-strand breaks across the genome.
* **`EV_Me03`: Telomere Bouquet Formation**
  - *Prerequisite:* LINC complex attachment to nuclear envelope.
  - *Trigger:* Cytoplasmic dynein walks telomeres along nuclear envelope toward the centrosome/MTOC pole.
  - *Action:* Telomeres cluster into a compact footprint on the inner nuclear envelope.
* **`EV_Me04`: Synaptonemal Complex Assembly (Zippering)**
  - *Prerequisite:* DMC1/RAD51-mediated homologous strand invasion.
  - *Trigger:* Nucleation of transverse filaments (SYCP1) and central element (SYCE1-3, TEX12).
  - *Action:* SC polymerizes bidirectionally, zippering homologous axes ~100 nm apart.
* **`EV_Me05`: Crossover Resolution (Class I)**
  - *Prerequisite:* Pachytene; dHJ intermediates formed.
  - *Trigger:* MLH1-MLH3 endonuclease complex recruitment to designated crossover sites.
  - *Action:* Cleaves dHJs into reciprocal crossover products with crossover interference.
* **`EV_Me06`: Desynapsis & Chiasma Revelation**
  - *Prerequisite:* Diplotene entry.
  - *Trigger:* Phosphorylation and degradation of central element SC components.
  - *Action:* Homologs push apart, remaining tethered exclusively at crossover sites (Chiasmata).
* **`EV_Me07`: Dictyate Arrest Entry (Oogenesis Only)**
  - *Prerequisite:* Diplotene desynapsis complete in fetal oocyte.
  - *Trigger:* Enclosure by pre-granulosa cells; low intrinsic MPF.
  - *Action:* Chromatin partially decondenses into the Germinal Vesicle (GV); enters multi-decade dormancy.
* **`EV_Me08`: LH-Surge Meiotic Resumption**
  - *Prerequisite:* Preovulatory Graafian follicle; mid-cycle LH surge.
  - *Trigger:* Inactivation of cumulus NPR2; loss of cGMP influx into oocyte; PDE3A degrades cAMP.
  - *Action:* CDK1-Cyclin B (MPF) activates; drives Germinal Vesicle Breakdown (GVBD).
* **`EV_Me09`: Sister Kinetochore Mono-Orientation**
  - *Prerequisite:* Approaching Metaphase I.
  - *Trigger:* MEIKIN and Plk1 recruit bridging factors to fuse sister kinetochores.
  - *Action:* Both sister kinetochores of a homolog face the same spindle pole.
* **`EV_Me10`: Bivalent Metaphase I Biorientation**
  - *Prerequisite:* Mono-orientation established; chiasmata intact.
  - *Trigger:* K-fibers from opposing poles capture homologous kinetochore pairs; chiasma resists poleward pull.
  - *Action:* 23 bivalents align at equatorial plate under inter-homolog tension.
* **`EV_Me11`: Anaphase I Arm Cohesin Cleavage (Reductional Division)**
  - *Prerequisite:* SAC satisfied at Metaphase I; APC/C-Cdc20 active.
  - *Trigger:* Separase cleaves arm REC8 cohesin; centromeric REC8 is protected by SGO2-PP2A.
  - *Action:* Chiasmata dissolve; homologous chromosomes disjoin to opposite poles; sister chromatids remain glued.
* **`EV_Me12`: Asymmetric Cytokinesis I (Polar Body 1 Extrusion)**
  - *Prerequisite:* Cortically displaced spindle at Telophase I.
  - *Trigger:* Actomyosin contractile ring constricts adjacent to cortex.
  - *Action:* Extrudes first polar body (PB1) containing 23 duplicated chromosomes and minimal cytoplasm.
* **`EV_Me13`: Metaphase II Arrest Establishment (CSF)**
  - *Prerequisite:* Meiosis I complete; secondary oocyte forms Metaphase II spindle.
  - *Trigger:* Mos-MEK-ERK-p90Rsk signaling activates Emi2; Emi2 inhibits APC/C-Cdc20.
  - *Action:* Secondary oocyte arrests at Metaphase II awaiting fertilization.
* **`EV_Me14`: Sperm-Triggered Calcium Oscillations**
  - *Prerequisite:* Sperm-egg membrane fusion via IZUMO1-JUNO.
  - *Trigger:* Sperm delivers soluble PLC$\zeta$ into the ooplasm.
  - *Action:* PLC$\zeta$ generates $\text{IP}_3$, triggering repetitive $\text{Ca}^{2+}$ release oscillations from the ER.
* **`EV_Me15`: Meiosis II Exit & Polar Body 2 Extrusion**
  - *Prerequisite:* $\text{Ca}^{2+}$ oscillations activate CaMKII$\gamma$.
  - *Trigger:* CaMKII$\gamma$ triggers Emi2 degradation; APC/C-Cdc20 is freed; separase cleaves centromeric REC8.
  - *Action:* Sister chromatids separate; second polar body (PB2) is extruded; female pronucleus forms.
* **`EV_Me16`: Spermatid Protamination**
  - *Prerequisite:* Haploid round spermatid formed.
  - *Trigger:* Histone hyperacetylation and TNP transition.
  - *Action:* Protamines 1 and 2 replace 85–95% of histones, condensing the nucleus into a toroid crystalline structure.
* **`EV_Me17`: Spermiation**
  - *Prerequisite:* Acrosome, flagellum, and mitochondrial sheath complete.
  - *Trigger:* Sertoli cell disengages apical junctions and phagocytoses the residual body.
  - *Action:* Mature spermatozoon is released into the seminiferous tubule lumen.

---

## 16. State Transition Model

The state transition engine evaluates conditional triggers at every discrete biological time-step. The following transition tables define the state changes for the simulation core:

### 16.1 Mitotic State Machine Transition Table
```
┌─────────────────┬──────────────────────────────────────────┬─────────────────────────────┬──────────────────┐
│ Current State   │ State Guard / Required Precondition      │ Action / Molecular Driver   │ Next State       │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ G1 Phase        │ Growth factors present, DNA undamaged    │ CDK4/6-Cyclin D hyperphosph │ S Phase          │
│                 │ (Passage of Restriction Point)           │ pRb -> E2F transcribes S-gen│                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ S Phase         │ 100% genomic DNA replicated, no stalled  │ Inactivation of ATR-Chk1;   │ G2 Phase         │
│                 │ replication forks (Intra-S checkpoint OK)│ Accumulation of Cyclin B    │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ G2 Phase        │ Replicated genome intact, no DSBs        │ Cdc25 dephosphorylates Thr14│ Prophase         │
│                 │ (G2/M DNA damage checkpoint cleared)     │ /Tyr15 of CDK1 (MPF active) │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Prophase        │ Condensin II condensed, centrosomes sep, │ CDK1 phosphorylates lamins  │ Prometaphase     │
│                 │ Plk1/Wapl removed bulk arm cohesin       │ & nucleoporins -> NEBD      │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Prometaphase    │ All 46 chromosomes captured by spindle,  │ K-fibers stabilize; PEFs    │ Metaphase        │
│                 │ Aurora B error correction satisfied      │ push chromosomes to equator │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Metaphase       │ All 92 kinetochores amphitelic & under   │ Mps1 displaced; MCC disass- │ Anaphase         │
│                 │ tension (Spindle Assembly Checkpoint OK) │ embles; APC/C-Cdc20 active  │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Anaphase        │ Separase cleaved RAD21 cohesin; sister   │ Kinesin-13 plus-end depolym │ Telophase        │
│                 │ chromatids segregated to poles (A & B)   │ (Ana A) + Kinesin-5 slide(B)│                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Telophase       │ Chromosome clusters arrived at poles;    │ Lamins dephosphorylated;    │ Cytokinesis      │
│                 │ CDK1 inactivated via Cyclin B destruction│ vesicles coalesce to envelope│                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Cytokinesis     │ Furrow ingressed; chromatin bridge clear │ Centralspindlin/RhoA furrow;│ G1 Phase         │
│                 │ (Abscission/NoCut checkpoint cleared)    │ ESCRT-III membrane scission │ (2 Daughters)    │
└─────────────────┴──────────────────────────────────────────┴─────────────────────────────┴──────────────────┘
```

### 16.2 Meiotic State Machine Transition Table
```
┌─────────────────┬──────────────────────────────────────────┬─────────────────────────────┬──────────────────┐
│ Current State   │ State Guard / Required Precondition      │ Action / Molecular Driver   │ Next State       │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Premeiotic G1   │ Germline fate committed, nutrient OK     │ Premeiotic S entry, REC8    │ Premeiotic S     │
│                 │                                          │ cohesin expression          │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Premeiotic S    │ Replication complete, meiotic cohesin on │ REC8/STAG3 cohesion formed; │ Leptotene        │
│                 │ chromosome axis                          │ SPO11-TOP6BL complex binds  │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Leptotene       │ SYCP2/3 axial elements assembled;        │ SPO11 catalyzes 200-300 DSBs│ Zygotene         │
│                 │ Telomeres attached to LINC complex       │ Dynein clusters telomeres   │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Zygotene        │ Telomere bouquet formed; DMC1/RAD51      │ Transverse filaments (SYCP1)│ Pachytene        │
│                 │ strand invasion at homologous loci       │ polymerize central element  │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Pachytene       │ Full synapsis along all autosomes; XY    │ MLH1-MLH3 resolves dHJs into│ Diplotene        │
│                 │ body formed in males; crossovers resolved│ Class I crossover chiasmata │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Diplotene       │ SC central element stripped; chiasmata   │ Desynapsis completed;       │ [Dictyate Arrest │
│                 │ maintain physical homolog connection     │ Homologs repel each other   │ (Female)] OR     │
│                 │                                          │                             │ Diakinesis (Male)│
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Dictyate Arrest │ Oocyte in primordial follicle; CNP-NPR2  │ Elevated intra-oocyte cGMP  │ Resuming Oocyte  │
│ (Female Only)   │ cGMP supply active; high cAMP/PKA active │ inhibits PDE3A; MPF off     │ (Post-LH Surge)  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Diakinesis /    │ Bivalents maximally condensed; sister    │ CDK1-Cyclin B active; lamins│ Metaphase I      │
│ Resuming Oocyte │ kinetochores mono-oriented via MEIKIN    │ phosphorylated -> NEBD/GVBD │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Metaphase I     │ All 23 bivalents aligned at plate under  │ SAC satisfied; APC/C-Cdc20  │ Anaphase I       │
│                 │ tension across chiasmata (SAC cleared)   │ ubiquitinates securin/cycB  │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Anaphase I      │ Separase cleaves arm REC8 cohesin;       │ Chiasmata dissolve; homologs│ Telophase I      │
│                 │ SGO2-PP2A protects centromeric REC8      │ segregate; sisters co-seg   │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Telophase I     │ Homolog sets reach poles; spindle breaks │ Asymmetric (oocyte -> PB1)  │ Interkinesis     │
│                 │ down; no DNA replication permitted       │ or symmetric (male) cleavage│                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Interkinesis    │ Brief interval without DNA synthesis;    │ Spindle disassembles;       │ Prophase II      │
│                 │ Centrosomes/MTOCs duplicate              │ Chromatin slightly loosens  │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Prophase II     │ Rapid condensation of 23 duplicated chrs;│ New bipolar spindle forms;  │ Metaphase II     │
│                 │ Sister kinetochores revert to biorient   │ K-fibers capture sisters    │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Metaphase II    │ 23 chromosomes aligned at equator        │ [Female: CSF/Emi2 blocks    │ Anaphase II      │
│                 │ (Bi-orientation achieved)                │ APC/C -> Arrest] OR [Male:  │                  │
│                 │                                          │ SAC cleared -> Proceed]     │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Metaphase II    │ Sperm fuses with oocyte membrane;        │ CaMKIIgamma phosphorylates  │ Anaphase II      │
│ Arrest (Female) │ PLCzeta delivers repetitive Ca2+ spikes  │ Emi2 -> degraded by SCF     │ (Resumption)     │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Anaphase II     │ Centromeric SGO2 protection lifted;      │ Sister chromatids segregate │ Telophase II     │
│                 │ Separase cleaves centromeric REC8        │ as single-chromatid chrs    │                  │
├─────────────────┼──────────────────────────────────────────┼─────────────────────────────┼──────────────────┤
│ Telophase II    │ Chromatid sets reach opposite poles;     │ Reconstitution of nuclear   │ Haploid Gametes  │
│                 │ Complete cytokinesis                     │ envelope; extrusion of PB2  │ (4 Final Cells)  │
└─────────────────┴──────────────────────────────────────────┴─────────────────────────────┴──────────────────┘
```

---

## 17. Visual Behavior Specification

This section provides explicit visual choreography guidelines for 3D animators and visual designers, defining exact camera cues, physical transformations, and visual emphasis.

### 17.1 Mitotic Stage Choreography
1. **Interphase $\to$ Prophase Transition:**
   - *Visual Starting State:* A translucent spherical cell with an intact, glowing nuclear membrane. Inside, chromatin is a diffuse, semi-transparent iridescent fog occupying distinct "chromosome territories".
   - *Transformation:* The diffuse fog condenses along invisible central lines, gradually thickening into 46 identifiable worm-like threads. Condensation increases opacity and structural definition. Sister chromatids resolve as twin parallel cylinders pinched at the centromere. Simultaneously, two bright centrosome asters on the outer nuclear membrane nucleate dynamic microtubule spikes and push apart.
   - *Visual Emphasis:* Condensin-driven loop compaction. The nuclear envelope remains strictly intact.
2. **Prometaphase Search-and-Capture:**
   - *Visual Starting State:* 46 condensed chromosomes enclosed within the nuclear membrane.
   - *Transformation:* **NEBD occurs abruptly**—the nuclear membrane fractures into shimmering, dispersing vesicular sheets. Dynamic spindle microtubules invade the nuclear space. Microtubule plus-ends probe stochastically. Upon kinetochore contact, the chromosome snaps forward, experiencing dramatic directional tugs and rapid oscillations. Chromosomes with syntelic attachments rotate erratically until Aurora B release occurs.
   - *Visual Emphasis:* The dynamic instability of microtubules (rapid polymerizing green fibers vs. catastrophe depolymerizing fibers) and the mechanical tug-of-war on kinetochores.
3. **Metaphase Alignment:**
   - *Visual Starting State:* Oscillating chromosomes congregating toward the equatorial plane.
   - *Transformation:* Chromosomes align into a single, razor-sharp planar disk midway between the two centrosomes. Sister kinetochores visibly stretch apart under opposing tension. Small oscillatory jiggles persist around the plate, but net translational movement drops to zero.
   - *Visual Emphasis:* The mechanical equilibrium of balanced forces. The metaphase plate viewed edge-on is a clean line; viewed face-on down the spindle axis, it is a circular disk.
4. **Anaphase Cohesin Cleavage & Separation:**
   - *Visual Starting State:* Static metaphase alignment under high tension.
   - *Transformation:* **The Synchronous Cleavage Snap.** An instantaneous visual flash or pulse traverses the centromeres. All 46 sister chromatid pairs dissociate simultaneously. K-fibers rapidly shorten; centromeres lead the poleward march, causing chromosome arms to sweep backward into aerodynamic V-shapes. The two spindle poles push apart, elongating the cell cortex.
   - *Visual Emphasis:* Genome-wide synchrony of separase action. The transformation from 46 double-chromatid chromosomes into 92 single-chromatid chromosomes.
5. **Telophase & Cytokinesis:**
   - *Visual Starting State:* Two compact chromosome clusters at opposite spindle poles.
   - *Transformation:* Chromosomes lose their crisp boundaries, "fuzzing out" back into diffuse chromatin. Shimmering membrane vesicles coat each cluster, fusing into two new nuclear envelopes. Concurrently, an equatorial purse-string constricts the cell cortex into an hourglass shape, packing the central spindle into a bright midbody bridge.
   - *Visual Emphasis:* Mirror-image reversal of prophase condensation and NEBD.

### 17.2 The Decisive Anaphase I Frame (Meiosis I)
```
          ANAPHASE I SEPARATION (CRITICAL EDUCATIONAL CONTRAST)
          
     Pole 1 (North)                                 Pole 2 (South)
          ▲                                               ▲
          │                                               │
     [Homolog A]                                     [Homolog B]
   (2 Sister Chromatids                            (2 Sister Chromatids
    STILL JOINED at Centromere!)                    STILL JOINED at Centromere!)
          │                                               │
          ╰───────────────[CHIASMA RESOLVED]──────────────╯
                   (Arm REC8 Cleaved by Separase)
                   
   LABEL OVERLAY:
   - Homologs: "SEPARATING -> Reduces chromosome number from 46 to 23"
   - Sister Chromatids: "STAYING TOGETHER -> Centromeric Rec8 protected by Sgo2"
```
* **Visual Mandate:** Animators must render the two homologs pulling apart as two distinct, independent bodies, while **explicitly showing that each moving homolog consists of two conjoined sister chromatids** joined at a single pinched centromere. A persistent visual cue ("STAYING TOGETHER") must tag the sister centromeres, preventing any student from believing that sister chromatids separate at Meiosis I.

### 17.3 Female Oogenesis Visual Hallmarks
1. **The Multi-Decade Dictyate Pause:**
   - An explicit visual interstitial transition. The simulation frames the primary oocyte in its primordial follicle, the Germinal Vesicle glowing. The camera pulls back to the whole ovary, and an anatomical time-skip UI displays years advancing (e.g., "Age 0 $\to$ Puberty $\to$ Age 30"). The follicle remains static and dormant, emphasizing that the meiotic machinery is frozen in time.
2. **Acentrosomal Spindle & Cortical Migration:**
   - The oocyte spindle forms without centrioles. Instead of staying centered, an actin network visibly pulls the barrel-shaped meiotic spindle to the cell cortex, anchoring it directly beneath the oolemma.
3. **Extreme Cytokinetic Asymmetry:**
   - The cleavage furrow forms eccentrically directly over the cortically anchored spindle. The extruded first polar body is a microscopic droplet (~5–10 $\mu\text{m}$) compared to the enormous oocyte (~110–120 $\mu\text{m}$).
4. **Fertilization Calcium Wave:**
   - Upon sperm head fusion, a luminous wave of fluorescence ($\text{Ca}^{2+}$ release) initiates at the point of sperm entry and sweeps concentrically across the entire egg cytoplasm in 20–30 seconds. The wave recurs rhythmically every 10–15 minutes, driving Emi2 destruction and second polar body extrusion.

---

## 18. Zoom-Level Specification

The simulation architecture defines 12 discrete, continuous conceptual zoom levels (Levels 0 through 11). Each level establishes explicit visibility rules, interactive affordances, and educational objectives:

```
┌───────┬──────────────────────┬────────────────────────────────┬───────────────────────────────┐
│ Level │ Scale / Entity       │ Visible Objects                │ Hidden / Collapsed Objects    │
├───────┼──────────────────────┼────────────────────────────────┼───────────────────────────────┤
│ L0    │ Human Body (~1.7 m)  │ Whole body silhouette, gender  │ All internal organs, cells    │
│ L1    │ Organ System (~20 cm)│ Pelvic organs, gonads, tract   │ Whole body skin/muscles, cells│
│ L2    │ Organ Gross (~3-5 cm)│ Ovary, Testis, Uterus, Tubule  │ Pelvic bone/cavity, follicles │
│ L3    │ Tissue Architecture  │ Ovarian cortex, Sem. tubule x-s│ Whole organ exterior, single c│
│ L4    │ Cellular Microenv.   │ Follicle layers, Sertoli niche │ Stroma, distant tubules       │
│ L5    │ Whole Cell (~20-120µ)│ Cell membrane, cytoplasm, aster│ Follicle stroma, tissue layers│
│ L6    │ Nucleus / Spindle    │ Nuclear envelope, spindle, MTs │ Cytoplasmic organelles (mito) │
│ L7    │ Chromosome / Bivalent│ Condensed chromatids, bivalents│ Spindle astral rays, cortex   │
│ L8    │ Chromatid / Centrom. │ p/q arms, centromere constrict │ Other chromosomes (isolate)   │
│ L9    │ Kinetochore / Cohesin│ CCAN, KMN, k-fiber end, cohesin│ Rest of chromosome arms       │
│ L10   │ Chromatin / SC / DNA │ Nucleosome loops, SC elements  │ Whole cell, outer spindle     │
│ L11   │ Molecular Machine    │ Cohesin ring, SPO11, MCC, PLCζ │ Nucleosome fiber context      │
└───────┴──────────────────────┴────────────────────────────────┴───────────────────────────────┘
```

### Level-by-Level Specification Details
* **Level 0 (Organism Scale):** Contextualizes cell division in human health, growth, and reproduction. User selects somatic proliferation (mitosis) or gametogenesis (meiosis).
* **Level 1 (Organ System Scale):** Displays male or female internal reproductive systems or proliferative somatic tissues (e.g., intestinal crypts, basal skin epidermis).
* **Level 2 (Organ Scale):** 3D structural model of the ovary (showing follicular stages in cortex) or testis (showing coiled seminiferous tubules).
* **Level 3 (Tissue Architecture Scale):** Cross-sectional histology. In testis: seminiferous tubule cross-section revealing basal vs. adluminal compartments. In ovary: ovarian stroma with primordial, primary, secondary, and antral follicles.
* **Level 4 (Cellular Niche Scale):** Close-up of a Graafian follicle (theca, granulosa, antrum, cumulus oophorus, oocyte) or Sertoli nurse cell cradling spermatogenic stages.
* **Level 5 (Single Cell Scale):** The primary operating canvas for the division state machine. Complete cell body, plasma membrane, cortical cytoskeletal dynamics, and polar body extrusion.
* **Level 6 (Subcellular / Spindle Scale):** High-resolution visualization of spindle architecture (astral, interpolar, k-fibers), centrosomes (mitosis/spermatogenesis), and nuclear envelope assembly/disassembly.
* **Level 7 (Chromosomal Scale):** Individualized chromosome view. Chromosome karyotype inspection ($1\text{ to }22, \text{X}, \text{Y}$); bivalent morphology, chiasma counting, and homolog alignment.
* **Level 8 (Chromatid / Centromere Scale):** Structural dissection of sister chromatid arms, centromeric primary constriction, and telomeric caps.
* **Level 9 (Kinetochore / Tension Scale):** Visualizes the inner CCAN foundation, outer KMN network, end-on microtubule attachments, Ndc80 stretching, and Aurora B tension-sensing phosphorylation states.
* **Level 10 (Macromolecular Complex Scale):** Electron-microscopy-level structural models: the tripartite synaptonemal complex (lateral vs. central elements), condensin loop arrays, and double Holliday junction joint molecules.
* **Level 11 (Atomic / Molecular Machinery Scale):** Schematic molecular representation of protein machines: the four-subunit cohesin ring topological entrapment, SPO11 transesterase dimer cleavage, the MCC-APC/C inhibitory interface, and PLC$\zeta$ catalytic cleavage of $\text{PIP}_2$.

---

## 19. Context-Aware Label Specification

Labels are dynamically generated based on a structured metadata schema. A selected biological structure updates its readout in response to current biological phase, active event, zoom depth, and physiological context.

### 19.1 Context-Aware Label Data Schema
```typescript
interface ContextAwareLabelPayload {
  objectId: string;
  canonicalName: string;
  anatomicalLocation: string;
  biologicalLevel: string; // "Tissue" | "Cellular" | "Chromosomal" | "Molecular"
  currentPhase: string;    // e.g., "Metaphase I"
  currentEvent: string;    // e.g., "EV_Me10: Bivalent Alignment"
  functionalRole: string;  // Detailed biological task currently executing
  whyItMatters: string;    // Clinical, genetic, or mechanical significance
  stateMetrics: {
    ploidy: string;        // "2n" or "n"
    chromosomeCount: number;
    chromatidCount: number;
    dnaContent: string;    // "1C", "2C", or "4C"
  };
  evidenceConfidence: "CONFIRMED" | "STRONGLY SUPPORTED" | "ACTIVE RESEARCH AREA" | "SIMPLIFIED MODEL" | "UNKNOWN";
  modelOrganismDependency?: string;
}
```

### 19.2 Worked Examples Across Core States

#### Example 1: Replicated Chromosome 7 during Mitotic Metaphase
* **OBJECT ID:** `CHR_07_MITOTIC`
* **CANONICAL NAME:** Replicated Human Chromosome 7
* **LOCATION:** Equatorial plane of mitotic spindle, somatic dividing cell
* **BIOLOGICAL LEVEL:** Chromosomal (Level 7)
* **CURRENT PHASE:** Mitotic Metaphase
* **CURRENT EVENT:** `EV_M08`: Biorientation & Metaphase Alignment
* **FUNCTIONAL ROLE:** Aligned at the metaphase plate; two identical sister chromatids are attached to k-fibers from opposite spindle poles via amphitelic biorientation.
* **WHY IT MATTERS:** Balanced tension across its two kinetochores silences local Spindle Assembly Checkpoint signaling, permitting global anaphase entry once all 46 chromosomes achieve identical alignment.
* **STATE METRICS:** Ploidy: $2n$ | Chromosome Count: 46 | Chromatid Count: 92 | DNA Content: $4C$
* **CONFIDENCE:** `CONFIRMED`

#### Example 2: Bivalent 21 during Meiotic Metaphase I (Oocyte)
* **OBJECT ID:** `BIV_21_OOCYTE`
* **CANONICAL NAME:** Homologous Bivalent 21 (Chromosome 21 Pair)
* **LOCATION:** Oocyte cortex, acentrosomal Meiosis I spindle
* **BIOLOGICAL LEVEL:** Chromosomal (Level 7)
* **CURRENT PHASE:** Meiotic Metaphase I
* **CURRENT EVENT:** `EV_Me10`: Bivalent Alignment Under Tension
* **FUNCTIONAL ROLE:** The maternal and paternal copies of Chromosome 21 are physically locked together by a single chiasma. Sister kinetochores on each homolog are mono-oriented to the same pole.
* **WHY IT MATTERS:** Chromosome 21 is the smallest human autosome with the lowest average crossover count. If the single obligate chiasma fails to form or prematurely dissolves, non-disjunction occurs, producing disomic gametes that cause Trisomy 21 (Down syndrome).
* **STATE METRICS:** Ploidy: $2n$ | Chromosome Count: 46 (23 Bivalents) | Chromatid Count: 92 | DNA Content: $4C$
* **CONFIDENCE:** `CONFIRMED`

#### Example 3: Synaptonemal Complex during Pachytene
* **OBJECT ID:** `SC_PACHYTENE`
* **CANONICAL NAME:** Mature Tripartite Synaptonemal Complex
* **LOCATION:** Inter-chromosomal space between homologous pairs, primary spermatocyte nucleus
* **BIOLOGICAL LEVEL:** Macromolecular (Level 10)
* **CURRENT PHASE:** Meiotic Prophase I (Pachytene)
* **CURRENT EVENT:** `EV_Me04`: Full Homolog Synapsis & Crossover Designation
* **FUNCTIONAL ROLE:** Proteinaceous ladder holding maternal and paternal axes precisely 100 nm apart along their entire length, scaffolding the repair of double-strand breaks into crossovers.
* **WHY IT MATTERS:** Mutations in human SC genes (*SYCP1*, *SYCP3*) cause complete meiotic arrest, azoospermia in males, and premature ovarian insufficiency in females.
* **STATE METRICS:** Ploidy: $2n$ | Chromosome Count: 46 (23 Bivalents) | Chromatid Count: 92 | DNA Content: $4C$
* **CONFIDENCE:** `CONFIRMED` (Structure); `ACTIVE RESEARCH AREA` (Pairing Search Mechanics)

#### Example 4: Secondary Oocyte at Metaphase II
* **OBJECT ID:** `CELL_OOCYTE_MII`
* **CANONICAL NAME:** Mature Secondary Oocyte (Ovulated Egg)
* **LOCATION:** Ampulla of the Fallopian Tube
* **BIOLOGICAL LEVEL:** Cellular (Level 5)
* **CURRENT PHASE:** Meiotic Metaphase II (CSF-Arrested)
* **CURRENT EVENT:** `EV_Me13`: Metaphase II Arrest
* **FUNCTIONAL ROLE:** Awaiting fertilization; Cytostatic Factor (Emi2) inhibits APC/C-Cdc20, preventing Cyclin B degradation and holding the acentrosomal spindle in stasis.
* **WHY IT MATTERS:** Prevents parthenogenetic development and keeps the egg primed for instantaneous division completion upon sperm fusion.
* **STATE METRICS:** Ploidy: $n$ | Chromosome Count: 23 | Chromatid Count: 46 | DNA Content: $2C$
* **CONFIDENCE:** `CONFIRMED` (Arrest phenomenon); `STRONGLY SUPPORTED` (Emi2 molecular mechanism)

---

## 20. Interaction Specification

The simulation interface provides an engine-independent interaction taxonomy designed to maximize active learning and conceptual mastery.

### 20.1 Camera Navigation
* **Orbit / Rotate:** Full 3-axis rotation around the center of mass of the currently selected biological structure.
* **Pan:** Translational movement across the active plane.
* **Continuous Multi-Scale Zoom:** Smooth logarithmic zoom traversing Levels 0 through 11.
* **Focus on Object:** Smooth interpolation centering the camera viewport on a selected chromosome, kinetochore, or organelle.
* **Orthographic Spindle-Axis View:** Single-click camera alignment directly down the spindle axis (viewing the metaphase plate face-on) or perpendicular to the spindle axis (viewing the metaphase plate edge-on).

### 20.2 Timeline & Temporal Controls
* **Interactive Scrubbing:** Scrub forward and backward across continuous processes (condensation, furrow ingression, spindle elongation).
* **Discrete Checkpoint Stepping:** Jump forward or backward between discrete biological gates (G1/S, G2/M, NEBD, SAC Clearance, Cohesin Cleavage, Abscission).
* **Speed Modulation:** $0.1\times$ (slow motion for rapid events like anaphase cleavage or calcium waves), $1.0\times$, $5.0\times$, $100\times$ (for interphase growth).
* **Time-Skip Interstitials:** Explicit, labeled multi-year jumps for human female dictyate arrest.

### 20.3 Object Inspection & Layer Manipulation
* **Layer Toggling (Visual Peeling):** Independently toggle visibility of:
  - Plasma membrane / cortex
  - Nuclear envelope / ER membranes
  - Cytoskeletal microtubules (Astral vs Interpolar vs K-fibers)
  - Actin-myosin contractile ring
  - Chromatin condensation levels
  - Molecular overlays (Cohesin, Condensin, SAC proteins)
* **Isolation Mode:** Dim or hide all scene objects except the selected chromosome pair or spindle pole, permitting unobstructed structural analysis.
* **Chromosome Karyotype Matrix:** Select any specific chromosome ($1\text{ to }22, \text{X}, \text{Y}$) from an interactive 2D panel to focus the 3D camera directly on that chromosome in the scene.

### 20.4 Interactive Biological Experimentation ("What-If" Scenarios)
Learners can introduce defined molecular perturbations to observe realistic biological failure modes:
1. **"Sever Cohesin Prematurely":** Learner triggers separase activation during prometaphase prior to metaphase plate alignment. *Visible Consequence:* Chromatids separate chaotically in all directions; chromosomes fail to biorient; severe aneuploidy ensues.
2. **"Disable Spindle Assembly Checkpoint":** Learner chemically inhibits Mps1 kinase while two chromosomes remain unattached. *Visible Consequence:* Anaphase initiates on schedule; unattached chromosomes lag at the equator; one daughter cell receives both chromatids while the other receives none (non-disjunction).
3. **"Invert Bivalent Orientation":** In Meiosis I, user manually flips the orientation of Bivalent 1 to observe independent assortment, updating daughter gamete allele readouts in real time.
4. **"Inhibit PLC$\zeta$ / Calcium Release":** At fertilization, user blocks calcium release. *Visible Consequence:* Sperm membrane fuses, but the secondary oocyte remains permanently arrested at Metaphase II; pronuclei never form; embryo development fails.

---

## 21. Error / Failure State Specification

The simulation includes a mathematically rigorous catalog of biological failure modes to teach the mechanical basis of human chromosomal pathologies:

```
┌──────────────────────────────┬────────────────────────────┬─────────────────────────────┬───────────────────────────┐
│ Error / Failure Mode         │ Primary Molecular Cause    │ Cytological Consequence     │ Organismal Consequence    │
├──────────────────────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Mitotic Non-Disjunction      │ Merotelic k-fiber survives │ Lagging chromosome at       │ Somatic mosaicism;        │
│                              │ uncorrected into anaphase  │ anaphase; micronucleus form │ genomic driver in cancer  │
├──────────────────────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Meiosis I Non-Disjunction    │ Failed chiasma formation   │ Both homologs segregate to  │ Gametes with n+1 and n-1; │
│                              │ (achiasmate univalent)     │ the same spindle pole       │ Trisomy 21, 18, 13        │
├──────────────────────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Meiosis II Non-Disjunction   │ Premature centromeric      │ Sister chromatids fail to   │ Gametes with n+1 and n-1; │
│                              │ cohesin loss (SGO2 decay)  │ separate cleanly at Ana II  │ Trisomy / Monosomy        │
├──────────────────────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Age-Dependent Oocyte Aneupl. │ Progressive loss of Rec8   │ Bivalents fall apart into   │ Exponential rise in mis-  │
│                              │ cohesin across decades     │ univalents prior to MI      │ carriage / aneuploidy >35y│
├──────────────────────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Cytokinesis Failure          │ ECT2/RhoA inhibition or    │ Cleavage furrow regresses;  │ Tetraploid (4n) binucleate│
│                              │ unresolved chromatin bridge│ cell fails to divide        │ cell; oncogenic precursor │
├──────────────────────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Oocyte Activation Failure    │ Mutations in sperm PLCZ1   │ No calcium oscillations;    │ Male factor infertility;  │
│                              │ or absence of PLCzeta      │ persistent Metaphase II     │ complete fertilization fail
├──────────────────────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Polyspermy (Dispermy)        │ Failed cortical granule    │ Two sperm fertilize egg;    │ Triploid (3n = 69 chr)    │
│                              │ exocytosis / ZP hardening  │ tripolar mitotic spindle    │ zygote; lethal            │
├──────────────────────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────────┤
│ Blood-Testis Barrier Breach  │ Physical trauma, infection,│ Autoimmune anti-sperm       │ Autoimmune orchitis; male │
│                              │ or tight junction defect   │ antibody generation         │ immunological infertility │
└──────────────────────────────┴────────────────────────────┴─────────────────────────────┴───────────────────────────┘
```

---

## 22. Biological Time Model

The simulation operates across three distinct time domains that must be decoupled in software:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   THE TIME DOMAINS                                     │
├────────────────────────────┬────────────────────────────┬──────────────────────────────┤
│ Biological Time (In Vivo)  │ Simulation Time (Physics)  │ Educational Time (Cognitive) │
├────────────────────────────┼────────────────────────────┼──────────────────────────────┤
│ Real-world in vivo duration│ Internal engine clock step │ Learner-paced playback time  │
│ (Minutes, Days, Decades)   │ driving ODEs and physics   │ (Pauses, scrubbing, focus)   │
└────────────────────────────┴────────────────────────────┴──────────────────────────────┤
```

### 22.1 Mapping Across Major Biological Milestones
1. **Human Somatic Mitosis:**
   - *In Vivo Time:* Full cell cycle $\approx 24\text{ hours}$ (G1: ~11h, S: ~8h, G2: ~4h, M-phase: ~1h). M-phase breakdown: Prophase ~15 min, Prometaphase ~20 min, Metaphase ~15 min, Anaphase ~5 min, Telophase/Cytokinesis ~15 min.
   - *Simulation Mapping:* Interphase is compressed into an accelerated introductory montage (~10 seconds). M-phase expands into the primary interactive simulation runtime (~3–5 minutes default playback), with automatic slow-down to $0.2\times$ during Anaphase A/B.
2. **Human Female Dictyate Arrest:**
   - *In Vivo Time:* 12 to 50 years.
   - *Simulation Mapping:* Under no circumstances is this modeled as continuous elapsed time. An explicit visual "Time-Skip Interface" represents the jump from birth to ovulation, allowing the learner to scrub maternal age and view the corresponding depletion of the primordial follicle pool and decay of REC8 cohesin.
3. **Fertilization Calcium Oscillations:**
   - *In Vivo Time:* Calcium spikes last ~1–2 minutes each, recurring every 10–20 minutes over 3–6 hours.
   - *Simulation Mapping:* Spikes are simulated with realistic relative wave velocity (crossing the egg in ~5 seconds of simulation time) with compressed inter-spike intervals (~10 seconds), completing the full activation sequence in ~2 minutes.
4. **Human Spermatogenesis:**
   - *In Vivo Time:* Complete cycle $\approx 64\text{ days}$ in the testis + ~12 days in epididymis.
   - *Simulation Mapping:* Modeled as a spatial wave across a single seminiferous tubule cross-section, where all stages co-exist simultaneously, bypassing the need for a 64-day simulated wait.

---

## 23. Scientific Simplifications

To ensure visual clarity and computational tractability without compromising scientific integrity, the following intentional pedagogical abstractions are established:

1. **Representative Chromosome Number Modes:**
   - *Full Karyotype Mode:* Renders all 46 chromosomes (23 pairs). Essential for advanced learners, karyotype analysis, and independent assortment.
   - *Pedagogical Karyotype Mode (Simplified):* Renders 4 representative chromosomes (2 homologous pairs: e.g., large metacentric Pair 1 and small acrocentric Pair 21) color-coded by parental origin (Maternal = Red/Magenta, Paternal = Blue/Cyan). This mode dramatically clarifies pairing, synapsis, chiasmata, and segregation without visual clutter. The UI maintains an explicit persistent readout: *"Showing 2 of 23 chromosome pairs for visual clarity"*.
2. **Microtubule Density Abstraction:**
   - *Reality:* A human mitotic spindle contains thousands of dynamic microtubules, with 15–25 microtubules per k-fiber.
   - *Abstraction:* Renders k-fibers as discrete stylized bundles of 3–5 high-visibility cylindrical splines, and interpolar/astral rays as a sparser geometric cage (~100 visible fibers total) to prevent visual occlusion of chromatin.
3. **Polymer Loop Extrusion Representation:**
   - *Reality:* Billions of base pairs extrude into nested stochastic loop hierarchies.
   - *Abstraction:* Rendered at Level 10 as stylized rosette loops emanating from a visible central axial protein core, accurately conveying the loop-axis architecture without modeling millions of discrete atoms.

---

## 24. Human vs. Model-Organism Dependencies

To maintain scientific integrity, the simulation avoids presenting model-organism-specific discoveries as direct human facts:

```
┌───────────────────────────────────┬───────────────────┬────────────────────────────────────────────┐
│ Biological Claim                  │ Empirical Source  │ Scientific Status in Humans                │
├───────────────────────────────────┼───────────────────┼────────────────────────────────────────────┤
│ PGC Migration & Colonization      │ Direct Human      │ CONFIRMED via human embryo histology       │
│ Spermatogenesis 64-Day Cycle      │ Direct Human      │ CONFIRMED via clinical 3H-thymidine studies│
│ Oocyte Dictyate Arrest Duration   │ Direct Human      │ CONFIRMED via epidemiological/IVF clinical │
│ Sperm PLCzeta Calcium Factor      │ Direct Human      │ CONFIRMED via human PLCZ1 mutations        │
│ Maternal Age Cohesin Loss         │ Direct Human      │ CONFIRMED via human IVF oocyte analysis    │
├───────────────────────────────────┼───────────────────┼────────────────────────────────────────────┤
│ MEIKIN Kinetochore Mono-Orient.   │ Mouse (Mus musc.) │ STRONGLY SUPPORTED; human ortholog exists  │
│ Actin-Driven Spindle Migration    │ Mouse (Mus musc.) │ STRONGLY SUPPORTED; mouse oocyte genetics  │
│ Emi2/CSF Metaphase II Arrest      │ Xenopus / Mouse   │ STRONGLY SUPPORTED; conserved mammalian pathway
│ SGO2 Centromeric Rec8 Protection  │ Mouse / Yeast     │ STRONGLY SUPPORTED; human orthology verified│
│ Ca2+ Influx for PB2 Extrusion     │ Mouse (Mus musc.) │ STRONGLY SUPPORTED in mouse; unverified in hum
├───────────────────────────────────┼───────────────────┼────────────────────────────────────────────┤
│ Condensin Loop Extrusion Kinetics │ Yeast / In Vitro  │ ACTIVE RESEARCH AREA; human biophysics pend│
│ MCC Stoichiometry & Topology      │ In Vitro / Yeast  │ ACTIVE RESEARCH AREA; human models refined │
└───────────────────────────────────┴───────────────────┴────────────────────────────────────────────┘
```

---

## 25. Conflict Register

Where peer-reviewed literature or historical records diverge, the conflict is explicitly documented rather than arbitrarily resolved:

```
┌────┬─────────────────────────┬───────────────────────────┬───────────────────────────┬────────────────────────────────────────┐
│ ID │ Disputed Topic          │ School / Source A         │ School / Source B         │ Canonical Simulation Handling          │
├────┼─────────────────────────┼───────────────────────────┼───────────────────────────┼────────────────────────────────────────┤
│ C1 │ Human Folliculogenesis  │ Historical Gougeon (1986):│ Modern Xenograft / IVF:   │ Present both models in info panel:     │
│    │ Total Duration          │ >300 days (primordial to  │ ~90 to 130 days from      │ state that historical histology showed │
│    │                         │ preovulatory Graafian)    │ primordial to antral stage│ >300d, while functional tissue grafting│
│    │                         │                           │                           │ indicates ~90-130d.                    │
├────┼─────────────────────────┼───────────────────────────┼───────────────────────────┼────────────────────────────────────────┤
│ C2 │ Crossover Interference  │ Mechanical Stress Model:  │ Beam-Film / Biochemical:  │ Tag as ACTIVE RESEARCH AREA / UNKNOWN; │
│    │ Biophysical Mechanism   │ Chromosome axis tension & │ Signal spreading along the│ render the biological outcome (inter-  │
│    │                         │ physical wave propagation │ SC lattice inhibits breaks│ ference exists) without claiming a     │
│    │                         │                           │                           │ definitive molecular mechanism.        │
├────┼─────────────────────────┼───────────────────────────┼───────────────────────────┼────────────────────────────────────────┤
│ C3 │ Cohesin Ring Structural │ Monomeric Ring Embrace:   │ Handcuff / Oligomer Model:│ Render standard single-ring embrace as │
│    │ Topology                │ A single tripartite ring  │ Two interconnected rings  │ primary visual representation, with an │
│    │                         │ encircles both DNA duplexes│ each encircle one sister  │ info callout noting alternative models.│
├────┼─────────────────────────┼───────────────────────────┼───────────────────────────┼────────────────────────────────────────┤
│ C4 │ Oocyte Centromeric Rec8 │ APC/C-dependent proteolysis│ Tension-dependent loss of │ Model APC/C-dependent pathway; add     │
│    │ Deprotection at Ana II  │ of SGO2 upon Ca2+ release │ PP2A-B56 protection at MII│ callout explaining tension-sensing     │
│    │                         │                           │                           │ contributions.                         │
└────┴─────────────────────────┴───────────────────────────┴───────────────────────────┴────────────────────────────────────────┘
```

---

## 26. Missing Information Register

The following biological parameters represent gaps in empirical measurement that require estimation or prioritized future research:

```
┌────┬───────────────────────────────────────┬─────────────────────────────────┬────────────────────────────────┬──────────┐
│ ID │ Missing Parameter                     │ Impact on Simulation Model      │ Required Future Research       │ Priority │
├────┼───────────────────────────────────────┼─────────────────────────────────┼────────────────────────────────┼──────────┤
│ M1 │ Exact human oocyte k-fiber microtubule│ Determines visual line density  │ High-resolution cryo-ET studies│ Medium   │
│    │ count per kinetochore (15-25 est.)    │ in Meiosis I/II spindle models  │ of human oocyte spindles       │          │
├────┼───────────────────────────────────────┼─────────────────────────────────┼────────────────────────────────┼──────────┤
│ M2 │ Exact 3D migration velocity of human  │ Controls simulation camera time-│ Real-time confocal imaging of  │ Low      │
│    │ oocyte spindle toward the cortex      │ step during Meiosis I resumption│ in vitro matured human oocytes │          │
├────┼───────────────────────────────────────┼─────────────────────────────────┼────────────────────────────────┼──────────┤
│ M3 │ Exact percentage of crossover vs non- │ Determines frequency of visual  │ Comprehensive human single-cell│ Medium   │
│    │ crossover outcomes at individual DSBs │ crossover events per chromosome │ sperm/oocyte sequencing data   │          │
│    │ in human females (~10% est.)          │ in pedagogical mode             │                                │          │
├────┼───────────────────────────────────────┼─────────────────────────────────┼────────────────────────────────┼──────────┤
│ M4 │ Direct human biochemical confirmation │ Controls molecular detail panel │ Functional validation of human │ Low      │
│    │ of MEIKIN mono-orientation activity   │ for Meiosis I kinetochores      │ MEIKIN in human germline cells │          │
└────┴───────────────────────────────────────┴─────────────────────────────────┴────────────────────────────────┴──────────┘
```

---

## 27. Implementation-Critical Requirements

The following foundational engineering constraints must govern downstream 3D graphics, engine architecture, and software development:

1. **State Engine Decoupled from Graphics:** The biological state machine (managing ploidy, chromosome count, chromatid count, DNA content, checkpoint states, and event execution) must run as an independent, deterministic core. The 3D renderer must serve strictly as a visual presentation layer observing the state engine.
2. **Persistent Global Metric Readout:** The four core metrics:
   $$\text{Ploidy } (n), \quad \text{Chromosome Count } (N_{chr}), \quad \text{Chromatid Count } (N_{chr'd}), \quad \text{DNA Mass } (C)$$
   must be permanently rendered on the primary simulation HUD across all zoom levels and division phases.
3. **Synchronous Anaphase Cohesin Cleavage:** In both mitosis and meiosis, the transition from metaphase to anaphase must trigger chromosome separation across all chromosomes **simultaneously in a single computational tick**, preventing sequential or piecemeal separation unless an explicit failure mode (e.g., lagging chromosome) is enabled.
4. **Hierarchical 3D Scene Graph:** 3D entity models must strictly follow the parent-child graph defined in Section 14 to allow nested transformations, coordinate space inheritance, and smooth camera transitions across zoom levels.
5. **No Technology Pre-Selection:** The specification maintains absolute neutrality regarding rendering engines (Three.js, Babylon.js, WebGPU, Unity, Unreal, Godot). All states, transitions, and coordinates are specified mathematically in normalized units.

---

## 28. Open Scientific Questions

The simulation acknowledges the following frontiers of cell biology as active, unresolved scientific questions:
1. *What is the exact biophysical signal propagating crossover interference across megabases of chromatin?*
2. *What is the precise polymer-level geometry and loop-nesting topology of condensin-mediated chromosome condensation?*
3. *How do homologous chromosomes initiate initial long-range recognition prior to synapsis in mammalian cells?*
4. *What are the relative quantitative contributions of cohesin exhaustion, SAC dysregulation, and mitochondrial aging to maternal-age-related human oocyte aneuploidy?*
5. *Why are human females born with a finite, non-renewing pool of oocytes, whereas human males sustain continuous germline stem cell division throughout life?*

---

## 29. Source & Bibliography Register

### 29.1 Mitosis & Cell Cycle Foundations
1. Alberts B, Johnson A, Lewis J, Raff M, Roberts K, Walter P. *Molecular Biology of the Cell*. 6th/7th Editions. Garland Science / W.W. Norton. "Mitosis" (Chapter 17) & "Cytokinesis". [NCBI Bookshelf: NBK26934](https://www.ncbi.nlm.nih.gov/books/NBK26934/).
2. Musacchio A. *The Molecular Biology of Spindle Assembly Checkpoint Signaling Dynamics*. Current Biology, 2015. [DOI: 10.1016/j.cub.2015.08.051](https://www.cell.com/current-biology/pdf/S0960-9822(15)01045-3.pdf).
3. Peters JM, Nishiyama T. *Sister Chromatid Cohesion*. Cold Spring Harbor Perspectives in Biology, 2012. [DOI: 10.1101/cshperspect.a011130](https://cshperspectives.cshlp.org/content/4/11/a011130.full.pdf).
4. Hirano T. *Condensins: universal organizers of chromosomes with diverse functions*. Genes & Development, 2012. [DOI: 10.1101/gad.194746.112](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3418584/).
5. Fischer ES, Yu CWH, Bellini D, et al. *Molecular mechanism of Mad1 kinetochore targeting by phosphorylated Bub1*. EMBO Reports, 2021. [DOI: 10.15252/embr.202152845](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8391104/).
6. Cheeseman IM. *The Kinetochore*. Cold Spring Harbor Perspectives in Biology, 2014. [DOI: 10.1101/cshperspect.a015826](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4107989/).
7. Glotzer M. *The Molecular Requirements for Cytokinesis*. Science, 2005. [DOI: 10.1126/science.1102574](https://www.science.org/doi/10.1126/science.1102574).

### 29.2 Meiosis, Synaptonemal Complex & Recombination
8. Cesar dos Santos F, Kim Y. *Structure and function of the synaptonemal complex*. Journal of Cell Biology, 2025. [DOI: 10.1083/jcb.202511222](https://rupress.org/jcb/article/225/5/e202511222/281701/).
9. Gao Q, et al. *Synaptonemal Complex in Human Biology and Disease*. Human Genetics / PMC, 2023. [PMC10341275](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10341275/).
10. Zheng Z, Zheng L, Arter M, et al. *Reconstitution of SPO11-dependent double-strand break formation*. Nature / PMC, 2024/2025. [PMC11922745](https://pmc.ncbi.nlm.nih.gov/articles/PMC11922745/).
11. Lam I, Keeney S. *Spo11 and the Formation of DNA Double-Strand Breaks in Meiosis*. Cold Spring Harbor Perspectives in Biology, 2015. [DOI: 10.1101/cshperspect.a016618](https://pubmed.ncbi.nlm.nih.gov/21927624/).
12. Kim J, Ishiguro K, Nambu A, et al. *Meikin is a conserved regulator of meiosis-I-specific kinetochore function*. Nature, 2015. [DOI: 10.1038/nature14097](https://www.nature.com/articles/nature14097).
13. Berenguer I, et al. *Shugoshin-2 is essential for the completion of meiosis but not for mitotic cell division in mice*. Genes & Development, 2008. [DOI: 10.1101/gad.485108](https://genesdev.cshlp.org/content/22/17/2400.full).
14. Hunter N. *Meiotic Recombination: The Essence of Heredity*. Cold Spring Harbor Perspectives in Biology, 2015. [DOI: 10.1101/cshperspect.a016618](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4665078/).

### 29.3 Human Oogenesis, Folliculogenesis & Fertilization
15. Wang X, Pepling ME. *Regulation of Meiotic Prophase One in Mammalian Oocytes*. Frontiers in Cell and Developmental Biology, 2021. [PMC8172968](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8172968/).
16. Zhang M, Su YQ, Sugiura K, et al. *Granulosa cell ligand NPPC and its receptor NPR2 maintain meiotic arrest in mouse oocytes*. Science, 2010. [DOI: 10.1126/science.1183575](https://www.science.org/doi/10.1126/science.1183575).
17. Jaffe LA, Egbert JR. *Regulation of Mammalian Oocyte Meiosis by Intercellular Communication Within the Ovarian Follicle*. Annual Review of Physiology, 2017. [DOI: 10.1146/annurev-physiol-022516-034102](https://pubmed.ncbi.nlm.nih.gov/27860833/).
18. Shozu M, et al. *Estrogen receptors in granulosa cells govern meiotic resumption*. Cell Death & Disease, 2017. [DOI: 10.1038/cddis.2017.82](https://www.nature.com/articles/cddis201782).
19. Madgwick S, Jones KT. *How eggs arrest at metaphase II: MPF stabilisation plus APC/C inhibition equals Cytostatic Factor*. Cell Division, 2007. [DOI: 10.1186/1747-1028-2-4](https://celldiv.biomedcentral.com/articles/10.1186/1747-1028-2-4).
20. Swann K, Lai FA. *PLCζ and the mechanism of calcium oscillations at fertilization in mammals*. Cell Calcium, 2016. [DOI: 10.1016/j.ceca.2016.06.004](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7140179/).
21. Nomikos M, et al. *Successful Production of Offspring Derived from Phospholipase C Zeta-Deficient Sperm by Additional Artificial Activation*. Human Molecular Genetics / PMC, 2023. [PMC10143324](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10143324/).
22. Holubcová Z, Blayney M, Anyquest K, Schuh M. *Error-prone chromosome-mediated spindle assembly in human oocytes*. Science, 2015. [DOI: 10.1126/science.aaa2631](https://www.science.org/doi/10.1126/science.aaa2631).
23. Gougeon A. *Dynamics of follicular growth in the human: a model from preliminary data*. Human Reproduction, 1986. [DOI: 10.1093/oxfordjournals.humrep.a136365](https://academic.oup.com/humrep/article-abstract/1/2/81/817246).

### 29.4 Human Spermatogenesis & Reproductive Anatomy
24. Clermont Y. *Kinetics of spermatogenesis in man: A review*. Physiological Reviews, 1972. [DOI: 10.1152/physrev.1972.52.1.198](https://journals.physiology.org/doi/abs/10.1152/physrev.1972.52.1.198).
25. Mruk DD, Cheng CY. *The Mammalian Blood-Testis Barrier: Its Biology and Regulation*. Endocrine Reviews, 2015. [DOI: 10.1210/er.2014-1101](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4591528/).
26. Oliva R. *Protamines and histones in sperm chromatin*. Asian Journal of Andrology, 2006. [DOI: 10.1111/j.1745-7262.2006.00197.x](https://pubmed.ncbi.nlm.nih.gov/16936952/).
27. Netter FH. *Atlas of Human Anatomy*. 7th/8th Editions. Elsevier. Female and Male Pelvis and Reproductive Anatomy Plates.

### 29.5 Maternal Age & Cohesin Deterioration
28. Chiang T, Duncan FE, Schindler K, Schultz RM, Lampson MA. *Evidence that weakened centromere cohesion contributes to age-related oocyte aneuploidy in mice*. Current Biology, 2010. [DOI: 10.1016/j.cub.2010.06.069](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2935272/).
29. Tsutsumi M, et al. *Age-dependent loss of cohesion protection in human oocytes*. Nature Aging / PLOS ONE, 2023. [PMC5536066](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5536066/).
30. Herbert M, Kalleas D, Cooney D, Lamb M, Lister L. *Meiosis and maternal aging: insights from aneuploid oocytes and trisomy births*. Cold Spring Harbor Perspectives in Biology, 2015. [DOI: 10.1101/cshperspect.a017970](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4382745/).
