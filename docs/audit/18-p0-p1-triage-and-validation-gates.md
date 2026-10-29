# SimulArena — P0/P1 Audit Triage & Validation Gate

**Prepared:** 2026-10-29  
**Audit ref:** `audit/simularena-source-review-2026-10-29`  
**Baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Purpose:** Consolidate source-level findings into an implementation sequence suitable for focused GitHub issues and release validation.

> This is an audit/triage artifact, not an implementation. Findings below are source-confirmed unless marked otherwise; none has been reproduced in a local browser or verified by executing tests/build in this audit pass.

## Decision

Do not broaden the public catalog or make research-grade/4K/readiness claims until the P0 correctness and CI gates pass. Preserve separate Biology and Generator domain engines, but first establish a consistent runtime contract and evidence-backed readiness model.

## P0 — Resolve before a public flagship pilot

### SIM-001 — Biology Play has no wall-clock-to-tick bridge
- **Source:** `bio/MITOSIS-/core/TimeManager.ts`, `bio/MITOSIS-/core/MitosisFSM.ts`, `bio/MITOSIS-/components/MitosisHUD.tsx`
- **Source evidence:** FSM engine updates are subscribed to TimeManager ticks; `updateWallClock()` advances ticks, but the source audit found no callsite. HUD PLAYING is derived from pause state, not observed tick advancement.
- **Expected:** Play advances authoritative tick and biological state; pause freezes both; speed changes affect simulation time predictably.
- **Issue acceptance:** deterministic test asserts tick/state advance under Play and freeze under Pause; UI playback status is derived from the same runtime state. Browser smoke test covers Play/Pause/Step/Reset.

### SCI-001 — Meiosis II canonical objects contradict phase metrics
- **Source:** `bio/MITOSIS-/core/BiologicalStateEngine.ts`
- **Source evidence:** transition sets 23 chromosomes/23 chromatids/1C, then phase initialization rebuilds 46 duplicated chromosome objects for ANAPHASE_II.
- **Expected:** canonical chromosome objects, chromatid identity, pole assignment, metrics and rendered meshes agree at each transition.
- **Issue acceptance:** invariant fixture validates object counts and shape at Anaphase II entry/completion; snapshot-to-render assertion confirms displayed chromatid separation; science reviewer approves model semantics and terminology.

### QA-001 — CI does not enforce declared test/build gates
- **Source:** `.github/workflows/webpack.yml`, `package.json`
- **Source evidence:** workflow runs `npm install` and `npx webpack`; declared `npm test` and `npm run build` are not run in the reviewed workflow.
- **Expected:** CI fails on type errors, invariant/test regressions, and production build errors.
- **Issue acceptance:** workflow runs deterministic tests, typecheck/lint if configured, and production build; results are attached to PRs; no “green” release claim without these gates.

## P1 — Resolve before expanding pilot scope

