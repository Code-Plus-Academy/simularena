# Phase 7 — Simulation Comprehension, Playback & Interaction UX Audit

## Executive Summary

Phase 7 resolves the primary user-experience deficit of the cell division simulator: **control competition and simulation state confusion**. Prior to Phase 7, the interface had powerful simulation capabilities (SAC perturbation, cohesin cleavage, 18 visualization toggles, multi-scale anatomical progression, camera presets, guided tours), but controls were fragmented across the viewport, visually competing with the 3D chromosome canvas, and lacking a clear temporal "Before → Now → Next" narrative.

This audit details the complete inventory of controls, their categorization into a strict **4-part Interaction Hierarchy**, the conflicts identified and eliminated, and the new visual layout architecture that establishes the 3D canvas as the visual hero.

---

## 1. Complete Control Inventory & Classification

All simulator controls have been cataloged and mapped into one of four orthogonal domains:

| Control Name | Previous Location | Domain | Phase 7 Redesign Location | Purpose & Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Play / Pause** | Bottom bar & HUD | **Playback** | Timeline Player (Center-Left) | Toggles simulation clock without resetting state or camera. Pulsing status badge in Top HUD. |
| **Scrubber Slider** | Bottom bar (Discrete) | **Playback** | Timeline Player (Center Track) | Continuous interactive HTML5 range slider with live drag-to-seek, micro-tick resolution, and timecode. |
| **Step Backward (⏮)** | *Missing* | **Playback** | Timeline Player (Bottom Row) | Rewinds simulation by 10 ticks or jumps to previous phase boundary. Clamps safely at 0. |
| **Step Forward (⏭)** | Bottom bar | **Playback** | Timeline Player (Bottom Row) | Advances simulation by 10 ticks or to next phase boundary. |
| **Phase Fast-Jumps** | Horizontal chips | **Playback** | Timeline Scrubber Top Track | Interactive phase chips with active amber glow, completed checkmarks, and duration weighting. |
| **Speed Selector** | Bottom bar | **Playback** | Timeline Player (Bottom Row) | Pill buttons: 0.25×, 0.5×, 1.0×, 2.0×, 5.0×. Modifies clock frequency without mutating genome state. |
| **Reset Simulation** | Bottom bar | **Playback** | Timeline Player (Right edge) | Resets current process clock to tick 0, clears perturbations, and initializes default phase. |
| **Process Selector** | Top bar dropdown | **Simulation State** | Top HUD & Config Drawer | Switches process (Mitosis, Meiosis, Oogenesis, Spermatogenesis). Rebuilds genome state cleanly. |
| **Phase Progression** | Implicit FSM | **Simulation State** | Primary HUD Status Pill | Displays current phase with canonical abbreviation and progress percentage. |
| **SAC Perturbation** | What-If Lab only | **Simulation State** | Config Drawer (Tab 2) | Detaches kinetochore on targeted chromatid to trigger SAC arrest. |
| **SAC Repair** | What-If Lab only | **Simulation State** | Config Drawer (Tab 2) | Re-attaches kinetochore to amphotelic state with high tension. |
| **Cohesin Cleavage** | What-If Lab only | **Simulation State** | Config Drawer (Tab 2) | Forces premature cohesin ring opening (Separase activation simulation). |
| **Developmental Age** | TimeSkip Floating Card | **Simulation State** | Config Drawer & Context Bar | Sliders for 12–50 years in Dictyate Arrest (Oogenesis). Non-overlapping. |
| **LH Surge / Fert.** | TimeSkip Floating Card | **Simulation State** | Config Drawer & Context Bar | Hormonal cascade and sperm entry triggers. |
| **Failure Scenarios** | What-If Lab only | **Simulation State** | Config Drawer (Tab 2) | Nondisjunction, Colchicine, Monopolar, Robertsonian, Robertsonian Translocation. |
| **Entity Inspector** | Left overlay (colliding) | **Inspection** | Right Docked Panel | Right-docked slideout panel (`right-4 top-16 bottom-32`) with zero left-side collision. |
| **Camera Presets** | Top bar buttons | **Inspection** | Config Drawer (Tab 4) & Quick HUD | Spindle Pole, Equatorial Plate, Kinetochore Close-up, Overview, Cytokinesis. |
| **Object Isolation** | *Missing* | **Inspection** | Config Drawer (Tab 4) & Inspector | Focuses camera directly on inspected entity with smooth tweening. |
| **18 Render Layers** | Floating dropdowns | **Visualization** | Config Drawer (Tab 3) | Grouped into Cellular, Spindle, Chromosomes/Genetics, Reproductive. |
| **Color Theme** | Top bar toggle | **Visualization** | Top HUD & Config Drawer | Dark vs Light theme with automated 3D scene lighting re-rigging. |
| **Focus Mode** | Top bar button | **Visualization** | Top HUD Quick Button | Collapses all secondary HUD chrome to maximize 3D viewport. |

