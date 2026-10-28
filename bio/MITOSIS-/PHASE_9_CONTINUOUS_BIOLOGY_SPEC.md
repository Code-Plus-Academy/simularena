# Phase 9: Continuous Biology Specification

## 1. Scope & Mathematical Parameterization

This document specifies the exact kinematic formulas, boundary conditions, and continuous state interpolation curves applied by `BiologicalStateEngine` as within-phase progress advances from $p = 0.0$ to $p = 1.0$.

All functions are monotonic, deterministic, and fully reversible:

$$\mathbf{S}(p) = \mathbf{S}_0 + f(p) \cdot (\mathbf{S}_1 - \mathbf{S}_0), \quad p \in [0.0, 1.0]$$

---

## 2. Mitosis Continuous Kinematics

### 2.1 Interphase G2 ($p \in [0, 1]$)
- **Centrosome Positions:** North pole at $(0, 1.8, 0.8)$, South pole at $(0, -1.8, -0.8)$
- **Centrosome Separation Progress:** $0.0$
- **Chromatin Condensation:**
  $$C(p) = 0.15 + 0.05 \cdot p$$
- **Nuclear Envelope Integrity:** $E(p) = 1.0$ (fully intact)
- **Nucleolus Integrity:** $N(p) = 1.0$ (prominent)

### 2.2 Prophase ($p \in [0, 1]$)
- **Centrosome Pole Migration (Kinesin-5 Push):**
  $$y_{\text{north}}(p) = 1.8 + 6.7 \cdot p \quad (1.8 \to 8.5)$$
  $$y_{\text{south}}(p) = -1.8 - 6.7 \cdot p \quad (-1.8 \to -8.5)$$
  $$z_{\text{offset}}(p) = 0.8 \cdot (1.0 - p) \quad (0.8 \to 0.0)$$
- **Chromatin Condensation (Condensin I & II):**
  $$C(p) = 0.20 + 0.50 \cdot p \quad (0.20 \to 0.70)$$
- **Nucleolus Disassembly:**
  $$N(p) = \max(0.1, 1.0 - 0.8 \cdot p)$$

### 2.3 Prometaphase ($p \in [0, 1]$)
- **Nuclear Envelope Breakdown (Lamina Phosphorylation):**
  $$E(p) = \max(0.0, 1.0 - 1.6 \cdot p) \quad (1.0 \to 0.0 \text{ at } p \approx 0.625)$$
- **Chromosome Congression toward Equatorial Plane:**
  $$y_{\text{chr}, i}(p) = y_{\text{initial}, i} \cdot (1.0 - p)$$
  where $y_{\text{initial}, i} = 3.5 \cdot \sin(i \cdot 3.1)$
- **Kinetochore Attachment & SAC Depletion:**
  - $p < 0.35$: Status `UNATTACHED`, $T(p) = 0.1 \cdot p$, Mad2 `RECRUITED`
  - $0.35 \le p < 0.75$: Status `MONOTELIC`, $T(p) = 0.3 + 1.2 \cdot (p - 0.35)$, Mad2 `RECRUITED`
  - $p \ge 0.75$: Status `AMPHOTELIC`, $T(p) = \min(0.95, 0.78 + 0.68 \cdot (p - 0.75))$, Mad2 `DEPLETED` when $T \ge 0.85$

### 2.4 Metaphase ($p \in [0, 1]$)
- **Equatorial Plate Alignment:**
  $$y_{\text{chr}, i}(p) = 0.03 \cdot \sin(2.3 \cdot i + 0.05 \cdot t_{\text{tick}})$$
  Planar oscillation around spindle equator ($y = 0.0$) under bilateral mechanical tension.
- **Spindle Assembly Checkpoint (SAC):** 100% satisfied; Mad2 stripped from all 92 kinetochores.

### 2.5 Anaphase A: Poleward Chromatid Transit ($p \in [0, 1]$)
- **Synchronous Cohesin Cleavage:** Separase cleaves cohesin rings at $p = 0.0$.
- **Daughter Chromatid Separation:**
  $$y_{\text{north}}(p) = 0.35 + 5.85 \cdot p \quad (0.35 \to 6.20)$$
  $$y_{\text{south}}(p) = -0.35 - 5.85 \cdot p \quad (-0.35 \to -6.20)$$
