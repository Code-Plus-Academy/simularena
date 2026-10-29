# SimulArena — Progress & Scientific/Simulation Verification

**Audit date:** 2026-10-29  
**Reviewed ref:** \`main\` at \`46aab71f131db75eb59c879943546134ae00856a\`  
**Verification level:** Source and committed artifact review; no local test execution or live browser validation.

## Implementation inventory

### Physics
- AC Generator scene with rotor assembly, magnets, collector assembly, magnetic field visualization, circuit, vector overlays, torque and energy-flow visualizers.
- Physics engine computes generator state from configured rotor speed, pole count, magnetic flux, coil geometry, collector type and load.
- UI exposes component inspection, settings, telemetry and waveform history.

### Biology
- One Biology route and a large R3F scene with cell/nucleus, spindle, chromosome, contractile-ring, reproductive anatomy, oocyte and sperm meshes.
- FSM and TimeManager intended to drive a headless biological state engine.
- UI components provide process selection, phase timeline, guided lessons, semantic zoom, layer toggles, inspector, comparison and what-if experiences.
- Canonical specification and release/QA artifacts claim comprehensive scientific and visual verification.

## Evidence ledger

| ID | Severity | Finding | Evidence | Confidence |
|---|---|---|---|---|
| SIM-001 | P0 | Biology automatic playback has no wall-clock bridge. \`updateWallClock\` exists but has no callsite; \`start\` only resumes TimeManager. | [TimeManager](../../bio/MITOSIS-/core/TimeManager.ts), [FSM](../../bio/MITOSIS-/core/MitosisFSM.ts), [view](../../bio/MITOSIS-/components/MitosisVerticalSliceView.tsx) | High, source-level |
| SIM-002 | P1 | Arbitrary tick seek restores a preceding keyframe without replaying intervening ticks, while FSM sets clock to requested tick. | [Engine](../../bio/MITOSIS-/core/BiologicalStateEngine.ts), [FSM](../../bio/MITOSIS-/core/MitosisFSM.ts) | High, source-level |
| SCI-001 | P0 | Meiosis II metric/object state mismatch: phase metrics describe separated single chromatids, but initialization recreates duplicated chromosome objects; mesh renders those objects. | [Engine](../../bio/MITOSIS-/core/BiologicalStateEngine.ts), [mesh](../../bio/MITOSIS-/components/ChromosomeGenomeMesh.tsx), [tests](../../bio/MITOSIS-/tests/meiosis_invariant.test.ts) | High, source-level |
| SCI-002 | P1 | Chromosome/chromatid/DNA metrics need explicit count scope and semantic definition, particularly after chromatid separation. | [Engine](../../bio/MITOSIS-/core/types.ts), [invariant tests](../../bio/MITOSIS-/tests/invariant.test.ts) | High, model-contract issue |
| NAV-001 | P1 | Landing selection does not propagate Biology process to route; Biology initializes mitosis. | [Stories](../../src/components/landing/SimulationStories.tsx), [catalog data](../../src/components/landing/simulationData.ts), [route](../../src/app/biology/page.tsx) | High, source-level |
| SIM-003 | P1 | Sperm flagellar and oocyte calcium/polar-body visual effects use wall-clock frame time and can animate while simulation is paused. | [Sperm mesh](../../bio/MITOSIS-/components/SpermatozoonMesh.tsx), [oocyte mesh](../../bio/MITOSIS-/components/OocyteSpecializationMesh.tsx) | High, source-level |
| ARCH-001 | P1 | Biological core imports presentationState commentary helper, violating headless core boundary. | [Engine](../../bio/MITOSIS-/core/BiologicalStateEngine.ts), [ADR](../../bio/MITOSIS-/ARCHITECTURE_AND_TECHNOLOGY_SELECTION.md) | High, source-level |
| RENDER-001 | P1 | Biology Canvas lacks explicit DPR/quality tiers and Canvas shadows; Generator has them. No verified 4K performance acceptance. | [Biology Canvas](../../bio/MITOSIS-/components/MitosisVerticalSliceView.tsx), [Generator scene](../../src/components/3d/GeneratorScene.tsx) | High for config gap; performance unmeasured |
| QA-001 | P0/P1 | Current CI does not execute \`npm test\` or \`npm run build\`; green workflow does not certify either. | [workflow](../../.github/workflows/webpack.yml), [package](../../package.json) | High, source-level |
| QA-002 | P1 | Committed QA assertions include unconditional PASS paths and button-title checks rather than actual tick/state assertions. | [Interactive QA](../../scripts/phase10_interactive_qa.mjs), [results](../../bio/MITOSIS-/screenshots/phase10/qa_results.json) | High, artifact-level |
| UX-001 | P2 | Catalog launch overlay is transparent until hover; no visible focus treatment in the Link class. Touch/keyboard discoverability is weak. | [Catalog](../../src/components/landing/SimulationCatalog.tsx) | High, source-level; usability needs browser test |
| UX-002 | P2 | Biology HUD, nav, timeline and process-specific overlays compete for vertical viewport; responsive overlap is a test risk, not yet a reproduced defect. | [View](../../bio/MITOSIS-/components/MitosisVerticalSliceView.tsx), [HUD](../../bio/MITOSIS-/components/MitosisHUD.tsx), [timeline](../../bio/MITOSIS-/components/TimelineScrubber.tsx) | Medium, source-level risk |
| PLATFORM-001 | P2 | Catalog contains 17 entries with static stats/status metadata; several entries are preview-only and multiple Biology processes share one route. | [Catalog data](../../src/components/landing/simulationData.ts) | High, source-level |

## Scientific checks performed

### Mitosis chromosome counts
Standard chromosome counting is based on centromeres. A human mitotic metaphase cell has 46 chromosomes with 92 sister chromatids; after sister separation, anaphase has 92 individual chromosomes in the whole cell, with 46 moving toward each pole. Each daughter nucleus returns to 46 chromosomes. Reference: [University of Arkansas at Little Rock / LibreTexts](https://bio.libretexts.org/Courses/University_of_Arkansas_Little_Rock/Genetics_BIOL3300_%28Leacock%29/Genetics_Textbook/01%253A_Chemistry_to_Chromosomes/1.04%253A_Mitosis).

The repository's \`chromatidCount = 0\` assignment during mitosis anaphase should not be called a confirmed biology error without defining whether the field means *attached sister chromatids* or *single DNA-bearing chromatids*. The model should expose unambiguous metrics: chromosome count (centromere units), replicated/sister chromatid pairs, DNA molecule count and C-value, plus scope (whole cell or per pole/daughter).

### Meiosis II
Meiosis II separates sister chromatids without an intervening S phase; the resulting products are haploid with 23 single-chromatid chromosomes in humans. Reference: [Khan Academy meiosis](https://www.khanacademy.org/science/biology/ap-biology/ap-cellular-molecular-biology/a/phases-of-meiosis), [Nature Scitable](https://www.nature.com/scitable/topicpage/replication-and-distribution-of-dna-during-meiosis-6524853/).

The implementation must model physical separation in the canonical state, not merely update metric fields. The current code/test gap is recorded as SCI-001.

### Human oocyte spindle
Human oocyte meiosis lacks canonical centrosomes; spindle assembly is specialized and differs from somatic mitosis. Reference: [review in PMC](https://pmc.ncbi.nlm.nih.gov/articles/7925012/). The canonical spec recognizes acentrosomal oocyte mechanics. A complete per-transition verification of the oogenesis mesh and engine was not performed in this pass.

### Verification limitations
This audit did **not** independently validate every molecular mechanism, parameter, or phase in the large canonical specification. Claims such as detailed recombination pathways, checkpoint kinetics, human gametogenesis timing, species provenance and research-grade fidelity require domain-expert review and traceability to primary literature. The committed release-freeze and QA docs are claims/evidence artifacts, not substitutes for rerunnable tests.

## Required verification suite

- Play for 5 seconds: biological tick and phase state advance monotonically; pause freezes both state and all state-dependent animation.
- Step once: exactly one fixed step; no frame-rate dependency.
- Seek to keyframe and non-keyframe ticks; replay forward/backward; compare complete canonical state hashes.
- Meiosis I: homologues separate; sisters remain joined; ploidy and C-value per cell are correct.
- Meiosis II: sister chromatids split; single-chromatid chromosomes physically move to opposite poles; final products have 23 single chromosomes and 1C DNA.
- Mitosis anaphase: 92 chromosome units across the whole cell; 46 per pole; 4C DNA for the whole cell until partition.
- Oogenesis: meiotic arrest/resumption, acentrosomal spindle and asymmetric polar-body outcomes are explicit.
- Renderer: state-to-mesh correspondence assertions at each canonical transition.
- Browser: all launch routes, keyboard/touch, responsive layouts, WebGL failure fallback and reduced motion.
- Performance: 4K capture and sustained frame-time/memory on defined device profiles.

## Status

No tests were executed by this audit. No live render was inspected. Source-level defects and test gaps are listed with confidence rather than represented as runtime reproduction.
