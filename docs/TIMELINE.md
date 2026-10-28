# SimulArena Engineering Roadmap & Timeline

## Overview & Development Chronology

SimulArena is a virtual engineering and biological science simulation platform engineered for **Toppers Academy / Code Plus Academy**. It hosts real-time mathematical and scientific laboratories built with **Next.js 15 (App Router)**, **React 19**, **Three.js**, **@react-three/fiber**, **Tailwind CSS**, and **TypeScript**.

The platform is partitioned into two core simulation engines and an overarching interactive learning portal:
1. **Electromagnetic Machine Laboratory (AC/DC Generator 3D Simulator)**
2. **Cellular Division & Reproductive Biology Laboratory (47-Stage Human Genome Simulator)**
3. **SimulArena Platform & Story-Driven Learning Hub**

---

## Chronological Phase Timeline

```
                                  SIMULARENA TIMELINE
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                                                                        │
│  ELECTROMAGNETIC PHYSICS LAB (AC / DC GENERATOR)                                       │
│  [Phase 1] ──► [Phase 2] ──► [Phase 3] ──► [Phase 4] ──► [Phase 5] ──► [Phase 6-8]    │
│  Physics Core  Multi-Pole    Slip/Split    3D Machine    Oscilloscope   Custom Lab     │
│  Math Model    Salient Poles Commutation   Kinematics    Derivations    & Viewports    │
│                                                                                        │
│  CELLULAR BIOLOGY LAB (MITOSIS, MEIOSIS, GAMETOGENESIS)                                │
│  [Phase 1-2] ──► [Phase 3] ──► [Phase 4] ──► [Phase 5] ──► [Phase 6-7] ──► [Phase 8-10]│
│  Tech & Mitosis  Meiosis I/II  Reproductive  Lessons &    UX Overhaul    Continuous Bio│
│  Vertical Slice  Crossovers    Oogenesis/Sperm What-If    Micro-Scrubber & Freeze/RC   │
│                                                                                        │
│  PLATFORM & LANDING EXPERIENCE                                                         │
│  [SimulArena Hub] ──► [Story Reels] ──► [Subject Bento] ──► [Responsive Architecture] │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Physics Engineering Stream: AC/DC Generator Simulator

### Phase 1 — Mathematical & Physical Simulation Core
* **Faraday-Lenz Law Formulation:** Engineered authoritative single-source-of-truth mathematical model:
  $$\mathcal{E}(t) = -N \frac{d\Phi}{dt} = N \cdot B \cdot A \cdot \omega_e \cdot \sin(\theta_e)$$
* **Electromechanical Coupling:** Implemented Lenz counter-torque ($\tau = \frac{P_{\text{elec}}}{\omega_m}$), drive torque balancing, and terminal voltage regulation ($V_t = \mathcal{E} - I \cdot r_{\text{int}}$) under variable ohmic loads.
* **Deterministic Numerical Integration:** Continuous 60 FPS numerical solver with stable angle progression ($\theta_{m}(t) = \omega_m \cdot t$).

### Phase 2 — Multi-Pole Machines & Synchronous Grid Frequency
* **Multi-Pole Stator Modeling:** Configurable salient pole architectures ($P \in \{2, 4, 6, 8, 12\}$).
* **Synchronous Speed Invariant:** Governed by $f = \frac{P \cdot n}{120}$ to simulate real utility grids:
  - 2-Pole @ 3000 RPM / 4-Pole @ 1500 RPM $\to$ European/Asian 50 Hz Grid
  - 4-Pole @ 1800 RPM $\to$ North American 60 Hz Grid
  - 12-Pole @ 500 RPM $\to$ Hydroelectric Power Station 50 Hz Grid

### Phase 3 — Collector Assembly & Commutation Mechanics
* **Dual Slip Rings (AC Alternator):** Continuous sliding contact with stationary carbon brushes transferring alternating current.
* **Split-Ring Commutator (DC Dynamo):** Mechanical polarity inversion at neutral magnetic plane rectifying reverse half-cycles into pulsating direct current:
  $$V_{\text{commutated}}(t) = |\mathcal{E}(t)| - I(t) \cdot r_{\text{int}} - V_{\text{brush}}$$

### Phase 4 — High-Fidelity 3D Machine Assembly & Air-Gap Proportions
* **Architectural Refinement:** Precision component dimensions for rotor core, drive shaft, stepped belt pulley, and split pillow-block bearings.
* **Internal Visibility:** Adjusted stator pole curvature and introduced "Educational Wide Air-Gap" framing to ensure the spinning armature and coil turns are completely visible.
* **Exploded View Animation:** Smooth slider-controlled radial/axial mechanical disassembly ($0\%$ to $100\%$).

### Phase 5 — Real-Time Oscilloscope & Mathematical Derivations
* **Dual-Trace Oscilloscope:** Live rendered waveform displaying instantaneous flux $\Phi(t)$ (quadrature lead) and induced EMF $\mathcal{E}(t)$.
* **Phase Markers:** Dynamic indicators for peaks ($90^\circ, 270^\circ$) and zero-crossings ($0^\circ, 180^\circ$).
* **12-Stage Step-by-Step Derivation Modal:** Rigorous mathematical breakdown of electromagnetic induction for classroom instruction.

### Phase 6 — Professional 3D Viewport Navigation
* **Intuitive Pointer Controls:** Smooth left-click orbital rotation, right-click panning, and exponential zoom-to-cursor.
* **Dynamic Bounding Box Tracking:** Centering algorithm (`THREE.Box3().setFromObject`) that focuses camera on inspected components without trapping user input.

### Phase 7 — Focus & Native Fullscreen Simulation Viewport
* **Simulation Focus Mode:** Maximized 3D viewport with minimalist floating HUD and quick-access drawer.
* **Native Fullscreen API:** Clean distraction-free browser fullscreen presentation mode.

### Phase 8 — Custom Lab Redesign & State Decoupling
* **Decoupled Architecture:** Explicit separation of *Machine Physics* from *Viewport/Inspection State*.
* **8 Predefined Scenarios:** Instant classroom benchmark scenarios with safe overwrite protection.
* **Step-by-Step Custom Lab Builder:** Parameter configuration for poles, magnets, windings, prime mover, and circuit load.
* **Local Persistence:** LocalStorage configuration save/load drawer (`ac_gen_saved_configs_v1`).

---

## 2. Biology Engineering Stream: Cellular Division & Gametogenesis

### Phase 1 & 2 — Architecture, Technology Selection & Mitosis Vertical Slice
* **Engine Architecture:** Monolithic headless `BiologicalStateEngine` with decoupled state, rendering, and UI.
* **Four Decoupled Invariants:** Ploidy ($2n/n$), chromosome count ($46/23/92$), chromatid count ($92/46/0$), and DNA content ($4C/2C/1C$).
* **Mitosis Lifecycle:** Canonical progression from Interphase G2 through Prophase, Prometaphase, Metaphase, Anaphase A & B, and Telophase/Cytokinesis.
* **Spindle Assembly Checkpoint (SAC):** Strict checkpoint gating anaphase entry until all kinetochores achieve amphitelic bipolar tension.

### Phase 3 — Meiosis I & II Vertical Slice
* **Reductional vs Equational Division:** Full meiotic cycle modeling reduction from $2n \to n$.
* **Prophase I Sub-stages:** Leptotene, Zygotene (synaptonemal complex), Pachytene (chiasmata & crossing over), Diplotene, and Diakinesis.
* **Two-Step Cohesin Cleavage:** Rec8 cleavage on chromosome arms during Anaphase I, protected centromeric cohesin by Shugoshin (Sgo1-PP2A) until Anaphase II.
* **Interkinesis DNA Replication Lock:** Invariant preventing S-phase DNA synthesis between meiosis I and II.

### Phase 4 — Gametogenesis & Reproductive Anatomy
* **Oogenesis Trajectory:**
  - Decades-long Dictyate Arrest (Germinal Vesicle state)
  - LH surge resumption cascade & Germinal Vesicle Breakdown (GVBD)
  - Acentrosomal spindle formation & Formin-2 cortical migration
  - Extreme asymmetric cytokinesis extruding Polar Body 1 (PB1)
  - Metaphase II CSF/Emi2 arrest awaiting fertilization
  - Sperm entry activation, Polar Body 2 (PB2) extrusion, and 2PN pronuclear formation
* **Spermatogenesis Trajectory:**
  - Seminiferous tubule basal vs adluminal niche compartments across Blood-Testis Barrier (BTB)
  - Symmetric divisions yielding 4 viable spermatids
  - Spermiogenesis cytological metamorphosis: acrosome cap formation, nuclear condensation, histone-to-protamine transition, and flagellar axoneme development
  - Active sinusoidal flagellar motility kinematics

### Phase 5 — Guided Lessons, What-If Experimental Lab & Comparison Matrix
* **Guided Masterclasses:** Step-by-step interactive lessons with knowledge checkpoints.
* **What-If Lab:** Controlled experimental perturbations (Colchicine spindle disruption, Cohesinopathies, SAC mutants, Non-disjunction).
* **9-Axis Comparative Matrix:** Side-by-side synchronized comparison of Mitosis, Meiosis, Oogenesis, and Spermatogenesis.

### Phase 6 — Production Hardening & Acceptance Journeys
* **Automated Acceptance Suite:** 51 end-to-end tests validating multi-scale zoom traversal (L0 organism to L11 base pairs), failure recoveries, memory leak reclamation, and snapshot serialization.

### Phase 7 — Simulation Comprehension & Playback Redesign
* **Four Decoupled Interaction Domains:** Clear boundaries between *State*, *Playback*, *Inspection*, and *Visualization*.
* **Continuous Micro-Tick Scrubber:** Bidirectional sub-phase timeline scrubbing with step backward/forward buttons.
* **100% Biological Delta Coverage:** Canonical `Before` $\to$ `Now` $\to$ `Next` explanatory cards for all 47 stages.
* **Live Event Commentary Feed:** Chronologically indexed biological event ticker.

### Phase 8 — Visual Acceptance & Layout Stabilization
* **Rendered Viewport Validation:** Zero panel overlap across desktop, tablet, and mobile breakpoints.
* **Visual Change Highlighting:** Instantaneous visual halo on structures actively undergoing biological transformation.
* **Accessibility Pass:** WCAG compliant contrast, non-color-dependent state badges, and keyboard navigation.

### Phase 9 — Continuous Kinematics & Sub-Phase Interpolation
* **Continuous Motion Engine:** Smooth mathematical interpolation for chromosome migration, cleavage furrow ingression, and spindle elongation between discrete stage ticks.

### Phase 10 — Scientific Accuracy Audit & Release Freeze
* **Scientific Verification:** Rigorous verification against standard molecular biology literature (Alberts et al., Lodish).
* **Zero Regressions:** 100% test pass rate across all 51 automated suites with full production static export.

---

## 3. Platform & Landing Experience: SimulArena

* **Modern Education Portal:** Story-driven simulation reels, subject category filters (Physics, Biology, Chemistry, Mathematics), interactive difficulty tags, and pedagogical bento showcase.
* **Unified Design System:** Semantic dark/light tokens, responsive glassmorphic cards, fluid typography (`clamp()`), and zero-drift state management.

---

## Documentation Index

| Topic | Document Path | Description |
| :--- | :--- | :--- |
| **Documentation Portal** | [`docs/README.md`](./README.md) | Complete directory and documentation navigation |
| **Development Timeline** | [`docs/TIMELINE.md`](./TIMELINE.md) | This chronological phase report |
| **Physics Lab Specs** | [`docs/physics/AC_GENERATOR_SIMULATOR_SPEC.md`](./physics/AC_GENERATOR_SIMULATOR_SPEC.md) | Mathematical core, electromechanical formulas |
| **Physics Lab Plan** | [`docs/physics/AC_GENERATOR_MASTER_UPGRADE_PLAN.md`](./physics/AC_GENERATOR_MASTER_UPGRADE_PLAN.md) | Architecture, multi-pole, commutation, UX plan |
| **Biology Lab Specs** | [`docs/biology/CANONICAL_BIOLOGY_SPECIFICATION.md`](./biology/CANONICAL_BIOLOGY_SPECIFICATION.md) | 47-stage biological state machine & invariants |
| **Biology Tech Selection**| [`docs/biology/ARCHITECTURE_AND_TECHNOLOGY_SELECTION.md`](./biology/ARCHITECTURE_AND_TECHNOLOGY_SELECTION.md) | 3D rendering pipeline & architectural choices |
| **Deployment Runbook** | [`docs/biology/DEPLOYMENT_RUNBOOK.md`](./biology/DEPLOYMENT_RUNBOOK.md) | Production build & deployment procedures |
| **Release Candidate** | [`docs/biology/RELEASE_CANDIDATE.md`](./biology/RELEASE_CANDIDATE.md) | Production release validation and status |
