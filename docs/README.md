# SimulArena Master Documentation Portal

Welcome to the central technical documentation repository for **SimulArena** (Toppers Academy / Code Plus Academy). This directory contains the complete technical specifications, architectural designs, phase reports, and validation records for all interactive 3D simulation laboratories.

---

## Systematic Directory Structure

```
docs/
├── README.md                                  # This documentation portal
├── TIMELINE.md                                # Comprehensive engineering timeline & phase milestones
│
├── physics/                                   # AC / DC Generator 3D Simulation Suite
│   ├── AC_GENERATOR_SIMULATOR_SPEC.md         # Electromagnetic formulas, invariants & math core
│   └── AC_GENERATOR_MASTER_UPGRADE_PLAN.md    # Multi-pole, commutation, 3D viewport & custom lab plan
│
└── biology/                                   # Cellular Division & Gametogenesis Simulator
    ├── CANONICAL_BIOLOGY_SPECIFICATION.md     # 47 canonical stages, biological invariants & genome engine
    ├── ARCHITECTURE_AND_TECHNOLOGY_SELECTION.md # 3D multi-scale rendering & Three.js/R3F architecture
    ├── DEPLOYMENT_RUNBOOK.md                  # Build validation, static generation & operations guide
    │
    ├── Phase Reports & Specifications
    │   ├── PHASE_2_VERTICAL_SLICE_REPORT.md   # Mitosis vertical slice implementation
    │   ├── PHASE_3_MEIOSIS_VERTICAL_SLICE_REPORT.md # Meiosis I & II reductional division
    │   ├── PHASE_4_REPRODUCTIVE_BIOLOGY_REPORT.md # Human Oogenesis & Spermatogenesis
    │   ├── PHASE_5_PRODUCT_QA_REPORT.md       # Guided lessons, What-If lab & 9-axis matrix
    │   ├── PHASE_6_PRODUCTION_READINESS.md    # End-to-end integration & learner journeys
    │   ├── PHASE_6_UX_ISSUE_REGISTER.md       # Phase 6 UX audit and remediation log
    │   ├── PHASE_6_VISUAL_QA_REPORT.md        # Visual rendering & camera fidelity pass
    │   ├── PHASE_7_SIMULATION_PLAYBACK_SPEC.md# Simulation comprehension & playback architecture
    │   ├── PHASE_7_SIMULATION_UX_AUDIT.md     # Domain decoupling & timeline scrub audit
    │   ├── PHASE_7_UX_VALIDATION.md           # 100% biological delta coverage & test report
    │   ├── PHASE_8_ISSUE_REGISTER.md          # Visual acceptance issue tracking
    │   ├── PHASE_8_VISUAL_ACCEPTANCE.md       # Rendered browser acceptance report
    │   ├── PHASE_9_CONTINUOUS_BIOLOGY_SPEC.md # Continuous kinematics & sub-phase interpolation
    │   ├── PHASE_9_STATE_SYNCHRONIZATION_AUDIT.md # Kinematic state synchronization verification
    │   ├── PHASE_9_VISUAL_VALIDATION.md       # Smooth interpolation visual validation
    │   ├── PHASE_10_FINAL_INTERACTIVE_QA.md   # Final interactive QA & production freeze
    │   └── PHASE_10_SCIENTIFIC_VISUALIZATION_AUDIT.md # Molecular & cytological accuracy audit
    │
    └── Release & Quality Assurance
        ├── PRODUCTION_SMOKE_TEST.md           # Production smoke test procedures & results
        ├── RELEASE_CANDIDATE.md               # Release candidate acceptance certificate
        ├── RELEASE_FREEZE.md                  # Code freeze & invariant stabilization record
        └── RELEASE_MANIFEST.md                # Comprehensive release asset manifest
```

---

## Core Laboratory Modules

### 1. Physics Laboratory: Electromagnetic Generator
- **Location:** Route `/` (via landing page modal or direct simulation link)
- **Engine:** `src/simulation/SimulationEngine.ts`
- **Core Topics:**
  - Faraday-Lenz Law of Induction ($\mathcal{E} = -N \frac{d\Phi}{dt}$)
  - Multi-Pole Stators ($P \in \{2, 4, 6, 8, 12\}$) and Grid Frequency ($f = \frac{P \cdot n}{120}$)
  - Dual Slip Rings (AC Alternator) vs. Split-Ring Commutator (DC Dynamo)
  - Real-Time Oscilloscope, Dynamic Angle Scrubbing, and 12-Stage Mathematical Derivations
  - Custom Machine Laboratory with Local Storage Persistence

### 2. Biology Laboratory: Cellular Division & Gametogenesis
- **Location:** Route `/biology`
- **Engine:** `bio/MITOSIS-/core/BiologicalStateEngine.ts`
- **Core Topics:**
  - Complete 47-Stage Human Genome Lifecycle:
    - Mitosis (9 stages: Interphase G2 to Cytokinesis)
    - Meiosis (16 stages: Leptotene through Telophase/Cytokinesis II)
    - Oogenesis (11 stages: Dictyate arrest to 2PN pronuclear formation)
    - Spermatogenesis (11 stages: Spermatogonium to flagellated spermatozoon)
  - Four Decoupled Biological Invariants: Ploidy, Chromosomes, Chromatids, and DNA Content
  - Micro-Tick Bidirectional Timeline Scrubber & Live Event Commentary Feed
  - 12-Level Conceptual Zoom Hierarchy (Organism L0 to Base Pairs L11)
  - Guided Lessons, What-If Experimental Lab & 9-Axis Comparison Matrix

---

## Quick Navigation

* To view the full chronological development history, see [`TIMELINE.md`](./TIMELINE.md).
* For deployment and hosting instructions, see [`DEPLOYMENT_RUNBOOK.md`](./biology/DEPLOYMENT_RUNBOOK.md).
* For automated test suites and invariant verifications, run:
  ```bash
  npm test
  ```
