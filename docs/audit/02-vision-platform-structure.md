# SimulArena — Vision & Platform Structure

**Audit date:** 2026-10-29  
**Reviewed ref:** \`main\` at \`46aab71f131db75eb59c879943546134ae00856a\`

## Product vision

SimulArena should become a trusted, simulation-first STEM learning platform where learners can inspect, manipulate, replay and explain scientific systems—not simply watch animations. Its differentiator is the combination of accurate domain state, high-quality 3D visualization, learner-controlled experiments, and evidence-backed explanations.

The strategic constraint is important: **scientific correctness and an excellent simulation experience must precede catalog breadth.** A large catalog of non-launchable previews or unverified simulations weakens trust.

## Current product footprint

The repository currently contains:
- an interactive AC Generator physics lab with computed state, controls and telemetry;
- a Biology lab shell and state engine covering mitosis, meiosis, oogenesis and spermatogenesis;
- a 17-entry landing catalog, with a mixture of live routes, under-development entries and preview/coming-soon entries;
- exploration, guided lesson, compare and what-if UI modes in the Biology module;
- canonical biology, architecture, UX and QA documents.

Catalog metadata and visual cards currently overstate the completeness of some entries relative to the route/runtime implementation. Readiness should be derived from tested capabilities and review status, not hand-maintained marketing flags alone.

## Primary audiences

1. **Learners:** secondary school, entrance-exam and early university STEM students who need visual intuition and active practice.
2. **Teachers and faculty:** instructors seeking a dependable classroom demonstration, guided activity and measurable learner outcome.
3. **Institutions:** schools, colleges, coaching centers and labs evaluating a safe, accessible browser-based teaching tool.
4. **Content/science reviewers:** domain experts who can validate the model, lesson and evidence before publication.

## Proposed information architecture

- **Discover:** disciplines, verified lab spotlights, search, curriculum/exam mapping.
- **Simulation page:** one stable URL per lab/process; hero viewport, controls, phase/time, evidence and help.
- **Explore:** free camera, semantic zoom, inspect/select, layer toggles.
- **Guided Learn:** curated lesson steps with objectives, checkpoints, narration/labels and a completion summary.
- **Experiment / What-if:** parameter changes and failure scenarios, with baseline comparison and reset.
- **Compare:** synchronized runs or states with explicit differences.
- **Evidence:** assumptions, equations, source references, model limitations and scientific reviewer/version.
- **Teacher mode (future):** classroom launch, assignment links, lesson plans and exportable learner artifacts.
- **Platform account/data features (later):** saved labs, progress, classroom roster and authoring only after privacy and security design.

## Simulation-first experience principles

1. The rendered scientific object is the visual hero; controls should not obscure the mechanism.
2. A learner should always know: what system/process is selected, what state/phase is active, whether time is advancing, and what action is available next.
3. Play, pause, step, reset and seek must act on one authoritative runtime state.
4. Progressive disclosure: expose essential controls first; advanced parameters, molecular layers and diagnostics on demand.
5. Deep links must restore the chosen lab, process, phase and optional experiment preset.
6. Scientific uncertainty and abstraction must be visible; distinguish measured human evidence, cross-species extrapolation and pedagogical simplification.
7. Accessible interaction: visible keyboard focus, named controls, touch-sized targets, reduced-motion option, screen-reader status and non-color-only state cues.
8. UI should be responsive without hiding critical controls or shrinking the 3D subject to an unusable viewport.

## Rendering-quality target

“Premium 4K” must become a measurable acceptance target, not a marketing adjective.

For each flagship lab:
- verified 3840×2160 screenshot/capture at a named browser, GPU and quality preset;
- adaptive DPR/render-quality tiers with explicit memory and frame-time budgets;
- high-quality lighting, material response, depth/scale cues, anti-aliasing and stable labels;
- visual review at desktop 4K, 1920×1080, tablet and mobile;
- sustained frame-time and memory tests for representative low/mid/high-end devices;
- scene correctness checks at every critical scientific transition;
- no overlay collision or clipped essential controls at supported viewport sizes;
- graceful fallback for unsupported WebGL/GPU capabilities.

A 4K screenshot alone does not prove 4K performance. Measure both visual fidelity and interactive frame-time.

## Platform capability registry

Each simulation should have a single reviewed metadata contract:
- \`id\`, slug, title, discipline, curriculum mapping;
- route and process/config deep-link schema;
- readiness state (prototype, internal QA, science-reviewed, pilot, public);
- supported modes (explore, guided, compare, what-if);
- required runtime/renderer versions;
- scientific source list, reviewer, known limitations and review date;
- automated acceptance suite and last passing commit;
- thumbnail/preview source and accessible description.

The landing page should consume this registry and expose only truthful capabilities. Like/save, views and learner counts should not be presented as real platform metrics until backed by persistence and analytics.

## Vision decisions recommended

- Launch a narrow, trustworthy set of flagship labs rather than label the full catalog live.
- Keep Physics and Biology domain engines independent while sharing runtime, shell, telemetry, accessibility and readiness contracts.
- Make science review and visual QA release gates.
- Add teacher/classroom and institutional capabilities after core lab reliability and privacy requirements are met.

## Success metrics

- time from landing to first meaningful interaction;
- successful lab launch and completion rate;
- play/pause/seek correctness and replay determinism;
- learner task success in guided activities;
- science review findings per release and time to resolution;
- 4K/desktop/mobile frame-time and crash rates;
- teacher pilot retention and classroom reuse;
- catalog entries with validated launch routes and evidence;
- acquisition cost and activation/retention only once analytics consent and definitions are established.
