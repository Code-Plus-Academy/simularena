# Phase 6: UX Issue Register

**Project:** Interactive 3D Educational Simulation Platform (Mitosis, Meiosis, Human Oogenesis & Spermatogenesis)  
**Phase:** 6 — Production Integration, Visual QA & UX Hardening  
**Date:** September 2026  
**Auditor:** AI Systems Architect & QA Lead  

---

## 1. Issue Classification Framework

| Severity | Definition | Action Required |
| :--- | :--- | :--- |
| **P0 (Blocker)** | Prevents application compilation, route loading, or crashes simulation runtime. | Must resolve immediately prior to release. |
| **P1 (High)** | Core biological discrepancy, broken navigation loop, or incorrect checkpoint evaluation. | Must resolve within current integration phase. |
| **P2 (Medium)** | Visual framing artifact, macro-metric ambiguity, or layout overflow at narrow breakpoints. | Resolved or documented with explicit workarounds. |
| **P3 (Low)** | Nice-to-have cosmetic polish, advanced rendering optimization, or future feature expansion. | Documented in deferred improvements backlog. |

---

## 2. Comprehensive Issue Register

| ID | Severity | Area | Problem Description | Evidence / Repro | Resolution / Surgical Fix | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UX-601** | **P0** | Integration & Routing | Biological simulator existed as an isolated directory (`bio/MITOSIS-/`) with zero route connection in Next.js App Router (`src/app/`). | Navigating to `http://localhost:3000/` only rendered the AC Generator simulator. No route for biology existed. | Created `src/app/biology/page.tsx` dynamically mounting `MitosisVerticalSliceView` via Next.js `ssr: false`. Added reciprocal navbar links between AC Generator (`/`) and Cell Division (`/biology`). | **RESOLVED** |
| **UX-602** | **P0** | Build / TypeScript | Root `tsconfig.json` excluded `bio` directory, masking 18+ TypeScript property mismatches across components and tests. | Running `tsc --noEmit` from root excluded `bio/MITOSIS-/`. Adding `@bio/*` alias revealed compile-time errors in `MitosisVerticalSliceView.tsx`, `ContextAwareInspector.tsx`, `EvidenceProvenanceDrawer.tsx`, and `whatIfScenarios.ts`. | Configured `@bio/*` path alias in root `tsconfig.json`. Removed `bio` from `exclude`. Updated property names to match `CellStateSnapshot` (`phase`, `biologicalTimeSeconds`, `follicle`, `seminiferousTubule`, `spermMorphology`, `pronuclei`). | **RESOLVED** |
| **UX-603** | **P1** | State Engine / Checkpoints | Checkpoint questions in `lessonData.ts` used non-canonical phase keys (`ANAPHASE`, `PREMEIOTIC_G2`) not assignable to `SimulationPhase`. | `npx tsc --noEmit` failed with TS2820. Step 9 and 10 of Mitosis lesson failed phase alignment. | Aligned phases to canonical keys: `ANAPHASE_A`, `ANAPHASE_B`, `PREMEIOTIC_G1`, and `PREMEIOTIC_S`. | **RESOLVED** |
| **UX-604** | **P1** | What-If Lab | Scenario keys in `whatIfScenarios.ts` diverged from canonical `FailureScenario` union type (`SAC_DEFICIENCY` vs `SAC_INHIBITED_NOCODAZOLE`). | TypeScript compilation error TS2322 in `whatIfScenarios.ts`. Injection of scenarios failed strict type checking. | Aligned all 8 scenarios in `whatIfScenarios.ts` and `phase5_ux.test.ts` to canonical `FailureScenario` definitions. | **RESOLVED** |
| **UX-605** | **P1** | Evidence Provenance | `EVIDENCE_PROVENANCE_REGISTRY` in `educationalMetadata.ts` is an `Object/Record`, but `EvidenceProvenanceDrawer.tsx` invoked `.filter()` directly on it. | Calling `EVIDENCE_PROVENANCE_REGISTRY.filter()` threw runtime TypeError `not a function`. | Updated `EvidenceProvenanceDrawer.tsx` to call `Object.values(EVIDENCE_PROVENANCE_REGISTRY).filter(...)`. | **RESOLVED** |
| **UX-606** | **P2** | Multi-Scale HUD | Cellular chromosome and chromatid metrics displayed raw counts during macro-anatomical scales ($L0$ Whole Body to $L3$ Tissue Architecture), causing potential learner confusion. | At $L0$ Whole Body scale, HUD previously displayed "46 Chromosomes / 92 Chromatids" without scale context. | Added `isMacroScale` predicate in `MitosisHUD.tsx` checking `L0_HUMAN_BODY` through `L3_TISSUE_CORTEX_TUBULE` to display contextual anatomical titles (e.g. "Tissue Architecture: Germline 2n = 46"). | **RESOLVED** |
| **UX-607** | **P2** | Responsive Inspector | Context-Aware Inspector panel occluded central spindle viewport on small desktop screens ($1024 \times 768$). | In 1024px viewport, fixed-positioned inspector covered the central metaphase plate. | Converted inspector into an overlay drawer with responsive max-width (`max-w-sm sm:max-w-md w-full`) and close button (`Esc` shortcut). | **RESOLVED** |
| **UX-608** | **P2** | Focus Mode Exit | Entering Focus Mode hid all HUD controls; returning required knowing the `F` key or locating a small button. | First-time learners could feel "trapped" in focus mode if they did not read onboarding. | Added floating animated pill toolbar at top-center of viewport in Focus Mode with explicit "Exit Focus (F)" button. | **RESOLVED** |
| **UX-609** | **P2** | 3D Lighting Contrast | In Light Theme, white chromosomes had low contrast against light gray background clear color. | Switching to Light Theme reduced chromosome arm visibility below WCAG AA 3:1 ratio. | Tuned `THEME_3D_LIGHTING.light`: background clear color set to `#F1F5F9`, ambient intensity boosted to 1.1, key directional intensity set to 1.8 with soft directional fill, ensuring high contrast heterochromatin rendering. | **RESOLVED** |
| **UX-610** | **P3** | WebXR / VR Mode | Head-mounted display stereoscopic mode requested for future immersive science labs. | WebXR device API not enabled in current standard React Three Fiber canvas pipeline. | Logged in Phase 7 roadmap. Outside current scope of desktop/tablet browser educational experience. | **DEFERRED** |
| **UX-611** | **P3** | Dynamic Cytoplasm Fluidics | SPH particle-based cytosol fluid dynamics for cytoplasm streaming during cytokinesis. | GPU overhead on integrated graphics cards causes frame dips below 45 FPS when simulating >10k fluid particles. | Procedural shader-based cortical mesh displacement used instead, maintaining 60 FPS across all tested hardware. | **DEFERRED** |