- **Kinetochore Microtubule Depolymerization:** Pacman-flux depolymerization drives chromatids poleward.

### 2.6 Anaphase B: Interpolar Spindle Elongation ($p \in [0, 1]$)
- **Spindle Pole Clearance:**
  $$y_{\text{pole}}(p) = 8.5 + 4.5 \cdot p \quad (8.5 \to 13.0)$$
- **Chromosome Cluster Position:**
  $$y_{\text{chr, north}}(p) = 6.20 + 4.60 \cdot p \quad (6.20 \to 10.80)$$
  $$y_{\text{chr, south}}(p) = -6.20 - 4.60 \cdot p \quad (-6.20 \to -10.80)$$
- **Cleavage Furrow Initiation:**
  $$\text{Depth}(p) = 0.35 \cdot p \quad (0.0 \to 0.35)$$

### 2.7 Telophase ($p \in [0, 1]$)
- **Nuclear Envelope Reformation:**
  $$E(p) = 1.0 \cdot p \quad (0.0 \to 1.0)$$
- **Chromatin Decondensation:**
  $$C(p) = \max(0.35, 1.0 - 0.65 \cdot p) \quad (1.0 \to 0.35)$$
- **Contractile Ring Furrow Ingression:**
  $$\text{Depth}(p) = 0.35 + 0.45 \cdot p \quad (0.35 \to 0.80)$$

### 2.8 Cytokinesis & Daughter G1 ($p \in [0, 1]$)
- **Contractile Ring Abscission:**
  $$\text{Depth}(p) = 0.80 + 0.20 \cdot p \quad (0.80 \to 1.0)$$
- **Intercellular Bridge Resolution:** ESCRT-III resolves midbody into 2 independent daughter cells (2n = 46, 2C).

---

## 3. Meiosis Continuous Kinematics & Invariants

### 3.1 Prophase I Sub-Stages ($p \in [0, 1]$)
- **Leptotene:** Axial core formation; $C(p) = 0.15 + 0.30 \cdot p$.
- **Zygotene:** Continuous synaptonemal complex zippering:
  $$\text{Zippering}(p) = p, \quad \text{CentralElement}(p) = p$$
  Homolog pairing distance narrows from $3.0 \to 0.60$.
- **Pachytene:** Fully assembled synaptonemal complex:
  $$\text{Zippering} = 1.0, \quad \text{Crossovers} = \text{RESOLVED}, \quad \text{Chiasmata} = \text{VISIBLE}$$
  Recombinant chromatid arm coloring enabled (`recombinantColorHex`).
- **Diplotene:** Desynapsis disassembly while retaining physical chiasmata:
  $$\text{Zippering}(p) = \max(0.05, 1.0 - 0.95 \cdot p)$$
  Homolog axes push apart to $y = \pm 0.55$, restrained only by crossing-over chiasmata.

### 3.2 Anaphase I: Reductional Homolog Disjunction
- **The Meiosis I Invariant:**
  - Arm REC8 cleaved by separase.
  - Centromeric REC8 protected by Shugoshin Sgo1-PP2A (`sgo1Protected = true`, `cohesinRingsIntact = true`).
  - Sister chromatids remain united in dyads.
- **Homolog Separation:**
  $$y_{\text{mat}}(p) = (0.45 + 7.55 \cdot p) \cdot \text{pole} \quad (\pm 0.45 \to \pm 8.0)$$
  $$y_{\text{pat}}(p) = (-0.45 - 7.55 \cdot p) \cdot \text{pole} \quad (\mp 0.45 \to \mp 8.0)$$

### 3.3 Interkinesis: Strict Replication Lock
- DNA synthesis strictly locked: DNA content remains $2C \to 2C$, ploidy $1n = 23$.

### 3.4 Meiosis II: Equational Division
- In Metaphase II, sister kinetochores achieve bipolar amphitelic attachment.
- In Anaphase II, Shugoshin Sgo1-PP2A is inactivated, centromeric cohesin is cleaved, and sister chromatids separate into 4 genetically unique haploid gametes ($1n = 23, 1C$).
