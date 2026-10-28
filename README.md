# SimulArena — 3D Interactive Science & Engineering Simulation Suite

![SimulArena Banner](public/images/simulation_arena_logo.png)

> **High-Fidelity Virtual Laboratories for Engineering and Biological Sciences**  
> Developed for **Toppers Academy** & **Code Plus Academy**

[![Next.js](https://img.shields.io/badge/Next.js-15.1.7-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0.0-blue?style=flat&logo=react)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-r174-black?style=flat&logo=three.js)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.3-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.17-38bdf8?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Tests-51%2F51%20Passed-brightgreen?style=flat)]()

---

## Table of Contents

- [Overview](#overview)
- [Flagship Simulation Laboratories](#flagship-simulation-laboratories)
  - [1. Physics Lab: AC / DC Generator 3D Engineering Simulator](#1-physics-lab-ac--dc-generator-3d-engineering-simulator)
  - [2. Biology Lab: 47-Stage Cellular Division & Gametogenesis Simulator](#2-biology-lab-47-stage-cellular-division--gametogenesis-simulator)
  - [3. SimulArena Platform & Story-Driven Hub](#3-simularena-platform--story-driven-hub)
- [Tech Stack & Architecture](#tech-stack--architecture)
- [Monorepo Directory Structure](#monorepo-directory-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Development Server](#development-server)
  - [Production Build](#production-build)
  - [Running Tests](#running-tests)
- [Systematic Documentation & Timeline](#systematic-documentation--timeline)
- [License & Attribution](#license--attribution)

---

## Overview

**SimulArena** is an advanced virtual science and engineering simulation environment designed for intuitive conceptual learning, mathematical rigor, and real-time physical experimentation. Combining GPU-accelerated WebGL graphics with deterministic numerical physics engines, SimulArena enables students and engineers to visualize and interact with complex physical and cytological phenomena in real time.

---

## Flagship Simulation Laboratories

### 1. Physics Lab: AC / DC Generator 3D Engineering Simulator
* **Route:** `/` (interactive simulation mode)
* **Electromagnetic Engine:** Single authoritative mathematical state model executing Faraday-Neumann-Lenz induction:
  $$\mathcal{E}(t) = -N \frac{d\Phi}{dt} = N \cdot B \cdot A \cdot \omega_e \cdot \sin(\theta_e)$$
* **Multi-Pole Machine Architectures:** Configurable stator pole counts ($2, 4, 6, 8, 12$ poles) with synchronous electrical frequency relation:
  $$f = \frac{P \cdot n}{120}$$
* **Slip-Ring vs. Split-Ring Commutation:** Live mechanical switching between pure sinusoidal AC Alternator output and full-wave mechanically rectified pulsating DC Dynamo output.
* **Electromechanical Coupling:** Realistic Lenz counter-torque ($\tau_{\text{Lenz}} = \frac{P_{\text{elec}}}{\omega_m}$), internal winding resistance, terminal voltage regulation, and drive power balance.
* **Instrumentation & Laboratory Tools:** Dual-trace live oscilloscope, 12-stage step-by-step mathematical derivations, "What-If?" scenario explorer, and CSV telemetry export.
* **Custom Machine Laboratory:** Step-by-step machine builder with local storage persistence (`ac_gen_saved_configs_v1`) and safe preset transitions.

### 2. Biology Lab: 47-Stage Cellular Division & Gametogenesis Simulator
* **Route:** `/biology`
* **Canonical 47-Stage Genome Lifecycle:**
  - **Mitosis (9 stages):** Interphase G2, Prophase, Prometaphase, Metaphase, Anaphase A, Anaphase B, Telophase, Cytokinesis, Daughter Cells.
  - **Meiosis (16 stages):** Reductional division I (Leptotene, Zygotene, Pachytene, Diplotene, Diakinesis, Metaphase I, Anaphase I, Telophase/Cytokinesis I, Interkinesis) and equational division II (Prophase II through Telophase/Cytokinesis II).
  - **Oogenesis (11 stages):** Decades-long Dictyate arrest, LH surge resumption, acentrosomal spindle formation, asymmetric cytokinesis with Polar Body 1 (PB1) extrusion, Metaphase II CSF/Emi2 arrest, fertilization activation, Polar Body 2 (PB2) extrusion, and 2PN pronuclear stage.
  - **Spermatogenesis (11 stages):** Seminiferous tubule compartmentalization across the Blood-Testis Barrier (BTB), symmetric meiotic divisions, spermiogenesis metamorphosis, histone-to-protamine nuclear condensation, and flagellar motility kinematics.
* **Four Decoupled Biological Invariants:** Independent mathematical tracking of **Ploidy** ($2n/n$), **Chromosome Count** ($46/23/92$), **Chromatid Count** ($92/46/0$), and **DNA Content** ($4C/2C/1C$).
* **Checkpoint & Mechanical Gates:** Strict Spindle Assembly Checkpoint (SAC) tension gating and two-step cohesin cleavage (Rec8 arm cleavage in MI, centromeric Sgo1-PP2A protection until MII).
* **Multi-Scale Zoom Navigation:** 12 conceptual magnification levels spanning from Whole Human Organism (L0) down to DNA Base Pairs (L11).
* **Micro-Tick Transport & Scrubbing:** Bidirectional timeline scrubber with micro-tick interpolation, live event commentary feed, and canonical `Before` $\to$ `Now` $\to$ `Next` explanatory cards for all 47 stages.

### 3. SimulArena Platform & Story-Driven Hub
* **Landing Portal:** Interactive simulation stories, subject catalog filtering (Physics, Biology, Chemistry, Mathematics), difficulty rating chips, and pedagogical bento grid.
* **Unified Design System:** Semantic dark and light theme tokens, responsive fluid layouts, and accessible typography.

---

## Tech Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | **Next.js 15.1.7 (App Router)** | Static page generation, routing, and asset optimization |
| **UI Library** | **React 19.0.0** | Modern component architecture, hooks, and transitions |
| **3D Rendering** | **Three.js r174 + @react-three/fiber** | WebGL canvas, shaders, lighting, and camera pipelines |
| **3D Helpers** | **@react-three/drei** | Orbit controls, text rendering, and environment lighting |
| **Animation** | **GSAP 3.12.7** | Smooth camera transitions and mechanical motions |
| **State Management** | **Zustand + React Context** | Decoupled simulation state, playback, and view state |
| **Styling** | **Tailwind CSS 3.4.17** | Semantic design tokens, dark/light themes, fluid layouts |
| **Language** | **TypeScript 5.7.3** | Strict type safety and mathematical contract interfaces |

---

## Monorepo Directory Structure

```
├── bio/
│   └── MITOSIS-/                 # Cellular biology engine, 3D meshes & test suites
│       ├── components/           # 3D meshes (Chromosome, Spindle, Membrane, Sperm, Oocyte)
│       ├── core/                 # BiologicalStateEngine, FSM, theme tokens & delta data
│       └── tests/                # 51 automated invariant & benchmark test suites
├── docs/                         # Systematic documentation repository
│   ├── README.md                 # Master documentation portal
│   ├── TIMELINE.md               # Chronological development timeline & phase roadmap
│   ├── physics/                  # AC/DC Generator simulator technical specifications
│   └── biology/                  # 47-stage biological state machine specs & QA reports
├── public/                       # Static public assets (images, logos)
├── scripts/                      # Headless CDP verification and testing scripts
├── src/
│   ├── app/                      # Next.js App Router (Landing `/`, Biology `/biology`)
│   ├── components/
│   │   ├── 3d/                   # Three.js generator components (Armature, Coils, Rotor, etc.)
│   │   ├── landing/              # SimulArena portal components (Hero, Bento, Stories, Catalog)
│   │   └── ui/                   # Simulator HUD, Oscilloscope, Derivations, ControlPanel
│   ├── context/                  # SimulationContext & persistence logic
│   └── simulation/               # Headless SimulationEngine & mathematical physics types
├── package.json                  # Monorepo dependencies & scripts
├── tsconfig.json                 # TypeScript compiler configuration & path aliases
└── tailwind.config.ts            # Tailwind styling tokens & theme configuration
```

---

## Getting Started

### Prerequisites
* **Node.js:** v18.18.0 or newer (tested on Node v22 and v24)
* **npm:** v9.0.0 or newer

### Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/atharvakapse831/simularena.git
cd simularena
npm install
```

### Development Server
Launch the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser:
* **Landing Page & AC Generator Simulator:** `http://localhost:3000/`
* **Cellular Division Biology Simulator:** `http://localhost:3000/biology`

### Production Build
To create an optimized production build and launch the production server:
```bash
npm run build
npm run start
```

### Running Tests
Execute the complete automated test suite (51 tests covering biological invariants, mathematical checkpoints, performance benchmarks, and user journeys):
```bash
npm test
```

---

## Systematic Documentation & Timeline

For in-depth technical documentation, specifications, and reports, explore the [`docs/`](./docs/README.md) directory:

- **[Chronological Engineering Timeline](./docs/TIMELINE.md):** Complete development history from Phase 1 through Phase 10 across both physics and biology simulation streams.
- **[Physics Lab Specification](./docs/physics/AC_GENERATOR_SIMULATOR_SPEC.md):** Electromagnetic equations, numerical integration, and electromechanical torque coupling.
- **[Physics Master Upgrade Plan](./docs/physics/AC_GENERATOR_MASTER_UPGRADE_PLAN.md):** Architecture, multi-pole machines, commutation mechanics, and custom lab design.
- **[Canonical Biology Specification](./docs/biology/CANONICAL_BIOLOGY_SPECIFICATION.md):** Exhaustive specification of all 47 human cell division stages, ploidy/chromosome invariants, and the multi-scale hierarchy.
- **[Biology Architecture & Technology](./docs/biology/ARCHITECTURE_AND_TECHNOLOGY_SELECTION.md):** 3D WebGL rendering pipeline, performance budgets, and state architecture.
- **[Deployment Runbook](./docs/biology/DEPLOYMENT_RUNBOOK.md):** Production build verification and deployment instructions.

---

## License & Attribution

Developed with passion by **Toppers Academy** & **Code Plus Academy**.  
All rights reserved © 2026.