---

## 2. Interaction Conflicts Identified & Resolved

### Conflict 1: Entity Inspector vs "What Changed?" Left Card Collision
* **Issue:** The `ContextAwareInspector` and educational explanation cards both positioned themselves on `left-4 top-20`, causing severe visual overlap and rendering inspection details illegible.
* **Resolution:** Relocated `ContextAwareInspector` to `right-4 top-16 bottom-32` (`w-80 max-w-[90vw]`). The left side is exclusively reserved for the collapsible "What Changed?" (Before $\to$ Now $\to$ Next) delta card.

### Conflict 2: Anatomical Time-Skip Panel Blocking Bottom Scrubber
* **Issue:** In Oogenesis (Dictyate Arrest) and Spermatogenesis, the `AnatomicalTimeSkipController` rendered at `bottom-24`, directly overlapping the timeline scrubber and preventing users from clicking speed or pause buttons.
* **Resolution:** Consolidated anatomical time-skip triggers inside the unified **Simulation Customization Drawer** (Tab 2), while rendering a slim, non-blocking contextual pill banner above the bottom player.

### Conflict 3: Discrete Scrubbing vs Fluid Time Seeking
* **Issue:** The previous scrubber was tied to discrete phase indices (0 to 8), making it impossible to scrub continuous chromosome movements during anaphase poleward transit or telophase furrowing.
* **Resolution:** Implemented continuous micro-tick scrubbing with HTML5 range slider (`min=0`, `max=maxTicks`, `step=1`), bidirectional tick-stepping (`⏮` / `⏭`), and live timecode display (`MM:SS | Tick N`).

### Conflict 4: Invisibility of Biological Cause-and-Effect
* **Issue:** Users could not discern what caused a phase transition or what biochemical events just occurred.
* **Resolution:** Introduced two synchronous feedback loops:
  1. **Canonical Biological Delta Card:** Instant "Before $\to$ Now $\to$ Next" with bolded key changes for all 47 stages.
  2. **Persistent Commentary Ticker & Log:** Live one-line biological event ticker on the player bar, expandable to a chronological 50-event modal log.

---

## 3. Strict 4-Part Interaction Hierarchy

The interface architecture enforces that interactions in one domain **never corrupt or reset** the state of another:

```mermaid
graph TD
    subgraph S1 [Domain 1: Simulation State]
        Proc[Biological Process]
        Phase[Simulation Phase]
        Gen[Genome 46 Chr / 23 Biv]
        BioP[Biochemical Perturbations]
    end

    subgraph S2 [Domain 2: Playback & Transport]
        Clock[TimeManager / Ticks]
        PlayPause[Play / Pause / Speed]
        Scrub[Continuous Scrubber]
        Step[Step Forward / Backward]
    end

    subgraph S3 [Domain 3: Inspection]
        Inspect[Inspected Entity Target]
        CamFocus[Camera Tween Target]
        Iso[Object Isolation Mode]
    end

    subgraph S4 [Domain 4: Visualization]
        Layers[18 Shader Visibility Layers]
        Theme[Dark / Light / Focus Mode]
        Labels[Chromosome / Spindle Labels]
    end

    S1 -->|Drives Snapshot| Snap[Immutable Snapshot]
    S2 -->|Drives Clock| Snap
    Snap -->|Renders 3D Viewport| Canvas[Three.js Hero Canvas]
    S3 -.->|Adjusts View Matrix| Canvas
    S4 -.->|Filters Meshes| Canvas
```

1. **State Modifications:** (e.g., triggering SAC perturbation) do not change the camera position or pause playback unless explicitly requested.
2. **Playback Actions:** (e.g., changing speed from 1× to 2× or scrubbing ticks) do not alter active visualization layers or deselect the inspected entity.
3. **Inspection Actions:** (e.g., clicking Centromere 14) do not freeze the simulation clock or reset phase progress.
4. **Visualization Toggles:** (e.g., turning off astral microtubules) do not mutate kinetochore attachment or chromosome counts.

---

## 4. Visual Hero Viewport Preservation

By docking the primary HUD to a slim top bar (height: 48px), docking the timeline player to the bottom (height: 80px), floating the collapsible Delta card on the left (width: 320px), and docking the Inspector on the right (width: 320px), **over 70% of the viewport remains completely unobstructed for 3D simulation rendering** on desktop screens, with automatic responsive auto-collapse on tablet and mobile viewports.
