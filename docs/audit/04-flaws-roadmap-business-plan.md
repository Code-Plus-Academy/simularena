# SimulArena — Consolidated Flaws, Implementation Roadmap & Business Plan

**Audit date:** 2026-10-29  
**Baseline:** \`main\` at \`46aab71f131db75eb59c879943546134ae00856a\`

## Release recommendation

Do not describe all catalog items as production-ready or call the Biology experience research-grade until playback, state synchronization, scientific invariants, process deep links, and executable QA gates pass. The current recommendation is **targeted remediation and evidence-based pilot**, not a broad public launch.

## Prioritized flaw register

### P0 — Release blockers

| ID | Defect | Required outcome |
|---|---|---|
| SIM-001 | Biology Play has no frame-to-TimeManager tick bridge | Play/pause/speed controls advance and freeze canonical state deterministically |
| SCI-001 | Meiosis II object state contradicts metrics | Chromatid separation is represented in canonical objects and 3D state |
| QA-001 | CI does not run tests/build | CI fails on type errors, invariant regressions, or production build errors |

### P1 — High priority

| ID | Defect | Required outcome |
|---|---|---|
| SIM-002 | Non-keyframe seek can desynchronize clock and state | Arbitrary seek restores/replays exactly to target tick |
| NAV-001 | Catalog process selection does not deep-link | Stable simulation/process URL launches the selected experience |
| SIM-003 | Some mesh animations use wall time while paused | Visual state derives from simulation clock or explicit independent educational clock |
| ARCH-001 | Core imports presentation commentary state | Headless domain engine emits only domain events |
| RENDER-001 | Biology lacks quality/DPR configuration and 4K acceptance | Adaptive rendering tiers and verified target-device budgets |
| QA-002 | QA assertions do not verify state advancement | Browser tests assert real state, timeline and visual behavior |
| SCI-002 | Metrics have ambiguous scope/semantics | Canonical count schema defines chromosome, chromatid/DNA molecule, C-value, ploidy and scope |

### P2 — Product-quality gaps

- Catalog CTA is hover-only/transparent until hover, weakening keyboard and touch discoverability.
- HUD/timeline/process overlays risk consuming too much viewport at mobile/tablet sizes; runtime responsive tests needed.
- Catalog status and learner/view/like figures are static; they should be clearly marked sample/demo or removed until backed by actual product telemetry.
- Many catalog cards use static schematic artwork instead of an interactive or verified preview; preview assets should be clearly labeled.
- No dedicated business/customer-acquisition plan or platform readiness registry was found in the reviewed docs.
- Architecture and release documents use “frozen”/“release ready” language inconsistent with the current CI and source-level findings.

## Implementation roadmap

### Phase 0 — Reproducible baseline (first)
- Pin the audit baseline and capture local Node/package-manager/browser/GPU environment.
- Run typecheck, \`npm test\`, \`npm run build\`; record actual output and failures.
- Reproduce Biology Play, Pause, Step, Seek, Reset and process-switch behavior.
- Capture desktop 1920×1080, 3840×2160, tablet and mobile screenshots/video.
- Convert each finding into a GitHub issue with source path, expected/actual behavior, severity and acceptance criteria.

### Phase 1 — Runtime and state correctness
- Add a fixed-step Biology runtime adapter that owns the frame accumulator.
- Ensure pause/speed/step/reset are one authoritative state transition.
- Implement seek as restore keyframe + deterministic replay to target tick (or equivalent exact snapshot strategy).
- Ensure frame-dependent visual effects derive from canonical simulation time when they represent biology.
- Add state hash and whole-cell/per-pole invariants at every transition.
- Fix Meiosis II chromosome object splitting and spindle migration.

### Phase 2 — Scientific verification
- Define canonical metric schema and counting scope.
- Build transition fixtures for mitosis, meiosis I/II, oogenesis and spermatogenesis.
- Link each mechanism to primary source/review, species, evidence class, abstraction and reviewer.
- Require science review before changing a lab to “verified/public”.
- Remove “research grade” claims where model evidence and limitations are not documented.

### Phase 3 — Rendering and UI/UX quality (user priority)
- Establish adaptive quality presets: performance, balanced, high, ultra/4K.
- Tune DPR, antialiasing, shadows, lighting, materials, LOD and mesh instancing.
- Use one simulation viewport with responsive, non-overlapping control layers.
- Keep the phase, clock and playback status visible but compact.
- Improve keyboard focus, touch targets, reduced motion, screen-reader status and fallback behavior.
- Run visual review at critical states and 4K; measure sustained frame time and memory, not just screenshot resolution.

### Phase 4 — Product shell and launch readiness
- Introduce a simulation registry with stable process deep links and readiness metadata.
- Separate public, pilot, preview and internal QA status.
- Replace static vanity metrics with real consent-aware analytics or clearly labeled demo values.
- Ensure search/category filters, card CTA and process route agree.
- Add teacher-facing lesson and activity artifacts for verified labs.

### Phase 5 — Pilot and growth
- Pilot with a small cohort of STEM teachers/coaching instructors and learners.
- Gather task-based feedback: launch a lab, explain a mechanism, perform a what-if, export an observation.
- Fix reliability and learning friction before adding catalog entries.
- Expand content only when each lab has scientific review, functional acceptance, accessibility and performance evidence.

## Business and growth plan

### Positioning
A browser-based virtual STEM lab that combines scientifically grounded 3D simulations, learner-controlled experiments and curriculum-aligned explanations. Compete on trustworthy interactive learning, not on number of catalog cards.

### Initial wedge
Launch one physics flagship (AC Generator) and one biology flagship only after each passes runtime, scientific and rendering gates. Build a complete teaching activity around each: objective, pre-lab prompt, interactive task, checkpoint questions, observation/export and post-lab assessment.

### Customer acquisition
1. **Faculty-led pilots:** offer a short, structured classroom demo/activity to teachers and coaching faculty; measure actual classroom reuse.
2. **Content-led discovery:** short videos showing a scientific mechanism, then direct link to the corresponding interactive lab; use curriculum/exam search intent.
3. **Teacher champions:** co-create lesson plans and collect permissioned case studies.
4. **Student advocacy:** shareable lab observations/results, student clubs and campus ambassadors.
5. **Institutional adoption:** after pilot evidence, provide a stable deployment, teacher onboarding and procurement/security documentation.
6. **Partnerships:** STEM educators, science communicators and institutions; keep scientific review independent of marketing.

### Business-model hypotheses to validate
- Free learner access to selected flagship labs to support discovery and adoption.
- Paid teacher/classroom features: lesson assignment, classroom launch, progress summaries and curated activities.
- Institution license for school/college/coaching deployment, support and administration.
- Avoid committing to a price before pilot willingness-to-pay, support burden and usage frequency are measured.

### Metrics
- Activation: learner reaches meaningful interaction within first session.
- Learning: pre/post task accuracy and ability to explain a mechanism.
- Reliability: lab launch success, state/replay correctness, crash rate.
- Quality: science-review defects, visual/performance gate pass rate.
- Retention: teacher/classroom reuse and returning learners.
- Growth: qualified pilot requests, pilot-to-adoption conversion, acquisition channel cost.
- Trust: every public lab's visible readiness, source references and known limitations.

### Business risks
- **Trust risk:** overclaiming scientific fidelity or readiness.
- **Performance risk:** 4K/complex scenes excluding typical student devices.
- **Adoption risk:** flashy visualization without a teacher-ready learning workflow.
- **Content cost:** research-grade simulation breadth is expensive to maintain; prioritize depth.
- **Privacy risk:** classroom accounts, analytics and learner data require deliberate consent, minimization and security design.

## Definition of done for a public flagship lab

- [ ] Stable route and simulation ID.
- [ ] Play, pause, step, reset and arbitrary seek verified.
- [ ] Canonical scientific invariants pass.
- [ ] State-to-render consistency verified at key transitions.
- [ ] Domain expert review and cited evidence completed.
- [ ] Accessibility and responsive interaction checks pass.
- [ ] 4K and representative-device performance budgets pass.
- [ ] CI reruns tests, typecheck, production build and targeted browser tests.
- [ ] Public readiness, limitations and learning objectives are accurate.
- [ ] Pilot feedback has been reviewed and blocking issues resolved.

## Repository status

This document records audit recommendations; it does not itself implement or resolve the listed defects. Work should be tracked as focused issues and reviewed PRs, beginning with P0 runtime/scientific/CI blockers.