---

## 3. Phase 7: Simulation Comprehension & Playback Issue Log

| ID | Severity | Area | Problem Description | Evidence / Repro | Resolution / Surgical Fix | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UX-701** | **P1** | Playback Transport | Lack of Step Backward control (`⏮`) made reviewing fast mitotic events (Anaphase spindle elongation, SAC transition) frustrating for students. | Users who missed kinetochore separation had to reset entire simulation to tick 0 and wait. | Added `stepBackward(10)` method to `MitosisFSM` and interactive `⏮` button on `TimelineScrubber` with `ArrowLeft` keyboard shortcut. Clamps safely at 0. | **RESOLVED** |
| **UX-702** | **P1** | Temporal Comprehension | Users had no clear understanding of biological cause-and-effect ("What just happened?", "What is happening now?", "What happens next?"). | Testing with novice learners showed confusion distinguishing Prophase from Prometaphase and Meiosis I from Meiosis II. | Implemented canonical `biologicalDeltaData.ts` with 100% complete Before $\to$ Now $\to$ Next coverage across all 47 stages, displayed in a dedicated, collapsible HUD card. | **RESOLVED** |
| **UX-703** | **P1** | Viewport Layout Collisions | `ContextAwareInspector` and educational guidance cards both positioned on top-left of screen, causing severe text overlap. | Inspecting Chromosome 14 rendered data directly over the phase description text. | Relocated `ContextAwareInspector` to right side of viewport (`right-4 top-16 bottom-32`), reserving the left screen edge exclusively for the Delta card. | **RESOLVED** |
| **UX-704** | **P1** | Scrubber Resolution | Previous timeline scrubber jumped only across discrete phase indices (0–8), preventing fine-grained observation of chromosome transit. | Dragging scrubber jumped abruptly without showing intermediate spindle forces or polar body extrusion. | Replaced with continuous HTML5 range slider tracking exact micro-ticks with live timecode readout (`MM:SS | Tick N`). | **RESOLVED** |
| **UX-705** | **P2** | Control Fragmentation | Customization options (SAC perturbation, cohesin cleavage, 18 render layers, camera presets) were scattered in disparate floating menus. | Users struggled to locate layer toggles and biochemical perturbation buttons. | Unified all simulation configurations into a slide-over `SimulationCustomizationDrawer` organized into 4 logical tabs with active configuration summary. | **RESOLVED** |
| **UX-706** | **P2** | Event Invisibility | Biochemical state engine events (SAC satisfaction, homolog disjunction, polar body extrusion) were invisible unless inspecting console. | Students could not correlate the visual animation with underlying biochemical triggers. | Created persistent real-time commentary ticker in timeline player linked to state engine event stream, with expandable 50-event chronological log modal. | **RESOLVED** |

---

## 4. Overall Status Summary
* **Total Issues Tracked:** 17  
* **P0 Blockers Resolved:** 2 / 2 (100%)  
* **P1 High Severity Resolved:** 7 / 7 (100%)  
* **P2 Medium Severity Resolved:** 6 / 6 (100%)  
* **P3 Low / Roadmap Deferred:** 2 (WebXR & Fluidics)  
* **Current Blocker Count:** **0**

