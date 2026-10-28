# Phase 1 — Architecture & Technology Selection

**Document Version:** 1.0.0-ARCHITECTURE  
**Status:** Approved Architectural Decision Record (ADR)  
**Scope:** Interactive 3D Educational Simulation Engine for Mitosis, Meiosis, Oogenesis, Spermatogenesis & Reproductive Anatomy  
**Upstream Contract:** `CANONICAL_BIOLOGY_SPECIFICATION.md` (Phase 0 Canonical Specification)  
**Target Systems:** Core Simulation State Engine, Spatial Scene Graph, Multi-Scale Camera System, 3D Rendering Pipeline, Educational UI Layer, Automated Invariant Test Harness

---

## 1. Executive Summary

This document establishes the official software architecture and technology selection for implementing the biological simulation specified in `CANONICAL_BIOLOGY_SPECIFICATION.md`. 

The primary architectural mandate is **strict decoupling of the biological state machine from the 3D presentation layer**. In conventional 3D educational software, biological logic is frequently entangled with animation tracks, mesh transforms, and game engine callbacks. This coupling inevitably leads to biological inaccuracies, jittery timelines, impossible multi-branching, and broken scientific invariants.

The architecture established herein enforces a unidirectional data flow:
1. **Canonical Biological State Core (Headless TypeScript):** Fully deterministic, platform-agnostic, tick-driven finite state machine (FSM) enforcing biological invariants, checkpoint gates, discrete event dispatching, and independent biological metric accounting.
2. **Simulation Adapter Layer:** Pure transformational bridge that translates discrete biological states and continuous biological kinetics into spatial scene-graph transforms, visual LOD levels, and color-coded tension states.
3. **3D Presentation Layer (Three.js / React Three Fiber r174+ WebGPU/WebGL):** High-performance rendering pipeline handling GPU instancing, multi-scale camera navigation (Levels 0–11), custom shaders, and object picking.
4. **Educational UI / HUD Layer (React 19 & Tailwind CSS):** Context-aware labels, persistent global metric bars ($n, N_{chr}, N_{chr'd}, C$), checkpoint scrubbers, and interactive "What-If" perturbation panels.

---

## 2. Existing Repository Audit

Before evaluating prospective technology stacks, a comprehensive technical audit of the host repository was conducted.

### 2.1 Repository Inventory & Baseline Analysis
```
Host Workspace: E:\code_plus_academy\Simulations_kapse_Toppers Academy
Module Location: E:\code_plus_academy\Simulations_kapse_Toppers Academy\bio\MITOSIS-
Active Framework: Next.js 15.1.7 (App Router) + React 19.0.0
Installed Graphics: Three.js 0.174.0, @react-three/fiber 9.8.1, @react-three/drei 10.7.9
Installed Styling: Tailwind CSS 3.4.17, PostCSS 8.5.1, clsx 2.1.1, tailwind-merge 3.0.1
Installed Animation: GSAP 3.12.7
Language / Toolchain: TypeScript 5.7.3, Node.js runtime
Existing Codebase: AC Generator Physics Simulator (src/)
```

### 2.2 Component & Architecture Audit Table
| Area | Current Implementation | Keep | Replace | Architectural Rationale |
| :--- | :--- | :---: | :---: | :--- |
| **Toolchain & Runtime** | Next.js 15 + React 19 + TypeScript 5.7 | **KEEP** | — | Outstanding developer productivity, strict type checking, native browser execution with zero client installation. |
| **Physics / Engine Core** | Headless TypeScript Engine (`src/simulation/SimulationEngine.ts`) | **KEEP PATTERN** | — | Proves the Academy's architectural pattern of decoupling pure simulation state from React render cycles. |
| **3D Rendering Core** | Three.js 0.174 + React Three Fiber 9.8 | **KEEP** | — | State-of-the-art WebGL/WebGPU capabilities, zero-cost DOM integration, complete declarative control of 3D objects. |
| **UI Component System** | Tailwind CSS + Custom React UI Components | **KEEP** | — | Clean, responsive HUD layouts; fluid clamp typography; dark/light mode compatibility. |
| **Biological Codebase** | None (Greenfield in `bio/MITOSIS-`) | — | **NEW** | Implement Phase 0 canonical biology specification from scratch on top of established patterns. |

---

## 3. Requirements Derived from Phase 0

The canonical biological specification establishes mandatory software requirements that dictate architectural constraints:

```
┌───────────────────────────────────────┬───────────┬────────────────────────────────────────────────────────┐
│ Requirement ID & Description          │ Priority  │ Technical Architecture Implication                     │
├───────────────────────────────────────┼───────────┼────────────────────────────────────────────────────────┤
│ REQ-01: Deterministic State Engine    │ MANDATORY │ Headless core; no rendering or DOM dependencies.       │
│ REQ-02: Strict Metric Decoupling      │ MANDATORY │ Explicit struct: { ploidy, chrCount, chrdCount, dnaC } │
│ REQ-03: Continuous Multi-Scale Zoom   │ MANDATORY │ Levels 0-11; logarithmic depth or local coordinate sp. │
│ REQ-04: Multi-Scale Scene Graph       │ MANDATORY │ Hierarchical DAG: Cell -> Nucleus -> Chr -> Kinetochore│
│ REQ-05: Synchronous Anaphase Cleavage │ MANDATORY │ Genome-wide single-tick transition event.              │
│ REQ-06: Dual Meiotic Divisions        │ MANDATORY │ Meiosis I (reductional) vs Meiosis II (equational) FSM.│
│ REQ-07: Prophase I Substage Progression│ MANDATORY│ Progressive 5-state pipeline (Lepto/Zygo/Pachy/Dip/Dia)│
│ REQ-08: Acentrosomal Spindle Support  │ MANDATORY │ Conditional scene topology (centrosomes absent in egg).│
│ REQ-09: Context-Aware Label Engine    │ MANDATORY │ Dynamic payload schema driven by active state & zoom.  │
│ REQ-10: Decoupled Time Model          │ MANDATORY │ 3 Independent clocks: Biological, Sim, Educational.    │
│ REQ-11: "What-If" Scenario Branching  │ MANDATORY │ Snapshot / rollback / cloneable state tree.            │
│ REQ-12: Error & Failure State Catalog │ MANDATORY │ Branching transitions for nondisjunction, merotely, etc│
│ REQ-13: Deep Object Picking/Isolation │ MANDATORY │ GPU raycasting / BVH / UUID entity picking.            │
│ REQ-14: High Microtubule Count (LOD)  │ MANDATORY │ GPU InstancedMesh / procedural splines for k-fibers.   │
│ REQ-15: Zero-Install Web Deployment   │ MANDATORY │ Pure web delivery (WebGPU/WebGL) for school devices.   │
└───────────────────────────────────────┴───────────┴────────────────────────────────────────────────────────┘
```

---

## 4. Architecture Principles

1. **The Biological Invariant Doctrine:** Biological reality dictates software constraints. Software never compromises biological truth for rendering convenience. If 46 chromosomes must separate synchronously, the state engine cleaves all 46 cohesin instances in a single computational tick.
2. **Headless Engine Independence:** The simulation core must run headlessly in pure Node.js environments for automated invariant unit testing, CI/CD validation, and state serialization without importing Three.js, Canvas, or WebGL.
3. **Observer-Driven Presentation:** The 3D renderer and React UI are strictly read-only observers of the biological state machine. The renderer translates state into geometry, positions, materials, and visibility; it never originates biological transitions.
4. **Three Independent Clocks:** Biological time (microseconds to 50 years), simulation time (internal tick clock), and educational time (learner playback pacing) must run on decoupled temporal accumulators.
5. **Fail-Closed Checkpoint Gates:** Transitions across regulatory barriers (G1/S, G2/M, SAC, CSF, Abscission) require explicit boolean predicate clearance. Incomplete attachments prevent transition by default.

---

## 5. Proposed System Architecture

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                            PRESENTATION LAYER                                │
│                                                                              │
│  ┌─────────────────────────────────────┐  ┌───────────────────────────────┐  │
│  │       REACT 19 EDUCATIONAL HUD      │  │    THREE.JS / R3F CANVAS      │  │
│  │ - Persistent Metrics (n, Chr, C)    │  │ - Multi-Scale Camera (L0-L11) │  │
│  │ - Context-Aware Label Panel         │  │ - Instanced K-Fiber Splines   │  │
│  │ - Checkpoint Stepper / Timeline     │  │ - Chromatin Surface Shaders   │  │
│  │ - "What-If" Experiment Modal        │  │ - Raycast Entity Picking      │  │
│  └──────────────────▲──────────────────┘  └───────────────▲───────────────┘  │
└─────────────────────┼─────────────────────────────────────┼──────────────────┘
                      │ Observes State & Fires Actions      │ Renders Visual Scene
┌─────────────────────┴─────────────────────────────────────┴──────────────────┐
│                         SIMULATION ADAPTER LAYER                             │
│                                                                              │
│  ┌──────────────────────────────┐       ┌─────────────────────────────────┐  │
│  │     SPATIAL SCENE GRAPH      │       │     VISUAL KINETIC ADAPTER      │  │
│  │ - Entity Transforms & Pivot  │       │ - Continuous Interpolation      │  │
│  │ - Dynamic Parent Reparenting │       │ - Elastic Kinetochore Tension   │  │
│  │ - Semantic Visibility Filter │       │ - Chromosome Condensation Alpha │  │
│  └──────────────▲───────────────┘       └─────────────────▲───────────────┘  │
└─────────────────┼─────────────────────────────────────────┼──────────────────┘
                  │ Subscribes to Discrete States           │ Polls Delta Time
┌─────────────────┴─────────────────────────────────────────┴──────────────────┐
│                     CANONICAL BIOLOGY SIMULATION CORE                        │
│                                                                              │
│  ┌──────────────────────────────┐       ┌─────────────────────────────────┐  │
│  │   DETERMINISTIC FSM ENGINE   │       │     DISCRETE EVENT ENGINE       │  │
│  │ - Mitosis State Machine      │◄─────►│ - Event Dispatcher (EV_M01..16) │  │
│  │ - Meiosis I/II State Machine │       │ - Event Queue & History Log     │  │
│  │ - Checkpoint Gate Evaluator  │       │ - Snapshot / Rollback Manager   │  │
│  └──────────────▲───────────────┘       └─────────────────▲───────────────┘  │
│                 │                                         │                  │
│  ┌──────────────┴───────────────┐       ┌─────────────────┴───────────────┐  │
│  │   INVARIANT VALIDATOR ENGINE │       │     MULTI-DOMAIN TIME MANAGER   │  │
│  │ - Metric Accounting Checkers │       │ - Biological Clock Accumulator  │  │
│  │ - Ploidy / DNA Conservation  │       │ - Simulation Physics Clock      │  │
│  │ - Synchronous Cleavage Guard │       │ - Educational Playback Clock    │  │
│  └──────────────────────────────┘       └─────────────────────────────────┘  │
└───────────────────────────────────────▲──────────────────────────────────────┘
                                        │ Loads & Enforces
┌───────────────────────────────────────┴──────────────────────────────────────┐
│                         CANONICAL DATA & SCHEMAS                             │
│  - Karyotype Data (Chr 1-22, X, Y)    - Event Definitions & Prerequisites    │
│  - Stage & Phase Transition Graphs    - Context-Aware Metadata Dictionaries  │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Biological Domain Model

The domain model represents the entities defined in Section 13 of the Canonical Biology Specification as strongly-typed, immutable TypeScript interfaces.

### 6.1 Core Structural Entity Interfaces
```typescript
export type BiologicalPhase =
  | 'G1' | 'S' | 'G2'
  | 'Prophase' | 'Prometaphase' | 'Metaphase' | 'Anaphase' | 'Telophase' | 'Cytokinesis'
  | 'Leptotene' | 'Zygotene' | 'Pachytene' | 'Diplotene' | 'Diakinesis'
  | 'Metaphase_I' | 'Anaphase_I' | 'Telophase_I' | 'Interkinesis'
  | 'Prophase_II' | 'Metaphase_II' | 'Anaphase_II' | 'Telophase_II';

export type DivisionType = 'Mitosis' | 'Meiosis_I' | 'Meiosis_II';

export type AttachmentType = 'Unattached' | 'Monotelic' | 'Syntelic' | 'Amphitelic' | 'Merotelic';

export interface BiologicalMetrics {
  readonly ploidy: '2n' | 'n';
  readonly chromosomeCount: number;
  readonly chromatidCount: number;
  readonly dnaContent: '1C' | '2C' | '4C';
}

export interface KinetochoreState {
  readonly id: string;
  readonly chromatidId: string;
  readonly attachment: AttachmentType;
  readonly tensionScore: number; // 0.0 to 1.0
  readonly isMonoOriented: boolean; // True in Meiosis I
}

export interface SisterChromatidState {
  readonly id: string;
  readonly chromosomeId: string;
  readonly chromatidIndex: 1 | 2;
  readonly kinetochore: KinetochoreState;
  readonly condensationLevel: number; // 0.0 (interphase) to 1.0 (metaphase)
}

export interface ChromosomeState {
  readonly id: string;
  readonly chromosomeNumber: number; // 1 to 22, 23 (X), 24 (Y)
  readonly homologPairId?: string;
  readonly sisterChromatids: readonly [SisterChromatidState, SisterChromatidState] | readonly [SisterChromatidState];
  readonly centromericCohesinIntact: boolean;
  readonly armCohesinIntact: boolean;
  readonly isBivalent: boolean;
  readonly chiasmataCount: number;
}

export interface SpindlePoleState {
  readonly id: string;
  readonly poleIndex: 1 | 2;
  readonly isCentrosomal: boolean; // False in human oocytes!
  readonly position: readonly [number, number, number];
}

export interface CellStateVector {
  readonly divisionType: DivisionType;
  readonly currentPhase: BiologicalPhase;
  readonly metrics: BiologicalMetrics;
  readonly chromosomes: ReadonlyMap<string, ChromosomeState>;
  readonly poles: readonly [SpindlePoleState, SpindlePoleState];
  readonly nuclearEnvelopeIntegrity: number; // 1.0 (intact) -> 0.0 (dispersed)
  readonly contractileRingIngression: number; // 0.0 -> 1.0 (pinched)
  readonly sacSatisfied: boolean;
  readonly activeEventId?: string;
}
```

---

## 7. State Engine Architecture

The state engine is implemented as a finite state machine with pluggable division profiles (`MitosisProfile`, `MeiosisProfile`).

### 7.1 State Machine Lifecycle
```typescript
export interface StateTransitionGuard {
  readonly targetPhase: BiologicalPhase;
  readonly evaluate: (state: CellStateVector) => { canTransition: boolean; failureReason?: string };
}

export class BiologicalStateEngine {
  private currentState: CellStateVector;
  private readonly history: CellStateVector[] = [];
  private readonly guards: Map<BiologicalPhase, StateTransitionGuard[]> = new Map();
  private readonly listeners: Set<(state: CellStateVector) => void> = new Set();

  constructor(initialState: CellStateVector) {
    this.currentState = initialState;
    this.history.push(initialState);
  }

  public getState(): CellStateVector {
    return this.currentState;
  }

  public canTransitionTo(nextPhase: BiologicalPhase): { ok: boolean; reason?: string } {
    const phaseGuards = this.guards.get(nextPhase) || [];
    for (const guard of phaseGuards) {
      const result = guard.evaluate(this.currentState);
      if (!result.canTransition) {
        return { ok: false, reason: result.failureReason };
      }
    }
    return { ok: true };
  }

  public dispatchEvent(event: BiologicalEvent): void {
    // 1. Validate Event Preconditions
    // 2. Compute New Immutable State
    // 3. Run Invariant Validation Checkers
    // 4. Update Current State & History Log
    // 5. Notify Observers (Renderer & UI)
  }
}
```

---

## 8. Event System

Events map directly to the canonical IDs established in Phase 0 (`EV_M01` to `EV_M16` for Mitosis, `EV_Me01` to `EV_Me17` for Meiosis).

### 8.1 Event Classification
```typescript
export interface BiologicalEvent {
  readonly id: string; // e.g. "EV_M10"
  readonly name: string;
  readonly type: 'DISCRETE' | 'CONTINUOUS';
  readonly durationSimSeconds: number;
  readonly prerequisitePhase: BiologicalPhase;
  readonly execute: (state: CellStateVector) => CellStateVector;
  readonly validateInvariants: (before: CellStateVector, after: CellStateVector) => void;
}
```

### 8.2 Synchronous Anaphase Cohesin Cleavage Execution
```typescript
export const CohesinCleavageEvent: BiologicalEvent = {
  id: 'EV_M10',
  name: 'Centromeric Cohesin Cleavage & Anaphase Onset',
  type: 'DISCRETE',
  durationSimSeconds: 0.1, // Switch-like
  prerequisitePhase: 'Metaphase',
  execute: (prevState: CellStateVector): CellStateVector => {
    if (!prevState.sacSatisfied) {
      throw new Error('SAC violation: Cannot trigger anaphase while SAC is active');
    }
    
    // Transform all 46 duplicated chromosomes into 92 independent single-chromatid chromosomes
    const updatedChromosomes = new Map<string, ChromosomeState>();
    
    for (const [id, chr] of prevState.chromosomes.entries()) {
      // Cleave cohesin
      updatedChromosomes.set(id, {
        ...chr,
        centromericCohesinIntact: false,
        armCohesinIntact: false,
      });
    }

    return {
      ...prevState,
      currentPhase: 'Anaphase',
      activeEventId: 'EV_M10',
      metrics: {
        ploidy: '2n',
        chromosomeCount: 92, // Chromatids now counted as independent chromosomes
        chromatidCount: 92,
        dnaContent: '4C',
      },
      chromosomes: updatedChromosomes,
    };
  },
  validateInvariants: (before, after) => {
    if (after.metrics.chromosomeCount !== 92) {
      throw new Error(`Invariant failed: Post-cleavage chromosome count must be 92, got ${after.metrics.chromosomeCount}`);
    }
    if (after.metrics.ploidy !== '2n') {
      throw new Error(`Invariant failed: Cell remains diploid (2n) at anaphase, got ${after.metrics.ploidy}`);
    }
  }
};
```

---

## 9. Time Architecture

The simulation engine maintains three independent time domains:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        TIME DOMAIN ARCHITECTURE                        │
├─────────────────────┬───────────────────┬──────────────────────────────┤
│ Clock Name          │ Units             │ Architectural Role           │
├─────────────────────┼───────────────────┼──────────────────────────────┤
│ BiologicalTimeClock │ Minutes / Decades │ Displays true in vivo time   │
│ SimulationClock     │ Seconds           │ Drives deterministic physics │
│ PlaybackClock       │ Scaled Real-Time  │ Drives UI rendering & pacing │
└─────────────────────┴───────────────────┴──────────────────────────────┘
```

```typescript
export class MultiDomainTimeManager {
  private biologicalTimeSeconds: number = 0;
  private simulationTimeSeconds: number = 0;
  private playbackTimeSeconds: number = 0;
  private playbackRate: number = 1.0; // 0.1x to 10.0x
  private isPaused: boolean = false;

  public tick(wallDeltaSeconds: number): { simDelta: number; bioDelta: number } {
    if (this.isPaused) return { simDelta: 0, bioDelta: 0 };

    const effectiveDelta = wallDeltaSeconds * this.playbackRate;
    this.playbackTimeSeconds += wallDeltaSeconds;
    this.simulationTimeSeconds += effectiveDelta;
    
    // Biological time scaling depends on current phase
    // e.g., G1 is heavily accelerated, Anaphase is near real-time ratio
    const bioDelta = this.calculateBiologicalDelta(effectiveDelta);
    this.biologicalTimeSeconds += bioDelta;

    return { simDelta: effectiveDelta, bioDelta };
  }

  public performTimeSkip(years: number): void {
    // Used explicitly for human female dictyate arrest
    this.biologicalTimeSeconds += years * 365.25 * 24 * 3600;
  }
}
```

---

## 10. Scene Graph Architecture

To decouple biological identity from 3D coordinates, the architecture introduces a three-tiered spatial representation:

```
[BiologicalEntity] (Domain Core: ID, State, Biological Role)
        │
        ▼
[SpatialSceneNode] (Abstract Spatial Model: Local Transform, Bounding Box, Target Pole)
        │
        ▼
[RenderMeshInstance] (Three.js GPU Representation: Instanced Buffer, Material, Shader)
```

### Hierarchy
```
CellContainer (Level 5)
  ├── CorticalMembraneMesh
  ├── SpindleGroup (Level 6)
  │     ├── Pole1_MTOC (Acentrosomal or Centrosomal)
  │     ├── Pole2_MTOC
  │     ├── InterpolarMesh (Instanced splines)
  │     └── AstralMesh
  └── ChromosomeGroup (Level 7)
        └── Chromosome_01..46 (Transform Nodes)
              ├── Chromatid_A_Mesh (Level 8)
              ├── Chromatid_B_Mesh (Level 8)
              ├── CentromereNode (Level 9)
              │     ├── InnerKinetochore_A (CCAN)
              │     ├── OuterKinetochore_A (KMN)
              │     └── K-Fiber_A_Mesh (Instanced 20-MT bundle)
              └── (Meiosis I Only): SynaptonemalComplexMesh (Level 10)
```

---

## 11. Zoom / LOD Architecture

The 12-level zoom hierarchy (Levels 0–11) is managed through **Semantic Level of Detail (SLOD)**:

```
┌───────┬─────────────────────────┬─────────────────────────┬───────────────────────────────┐
│ Level │ Conceptual Entity       │ Active Geometry Mode    │ Memory Strategy               │
├───────┼─────────────────────────┼─────────────────────────┼───────────────────────────────┤
│ L0-L1 │ Whole Body / Pelvis     │ Low-Poly Surface Mesh   │ Loaded on entry               │
│ L2-L4 │ Organ / Tissue / Niche  │ Cross-Sectional Splines │ Swapped via asset stream      │
│ L5-L6 │ Cell / Spindle System   │ Deformable Sphere + MTs │ Permanent Core Geometry       │
│ L7-L9 │ Chromosome / Kinetochore│ Full 46 Condensed Meshes│ GPU Instancing + Morph Target │
│ L10-11│ Macromolecular / Atomic │ Schematic Ribbon Models │ Toggleable Layer Overlay      │
└───────┴─────────────────────────┴─────────────────────────┴───────────────────────────────┘
```

**Transition Rules:**
* As camera distance passes threshold $D_{L6 \to L7}$, the cellular membrane material transitions from opaque to high-transparency Fresnel glass, while chromosome geometry transitions from low-res bounding cylinders to fully articulated chromatid meshes.
* Molecular details (Levels 10–11) are rendered in a dedicated **Schematic Inspection Overlay** rather than loading millions of atomic spheres into the main cell scene graph.

---

## 12. Camera Architecture

Traversing from human pelvic scale (~0.2 m) down to kinetochores (~100 nm) represents a spatial range spanning $10^6$ orders of magnitude. A standard 32-bit depth buffer will suffer severe Z-fighting and precision breakdown across this range.

### Architectural Solution: Multi-Scale Coordinate Rebasing
1. **Logarithmic Depth Buffer:** Enabled on Three.js WebGL/WebGPU renderer (`logarithmicDepthBuffer: true`).
2. **Coordinate Rebasing (Floating Origin):** The simulation does not position molecular structures at $10^{-7}$ meters in world space. Instead, each major scale domain (Anatomy, Cell, Chromosome) operates in its own normalized coordinate space ($[-10, 10]$ units). Smooth logarithmic camera transitions cross boundaries via camera matrix interpolation and scene swapping.
3. **Spindle-Axis Snap Alignment:** One-click orientation matrix locking the camera vector parallel or orthogonal to the vector between `SpindlePole_1` and `SpindlePole_2`.

---

## 13. Rendering Strategy

```
┌─────────────────────────────────┬────────────────────────────────────────────────────────┐
│ Visual Component                │ Technical Rendering Strategy                           │
├─────────────────────────────────┼────────────────────────────────────────────────────────┤
│ Chromosome Arms                 │ Deformable polygonal mesh with custom subsurface-      │
│                                 │ scattering Fresnel shader; morph targets for compact.  │
│ Kinetochore Microtubule Bundles │ Three.js InstancedMesh sharing cylinder geometry,      │
│                                 │ updated via dynamic transformation matrix buffers.     │
│ Centrosome PCM Asters           │ GPU particle system with radial density gradient.      │
│ Nuclear Envelope Dissolution    │ Vertex-shader noise displacement dissolving into ER.   │
│ Contractile Ring                │ Toroidal geometry with dynamic radius and emissive map.│
│ Fertilization Calcium Wave      │ Spherical wave-front shader pulsating across cytoplasm.│
└─────────────────────────────────┴────────────────────────────────────────────────────────┘
```

---

## 14. UI Architecture

The educational UI is built using React 19 components layered above the 3D canvas:

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [TOP BAR] Global Biological Metrics (Always Visible across All Views)        │
│ Ploidy: [ 2n (Diploid) ] | Chromosomes: [ 46 ] | Chromatids: [ 92 ] | DNA: 4C│
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│                            [ 3D SIMULATION CANVAS ]                          │
│                                                                              │
│                                                                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ [BOTTOM CONTROLS]                                                            │
│ [◄◄ Step Back]  [▶ Play / ⏸ Pause]  [Step Forward ►►]  Speed: [ 1.0x ▼ ]      │
│ ──●─────────────────────────────────────────────────── Timeline / Checkpoints│
│ [G1] ── [S] ── [G2] ── [Pro] ── [Prometa] ── [META] ── [Ana] ── [Telo]       │
├──────────────────────────────────────────────────────┬───────────────────────┤
│ [LEFT] Stage & Context Inspector                     │ [RIGHT] Context Label │
│ Current Event: EV_M08 Chromosome Congression         │ Selection: Chr 7      │
│ SAC Status: 🟡 90/92 Kinetochores Attached           │ Level: Chromosomal    │
│ "What-If" Experiments Panel [Open]                   │ Why it matters: [...] │
└──────────────────────────────────────────────────────┴───────────────────────┘
```

---

## 15. Asset Pipeline

1. **Source Assets:** Created in Blender 4.x in real-world metric scale.
2. **Export Standard:** glTF 2.0 (`.glb`) with Draco mesh compression and embedded PBR material definitions.
3. **Rigging & Morph Targets:** Chromosomes carry blend-shapes for condensation ($0.0 \to 1.0$) and V-shape anaphase trailing.
4. **Naming Convention:**
   - `chr_{01..22,X,Y}_maternal.glb`
   - `chr_{01..22,X,Y}_paternal.glb`
   - `spindle_pole_centrosomal.glb`
   - `spindle_pole_acentrosomal.glb`
5. **Runtime Ingestion:** Loaded asynchronously via `@react-three/drei`'s `useGLTF` with preload caches.

---

## 16. Data & Serialization

* **State Snapshot Schema:** Serialized as compact JSON matching the `CellStateVector` interface.
* **Deterministic Replay:** Recorded as an array of discrete event logs with timestamps:
  `{ timestampSim: number, eventId: string, parameters?: Record<string, unknown> }`.
* **State Tree Branching:** When a learner executes a "What-If" experiment (e.g., cutting cohesin prematurely), the engine snapshots the current state, creates a branch ID (`branch_whatif_01`), and continues simulation on the cloned state vector without mutating canonical history.

---

## 17. Testing Architecture

The project requires an automated test harness validating biological fidelity before visual deployment:

1. **Biological Invariant Test Suite:**
   - Asserts chromosome, chromatid, and DNA counts across all stages.
   - Asserts strict diploidy ($2n$) retention at mitotic anaphase.
   - Asserts reduction to haploidy ($n$) at Meiosis I completion without sister separation.
   - Asserts zero DNA replication during meiotic interkinesis.
2. **Finite State Machine Test Suite:**
   - Tests illegal transitions (e.g., entering Anaphase while SAC is active throws error).
   - Tests checkpoint gate satisfaction logic.
3. **Visual State Adapter Tests:**
   - Asserts that 3D positions and visibility flags accurately mirror the domain state.

---

## 18. Performance Model

To guarantee 60 FPS on school-grade Chromebooks and laptops, the following budgets are established:

```
┌─────────────────────────────────┬──────────────────────┬─────────────────────────────┐
│ Metric                          │ Budget (Chromebook)  │ Typical Desktop Workstation │
├─────────────────────────────────┼──────────────────────┼─────────────────────────────┤
│ Target Frame Rate               │ 60 FPS (min 30 FPS)  │ 60 - 120 FPS                │
│ Max Draw Calls per Frame        │ < 80 draw calls      │ < 200 draw calls            │
│ Max Triangle Count              │ < 350,000 triangles  │ < 1,500,000 triangles       │
│ Peak GPU Texture Memory         │ < 150 MB             │ < 500 MB                    │
│ Simulation Engine CPU Tick Time │ < 1.5 ms             │ < 0.3 ms                    │
│ WebGL/WebGPU Initialization Time│ < 2.0 seconds        │ < 0.8 seconds               │
└─────────────────────────────────┴──────────────────────┴─────────────────────────────┘
```

---

## 19. Technology Candidates

The following candidate technologies were evaluated objectively against the Phase 0 requirements:

1. **Candidate A: Three.js / React Three Fiber (R3F) 9.8+ on Next.js 15 (WebGPU/WebGL)**
2. **Candidate B: Babylon.js 7.x (WebGPU/WebGL)**
3. **Candidate C: Godot Engine 4.x (Web Export via WebAssembly/WASM)**
4. **Candidate D: Unity 6 (WebGL Export)**
5. **Candidate E: Unreal Engine 5.x (Pixel Streaming)**

---

## 20. Candidate Comparison

```
┌──────────────────────────┬──────────────┬──────────────┬──────────────┬──────────────┬──────────────┐
│ Criteria                 │ Three.js/R3F │ Babylon.js   │ Godot 4 WASM │ Unity 6 Web  │ Unreal Pixel │
├──────────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ Web Ecosystem Fit        │ NATIVE       │ NATIVE       │ POOR (WASM)  │ POOR (WASM)  │ SEVERE RISK  │
│ Headless TS State Engine │ 100% UNIFIED │ 100% UNIFIED │ SPLIT (C#/GD)│ SPLIT (C#)   │ SPLIT (C++)  │
│ DOM / UI Integration     │ SEAMLESS     │ MODERATE     │ AWKWARD      │ AWKWARD      │ VERY POOR    │
│ Client Download Size     │ ~2-5 MB      │ ~6-10 MB     │ ~35-50 MB    │ ~60-120 MB   │ 0 (Stream)   │
│ Multi-Scale Zoom Control │ HIGH (Custom)│ HIGH (Custom)│ MODERATE     │ HIGH (Custom)│ EXCELLENT    │
│ GPU Instancing (K-Fiber) │ EXCELLENT    │ EXCELLENT    │ GOOD         │ EXCELLENT    │ EXCELLENT    │
│ Mobile/Chromebook Perf.  │ EXCELLENT    │ EXCELLENT    │ VARIABLE     │ POOR-FAIR    │ NETWORK-DEP  │
│ Licensing & Royalty      │ MIT (Free)   │ Apache (Free)│ MIT (Free)   │ Closed/Fees  │ Closed/Royal.│
└──────────────────────────┴──────────────┴──────────────┴──────────────┴──────────────┴──────────────┘
```

---

## 21. Weighted Evaluation

```
┌─────────────────────────────────┬────────┬──────────────┬────────────┬─────────┬─────────┬─────────┐
│ Evaluation Category             │ Weight │ Three.js/R3F │ Babylon.js │ Godot 4 │ Unity 6 │ Unreal  │
├─────────────────────────────────┼────────┼──────────────┼────────────┼─────────┼─────────┼─────────┤
│ Simulation/State Integration    │ 15%    │ 10 / 10      │ 10 / 10    │ 5 / 10  │ 5 / 10  │ 3 / 10  │
│ 3D Rendering & Shaders          │ 15%    │ 9 / 10       │ 9 / 10     │ 7 / 10  │ 9 / 10  │ 10 / 10 │
│ Multi-Scale Zoom / LOD          │ 10%    │ 9 / 10       │ 8 / 10     │ 7 / 10  │ 9 / 10  │ 9 / 10  │
│ UI Integration & HUD            │ 10%    │ 10 / 10      │ 7 / 10     │ 4 / 10  │ 4 / 10  │ 2 / 10  │
│ Performance on Target Hardware  │ 10%    │ 9 / 10       │ 8 / 10     │ 6 / 10  │ 5 / 10  │ 4 / 10  │
│ Zero-Install Cross-Platform Web │ 10%    │ 10 / 10      │ 10 / 10    │ 5 / 10  │ 4 / 10  │ 1 / 10  │
│ Interactive Manipulation        │ 10%    │ 9 / 10       │ 9 / 10     │ 7 / 10  │ 8 / 10  │ 8 / 10  │
│ Developer Velocity & Toolchain  │ 10%    │ 10 / 10      │ 8 / 10     │ 6 / 10  │ 5 / 10  │ 4 / 10  │
│ Testing & Invariant Validation  │ 5%     │ 10 / 10      │ 9 / 10     │ 5 / 10  │ 5 / 10  │ 4 / 10  │
│ Asset Pipeline Compatibility    │ 5%     │ 9 / 10       │ 9 / 10     │ 8 / 10  │ 9 / 10  │ 9 / 10  │
├─────────────────────────────────┼────────┼──────────────┼────────────┼─────────┼─────────┼─────────┤
│ TOTAL WEIGHTED SCORE            │ 100%   │ 9.45 / 10    │ 8.70 / 10  │ 6.00/10 │ 6.10/10 │ 5.15/10 │
└─────────────────────────────────┴────────┴──────────────┴────────────┴─────────┴─────────┴─────────┘
```

---

## 22. Risks & Tradeoffs

```
┌──────────────────────────────────────┬─────────────┬────────────────────────────────────────────────────────┐
│ Technical Risk                       │ Severity    │ Architectural Mitigation Strategy                      │
├──────────────────────────────────────┼─────────────┼────────────────────────────────────────────────────────┤
│ Floating-point jitter across L0-L11  │ HIGH        │ Logarithmic depth buffer + Coordinate space rebasing.  │
│ Draw call saturation with k-fibers   │ MEDIUM      │ InstancedMesh with pre-computed transform buffers.     │
│ React re-render lag under 60 FPS tick│ HIGH        │ Decouple simulation engine: React UI polls via throttled│
│                                      │             │ zustand/listener hooks; 3D canvas reads refs directly. │
│ WebGPU availability across browsers  │ LOW         │ Three.js WebGPU renderer with automatic WebGL2 fallback│
│ Asset bundle size over slow networks │ MEDIUM      │ Draco compression + progressive SLOD lazy-loading.    │
└──────────────────────────────────────┴─────────────┴────────────────────────────────────────────────────────┘
```

---

## 23. Recommended Technology Stack

Based on rigorous requirements extraction, repository compatibility, and weighted scoring, the official technology stack is:

* **Core Simulation State Engine:** Pure TypeScript 5.7+ (Headless, 0 UI/Render dependencies).
* **3D Presentation Engine:** **Three.js 0.174+** with **React Three Fiber 9.8+** (utilizing Three.js WebGPU / WebGL2 Fallback).
* **Helper / Camera Systems:** `@react-three/drei` (CameraControls, InstancedMesh helpers).
* **Educational UI Framework:** **React 19** + **Tailwind CSS** (integrated in existing Next.js App Router).
* **Kinetic Transitions:** **GSAP 3.12+** (for UI and smooth camera matrix interpolations).
* **Asset Pipeline:** Blender 4.x $\to$ glTF 2.0 with Draco compression.
* **Automated Invariant Test Runner:** Node.js native test runner / Vitest.

---

## 24. Rejected Alternatives

1. **Unity 6 WebGL:** Rejected due to excessive build payload (>60 MB initial download), awkward integration with web DOM educational interfaces, and friction for school Chromebook deployment.
2. **Unreal Engine 5 Pixel Streaming:** Rejected due to severe infrastructure server costs and dependency on continuous high-bandwidth low-latency networks, making it unviable for accessible educational software.
3. **Godot 4 Web:** Rejected due to C#/GDScript language bifurcation requiring complex interop layers with the web host, and inconsistent WebAssembly performance on iOS Safari.
4. **Babylon.js:** Highly viable, but scored lower than Three.js/R3F due to less idiomatic React component integration and lack of existing repository alignment.

---

## 25. Prototype Plan

To validate the hardest technical requirements before full production, a technical proof of concept is constructed.

### Prototype Scope & Milestones:
1. **Scene Hierarchy:** Root Cell $\to$ Nucleus $\to$ Chromosome $\to$ Chromatids $\to$ Centromere $\to$ Kinetochores $\to$ Microtubule k-fibers.
2. **Navigation:** Orbit, pan, smooth continuous zoom, and camera focus.
3. **Inspection & Isolation:** Click to select entity, display dynamic context-aware label, dim unselected entities.
4. **Global Persistent Metrics:** HUD displaying Ploidy ($2n$), Chromosome count, Chromatid count, and DNA content ($C$).
5. **Decisive Biological Transition:**
   $$\text{Metaphase } (46\text{ chr, } 92\text{ chr'd, } 4C) \xrightarrow{\text{SAC Clearance}} \text{Cohesin Cleavage} \xrightarrow{} \text{Anaphase } (92\text{ single chrs, } 92\text{ chr'd, } 4C)$$
   Proving that the 3D renderer strictly observes domain state rather than driving the logic.

---

## 26. Migration / Scalability Plan

The simulation architecture is structured to scale cleanly through future project phases:
* **Phase 2 (Core Mitosis Vertical Slice):** Full 46-chromosome mitosis with high-fidelity meshes and complete checkpoint controls.
* **Phase 3 (Meiosis & Prophase I Deep Dive):** Swappable `MeiosisEngine` implementing bivalent synapsis, crossing-over, and two-step REC8 cleavage.
* **Phase 4 (Human Gametogenesis & Reproductive Anatomy):** Integrated macro-to-micro pelvic anatomy scenes and hormonal resumption circuits.

---

## 27. Open Technical Questions

1. *What is the optimal Draco mesh quantization setting balancing chromosome surface quality against mobile memory usage?*
2. *Can WebGPU compute shaders be leveraged to calculate real-time stochastic search-and-capture paths for 92 k-fibers?*
3. *How should the transition between the 4-chromosome pedagogical mode and the full 46-chromosome karyotype mode be animated to preserve visual continuity?*

---

## 28. Architecture Decision Records (ADR Summary)

* **ADR-01: Engine Decoupling:** The biological state machine shall remain 100% headless TypeScript with zero rendering or DOM imports.
* **ADR-02: Metric Invariance:** Ploidy, chromosome count, chromatid count, and DNA mass are independent stored state properties validated by automated invariant rules on every state transition.
* **ADR-03: Multi-Domain Clocks:** Biological, simulation, and educational playback time shall run on independent accumulators.
* **ADR-04: Technology Selection:** The project shall utilize Three.js / React Three Fiber on Next.js 15 with React 19 and Tailwind CSS.

---

## 29. Current Technology Sources

1. Three.js Documentation & WebGPU Capabilities (r174, 2025/2026). [Threejs.org](https://threejs.org/).
2. React Three Fiber Documentation (v9.x for React 19). [Pmnd.rs](https://docs.pmnd.rs/react-three-fiber).
3. Next.js 15 Architecture Guide. [Nextjs.org](https://nextjs.org/docs).
4. Khronos Group glTF 2.0 Specification & Draco Compression. [Khronos.org](https://www.khronos.org/gltf/).
5. WebGPU W3C Working Draft & Browser Implementation Status (2025/2026). [W3C.org](https://www.w3.org/TR/webgpu/).
