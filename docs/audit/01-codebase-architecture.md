# SimulArena — Codebase Structure & Architecture Audit

**Audit date:** 2026-10-29  
**Reviewed ref:** \`main\` at \`46aab71f131db75eb59c879943546134ae00856a\`  
**Method:** Read-only GitHub source and committed-document inspection. No local build, browser session, or test execution was performed.

## Executive assessment

SimulArena is a Next.js STEM simulation platform with two materially different simulation architectures: a physics engine for the AC Generator and a biological state engine for cell division and gametogenesis. The separation is sensible at the domain level, but the platform lacks a common execution, quality, and scientific-verification contract. The Biology playback clock is not connected to a frame loop, while the Generator has a direct R3F frame-to-engine connection. This is a release-blocking architecture mismatch, not a cosmetic issue.

The codebase has substantial simulation/UI code and ambitious committed specifications. The current audit cannot treat the release-freeze document as proof of runtime readiness because the CI workflow does not run the declared test or production-build commands.

## Repository map

| Area | Main paths | Responsibility |
|---|---|---|
| Platform shell | \`src/app/page.tsx\`, \`src/components/landing/*\` | Landing page, category/search filters, catalog cards and navigation |
| Physics lab | \`src/app/generator/*\`, \`src/components/3d/*\`, \`src/simulation/*\`, \`src/context/SimulationContext.tsx\` | AC Generator physics, rotor animation, telemetry and interactive scene |
| Biology lab | \`src/app/biology/page.tsx\`, \`bio/MITOSIS-/components/*\` | Biology lab UI, R3F scene, HUD, timeline, guided lessons, inspectors |
| Biology core | \`bio/MITOSIS-/core/*\` | FSM, TimeManager, biological state and process transitions |
| Scientific/product specifications | \`bio/MITOSIS-/*.md\` | Canonical biology, architecture, UX, QA and release claims |
| Tests and QA | \`bio/MITOSIS-/tests/*\`, \`scripts/*\`, screenshots | State/invariant tests and committed QA artifacts |
| CI | \`.github/workflows/webpack.yml\` | Current automated workflow |

## Current execution paths

### AC Generator

\`/generator\` → \`GeneratorScene\` → R3F Canvas → \`GeneratorModel\` → \`RotorAssembly\` → \`useFrame(delta)\` → \`SimulationEngine.step(delta)\` → derived physics state → rotor/telemetry/visualizers.

The frame connection is explicit in \`src/components/3d/RotorAssembly.tsx\`. The engine calculates electrical/mechanical values and keeps a rolling waveform buffer. UI notifications are throttled to roughly 30 FPS, while the scene can animate every render frame.

### Biology

\`/biology\` → \`MitosisVerticalSliceView\` → \`MitosisFSM\` + \`TimeManager\` + \`BiologicalStateEngine\` → subscribed snapshots → React HUD and 3D mesh components.

The FSM subscribes to TimeManager ticks and calls engine update. However, the component does not import or call R3F \`useFrame\`, and the repository search found \`TimeManager.updateWallClock()\` only at its declaration. Thus the automatic wall-clock-to-tick bridge is absent. The UI calls \`fsm.start()\`, which only resumes TimeManager. Manual stepping invokes ticks directly.

## Architecture findings

### A-01 — No shared simulation runtime contract (P1)

Physics and Biology independently decide how frame time reaches their engines. Generator uses R3F \`useFrame\`; Biology exposes a wall-clock accumulator but has no frame-loop adapter. Create a shared runtime contract that specifies:
- fixed-step advancement and accumulator ownership;
- pause/resume/speed/reset semantics;
- deterministic seek/replay;
- lifecycle cleanup;
- renderer-independent state subscription;
- simulation diagnostics and frame-budget reporting.

Keep domain engines separate; standardize their runtime and observability rather than forcing physics and biology into one engine.

### A-02 — Core imports presentation state (P1)

\`BiologicalStateEngine.ts\` imports \`getActiveMicroEvent()\` from \`presentationState.ts\` and appends presentation commentary to engine events. This contradicts the architecture document's headless-core requirement. The engine should emit domain events only; a presentation adapter should derive commentary, highlights, and learner-facing delta cards.

### A-03 — React state is on the simulation snapshot path (P2)

The biology engine subscription calls \`setSnapshot\` for state changes. The parent component owns a large set of UI, selection, lesson, camera, and layer states and renders the Canvas scene. At 60 simulation ticks/sec, this can trigger frequent React work beyond the 3D frame loop. Profile it before optimizing; then isolate snapshot consumers, memoize static mesh subtrees, and separate UI state from high-frequency simulation state.

### A-04 — Catalog metadata is not a launch contract (P1)

The landing catalog uses a \`route\` string and status flags, but process-specific Biology entries all route to \`/biology\`. The Biology route initializes MITOSIS. Catalog selection is therefore not a complete deep-link contract. Use a registry that maps a simulation ID to route, process, supported modes, readiness, version, evidence and required assets.

### A-05 — CI does not enforce the repository's stated acceptance gates (P0/P1)

\`package.json\` defines \`npm test\` and \`npm run build\`, but the current workflow runs \`npm install\` and \`npx webpack\`. It does not run the biological tests or Next.js production build. A green workflow therefore does not certify the app or its scientific invariant suite.

## Rendering pipeline comparison

| Capability | Generator | Biology |
|---|---|---|
| R3F Canvas | Yes | Yes |
| Engine step from frame loop | Explicit in RotorAssembly | No wall-clock tick bridge found |
| DPR quality control | Explicit performance/balanced/high/ultra mapping | No explicit DPR control |
| Canvas shadows | Enabled | Not enabled in Canvas props |
| Lighting | Ambient + directional + rim; grid/contact shadows | Ambient + three directional lights + fog |
| Acceptance evidence | Committed regression screenshot; runtime still needs reproduction | Screenshots/QA docs; runtime still needs reproduction |

This is a source-level comparison only. No current visual, FPS, GPU memory, or 4K browser measurement is claimed.

## Recommended target architecture

\`\`\`mermaid
flowchart TD
  Registry[Simulation Registry / Deep Link] --> LabShell[Shared Lab Shell]
  LabShell --> Runtime[Fixed-step Simulation Runtime]
  Runtime --> Physics[Physics Domain Engine]
  Runtime --> Biology[Biology Domain Engine]
  Physics --> State[Immutable / versioned snapshots + domain events]
  Biology --> State
  State --> Adapter[Presentation Adapter]
  Adapter --> Scene[3D Renderer / LOD / Materials]
  Adapter --> HUD[HUD / Timeline / Guided Learning]
  Runtime --> Telemetry[Diagnostics / Performance / QA]
  Registry --> Evidence[Readiness + Scientific Review Metadata]
\`\`\`

## Architecture acceptance criteria

- Domain engine imports no React, Three.js, Canvas, DOM, or presentation module.
- One runtime contract drives frame stepping, pause, speed, seek, reset and deterministic replay.
- Each lab is addressable by a stable simulation ID and can restore process/config state from its URL.
- UI snapshots are versioned and bounded; rendering consumes state without creating domain transitions.
- CI runs typecheck, unit/invariant tests, production build, and targeted browser smoke tests.
- Performance and scientific checks are executable and tied to commit SHA.

## Source references

- [Biology component](../../bio/MITOSIS-/components/MitosisVerticalSliceView.tsx)
- [Biology FSM](../../bio/MITOSIS-/core/MitosisFSM.ts)
- [Biology TimeManager](../../bio/MITOSIS-/core/TimeManager.ts)
- [Generator renderer](../../src/components/3d/GeneratorScene.tsx)
- [Generator engine](../../src/simulation/SimulationEngine.ts)
- [Architecture decision](../../bio/MITOSIS-/ARCHITECTURE_AND_TECHNOLOGY_SELECTION.md)
- [Workflow](../../.github/workflows/webpack.yml)
