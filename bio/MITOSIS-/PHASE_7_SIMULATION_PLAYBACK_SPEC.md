# Phase 7 — Simulation Playback & Temporal Comprehension Specification

## Executive Summary

This document specifies the software architecture, time infrastructure, seeking algorithms, canonical biological delta system, and persistent commentary pipeline established in Phase 7. The primary goal is delivering deterministic, intuitive, and scientifically rigorous playback across all 4 cellular division processes (Mitosis, Meiosis, Oogenesis, Spermatogenesis) encompassing 47 canonical stages.

---

## 1. Timeline & Time Infrastructure Model

### 1.1 Micro-Tick Resolution & Biological Time Scale
The simulation engine runs on a deterministic integer tick counter (`tickCount: number`) coupled with a fractional time accumulator (`biologicalTimeSeconds: number`):
* **Tick Rate:** 60 Hz base tick frequency ($16.66\text{ ms}$ wall-clock delta at $1.0\times$ speed).
* **Speed Scales:** Supported speeds: $0.25\times, 0.5\times, 1.0\times, 2.0\times, 5.0\times$.
* **Tick Duration in Biology:**
  * Mitosis: $1\text{ tick} \approx 1.2\text{ biological seconds}$ (total mitosis cycle $\approx 60\text{ minutes}$).
  * Meiosis: $1\text{ tick} \approx 12\text{ biological minutes}$ (total meiosis cycle $\approx 24\text{ days}$).
  * Oogenesis Dictyate Arrest: Accelerated scale representing decades ($1\text{ tick} \approx 0.1\text{ years}$ during arrest time-skips).

### 1.2 Playback States & Transitions
The timeline operates across four strictly defined playback states:

```mermaid
stateDiagram-v2
    [*] --> PAUSED
    PAUSED --> PLAYING: Play Button (Spacebar)
    PLAYING --> PAUSED: Pause Button (Spacebar)
    PLAYING --> SCRUBBING: User begins slider drag
    PAUSED --> SCRUBBING: User begins slider drag
    SCRUBBING --> PAUSED: Drag released (if was paused)
    SCRUBBING --> PLAYING: Drag released (if was playing)
    PLAYING --> STEPPING: Step Back / Step Forward
    PAUSED --> STEPPING: Step Back / Step Forward
    STEPPING --> PAUSED: Step completes
```

* **PLAYING:** The engine ticks continuously via `requestAnimationFrame` loop. Pulsing emerald indicator with live speed readout (`● PLAYING (1.0×)`).
* **PAUSED:** Ticking halts. The current snapshot is frozen in memory. Amber status pill (`Ⅱ PAUSED`). All 3D orbit controls and entity inspection remain active.
* **SCRUBBING:** Continuous range slider updates tick in real-time. Snapshot is replayed from the snapshot buffer.
* **STEPPING:** Advances or rewinds the simulation by exactly 10 ticks (or to phase boundary), updating metrics and 3D positions deterministically.

---

## 2. Seeking & Scrubbing Rules

### 2.1 Continuous Micro-Tick Scrubbing
Unlike earlier prototypes that stepped only between coarse phase names, the Phase 7 scrubber provides continuous slider scrubbing:
* Range: `0` to `maxTicks` (dynamically determined per process, default 1,000 ticks).
* Current Position: `tickCount`.
* On Slider Input: `fsm.seekTick(targetTick)`.
* Scrubbing while Playing: If the user scrubs while the simulation is actively playing, playback is temporarily paused during the pointer drag and automatically resumed upon slider release.

### 2.2 Boundary-Aware Step Backward / Forward
* **Step Forward (`⏭` or `ArrowRight`):**
  * Ticks advance by $+10$.
  * If $+10$ exceeds the current phase duration, advances directly to the first tick of the subsequent phase.
  * Clamps at the final phase (e.g., `DAUGHTER_G1`, `FOUR_HAPLOID_PRODUCTS`, `PRONUCLEAR_STAGE_2PN`, `SPERMATOZOON_RELEASE`).
* **Step Backward (`⏮` or `ArrowLeft`):**
  * Ticks rewind by $-10$.
  * If $-10$ rewinds past the start of the current phase, transitions cleanly to the previous phase boundary.
  * Clamps safely at tick $0$ (never underflows or causes negative time indices).