| ID | Area | Source(s) | Expected behavior / acceptance |
|---|---|---|---|
| SIM-002 | Arbitrary seek | `BiologicalStateEngine.ts`, `MitosisFSM.ts`, `TimeManager.ts` | Restore nearest valid keyframe then deterministically replay to target tick; compare full canonical state/hash at non-keyframe targets and beyond retained keyframes. |
| SIM-004 | Reset/process lifecycle | `MitosisFSM.ts`, `BiologicalStateEngine.ts` | Reset/process change resets all clock fields, accumulators and trajectory-specific keyframes; old snapshots cannot be restored into a new run. |
| STATE-003 | Snapshot immutability/aliasing | `BiologicalStateEngine.ts` | Keyframes are deep/structurally immutable; bivalent homolog references reconnect to canonical chromosome objects after restore; continuation matches replay. |
| PHY-001 | Generator units/power | `SimulationEngine.ts`, `types.ts` | Explicit SI dimensions and consistent area/perimeter; compare instantaneous vs average power definitions; energy/power balance tests and UI labels approved. |
| SIM-GEN-001 | Manual phase lock | `SimulationEngine.ts`, `SimulationContext.tsx` | Manual phase inspection is an explicit paused/inspection mode; Play clears or exits the override atomically; status, angle, clock and telemetry agree. |
| RENDER-001 | Simulation-clock visuals | `SpermatozoonMesh.tsx`, `OocyteSpecializationMesh.tsx`, `ReproductiveAnatomyMesh.tsx`, `ArmatureCoil.tsx`, `currentFlowShader.ts` | Biological/electrical motion derives from canonical simulation time or explicitly declared presentation time; pause/seek/reset semantics are tested. |
| NAV-001 | Simulation deep link | `SimulationStories.tsx`, `simulationData.ts`, `src/app/biology/page.tsx` | Stable simulation/process ID routes to matching state; refresh/back/forward restore selection; unavailable previews are labeled accurately. |
| RENDER-002 | Quality controls/4K | `GeneratorScene.tsx`, `MitosisVerticalSliceView.tsx`, `ControlPanel.tsx` | Selectable adaptive quality tiers control DPR/shadows/LOD; named hardware/browser measurements establish frame-time and memory budgets at 1080p/1440p/4K. |

## Execution sequence and dependencies

1. **Baseline:** record environment; run existing tests, typecheck and production build; capture failures without changing code.
2. **Biology correctness:** implement a single fixed-step runtime owner; fix Play/Pause; repair Meiosis II canonical state; correct seek/reset/keyframe lifecycle; add deterministic invariants.
3. **Generator correctness:** reconcile SI units and power definitions; make manual inspection mode explicit; stop paused waveform sampling from overwriting history.
4. **Presentation consistency:** bind simulation-dependent mesh/shader motion to simulation time; derive HUD status from canonical runtime state.
5. **Platform/UI:** add process-aware route contract; validate spotlight/filter navigation, keyboard semantics and responsive layouts.
6. **Rendering validation:** adaptive presets; test reduced-motion, WebGL fallback, mobile/touch and 4K on representative devices.
7. **Pilot readiness:** science review, teacher task-flow pilot, readiness metadata, accurate catalog copy, and issue/PR gates before adding more catalog breadth.

## Cross-cutting validation matrix

- **Determinism:** replay from initial state to tick N equals keyframe restore + replay to N.
- **Clock coherence:** runtime tick, biological time, playback label and visual transforms agree.
- **Scientific invariants:** chromosome/chromatid counts, ploidy/C-value scope, pole assignment and transition-specific state are validated by fixtures and expert review.
- **Visual truth:** critical state screenshots are compared with canonical state; visual-only animation cannot imply a domain transition.
- **UX:** keyboard-only launch/control, screen-reader status, touch operation, reduced motion, short landscape and mobile portrait are checked.
- **Performance:** record device/browser/GPU, preset, frame-time distribution, memory, interaction latency and output resolution; a 4K screenshot alone is not a performance pass.
- **CI:** tests/build are run on every relevant PR and results tied to the commit SHA.

## Business/readiness implication

The recommended near-term business path remains a **two-flagship, evidence-backed pilot** (one Generator physics lab and one Biology lab), not broad catalog expansion. Pilot outcomes should measure successful lab launch, task completion, learner explanation/pre-post performance, teacher reuse, reliability, science-review defects and device performance. Static catalog vanity metrics should be removed, clearly labeled sample data, or backed by privacy-conscious analytics. Institution licensing and teacher workflow features remain hypotheses until pilot adoption and willingness-to-pay are validated.

## Status

- This file consolidates the existing audit findings; it does not implement fixes or create GitHub issues.
- No runtime reproduction, browser test, scientific expert review, build or GPU benchmark is claimed.
- Convert each P0/P1 row into a focused issue with the cited source, reproduction, owner, test and acceptance criteria before implementation.