### 2.3 Instant Phase Fast-Jump
* Users can click any phase chip on the top timeline track (e.g., jump from *G2* directly to *Anaphase A*).
* `fsm.jumpToPhase(phase)` calls `engine.transitionToPhase(phase)`.
* The engine clears ephemeral state, initializes canonical genome configuration for that phase, evaluates the Spindle Assembly Checkpoint (SAC), records a transition event in the event history, and saves a keyframe snapshot.

---

## 3. Canonical Biological Delta Model ("What Changed?")

### 3.1 Data Architecture
Defined in `bio/MITOSIS-/core/biologicalDeltaData.ts`, every one of the 47 stages has a four-part canonical explanation:

```typescript
export interface PhaseDelta {
  phase: SimulationPhase;
  title: string;
  before: string;     // Biological state prior to this stage
  now: string;        // Active morphological & molecular events
  next: string;       // Next immediate biological milestone
  keyChange: string;   // High-yield takeaway for examinations
}
```

### 3.2 Coverage Matrix
The canonical repository provides **100% complete coverage** across all biological processes:

| Process | Total Stages | Sample Stages | Verified Coverage |
| :--- | :--- | :--- | :--- |
| **Mitosis** | 9 | Interphase G2, Prophase, Prometaphase, Metaphase, Anaphase A, Anaphase B, Telophase, Cytokinesis, Daughter G1 | 9 / 9 (100%) |
| **Meiosis** | 16 | Premeiotic G1/S, Leptotene, Zygotene, Pachytene, Diplotene, Diakinesis, Metaphase I, Anaphase I, Telophase I, Interkinesis, Prophase II, Metaphase II, Anaphase II, Telophase II, Four Haploid Products | 16 / 16 (100%) |
| **Oogenesis** | 11 | Oogonia Expansion, Dictyate Arrest, Follicular Recruitment, LH Surge Resumption, GVBD, Metaphase I (Acentrosomal), PB1 Extrusion, Metaphase II Arrest, Fertilization Activation, PB2 Extrusion, Pronuclear Stage 2PN | 11 / 11 (100%) |
| **Spermatogenesis** | 11 | Spermatogonia Stem A, Committed B, Primary Spermatocyte (Preleptotene/Prophase I), Meiosis I, Secondary Spermatocyte, Meiosis II, Round Spermatid, Spermiogenesis Elongation, Protamination, Spermatozoon Release | 11 / 11 (100%) |
| **Total** | **47** | Complete Cell Division Spectrum | **47 / 47 (100%)** |

### 3.3 Visual Presentation
The delta is rendered in a dedicated collapsible card on the left side of the screen (`MitosisHUD.tsx`):
* **Before (Gray):** Explains where the cell just came from (e.g., *"Centrosomes separated, nuclear envelope fragmented, chromosomes condensing"*).
* **Now (Emerald Highlight):** Details the active cellular mechanisms (e.g., *"All 46 chromosomes amphitelically aligned on the equatorial metaphase plate"*).
* **Next (Blue):** Previews the impending milestone (e.g., *"Synchronous cohesin cleavage triggers Anaphase A poleward transit"*).
* **Key Change Badge (Amber Accent):** High-yield exam distinction (e.g., *"Crucial difference: In Meiosis I, homologous pairs align as bivalents, NOT individual replicated chromosomes"*).

---

## 4. Persistent Biological Commentary & Event Log

### 4.1 Real-Time Commentary Ticker
The Timeline Player includes a live one-line biological ticker directly below the transport controls:
* Displays the most recent `BiologicalEvent` emitted by the state engine.
* Emphasizes the exact tick and biological time: `[00:14] Transition to ANAPHASE_A - Separase cleaves cohesin rings`.
* Updates automatically on every phase transition, SAC checkpoint evaluation, cohesin cleavage, crossover event, and polar body extrusion.

### 4.2 Chronological Event Log Drawer
Clicking the `📜 Log (N)` button in the commentary ticker opens a slide-over modal containing the complete history of up to 50 biological events:
* Displays event timestamps, event codes (`EV_SAC_SATISFIED`, `EV_MEI1_HOMOLOG_DISJUNCTION`, `EV_OOG_LH_SURGE`), and clinical descriptions.
* Allows students and educators to review the exact sequence of cellular events leading up to the current state.
* Fully searchable and scrollable with zero layout interference with the 3D viewport.
