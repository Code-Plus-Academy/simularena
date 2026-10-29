# SimulArena — Render Clock & Macro-Scale Fidelity Follow-up

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Audit branch baseline:** `audit/simularena-source-review-2026-10-29` at `5a1fec7fa1d209a6da506d1d6f4528113444f526`  
**Method:** Read-only GitHub source/document inspection and repository code search. No browser, test, build, GPU or accessibility execution was performed.

## Scope

Focused review of the Biology React Three Fiber render loop, biological-time synchronization, macro-scale anatomy meshes, Generator quality configuration, and existing visual acceptance/high-resolution capture claims.

## Findings

| ID | Priority | Finding | Evidence | Confidence |
|---|---|---|---|
| RENDER-CLOCK-03 | P2 | The reproductive anatomy mesh rotates the oogenesis follicle using R3F wall-clock elapsed time (`rotation.y = t * 0.04`). The rotation is not driven by the canonical biological snapshot time or playback state. It can continue while the simulation is paused, adding another visual-time/state mismatch. | Source-confirmed; browser reproduction pending |
| RENDER-IDLE-01 | P2 / validate | Biology Canvas omits an explicit `frameloop` policy, so R3F's default continuous render loop remains in effect. The scene contains multiple `useFrame` callbacks, including wall-clock animations. Pausing biological playback therefore does not pause render work. Potential idle GPU cost must be profiled; no performance loss was measured. | Source-confirmed loop policy; impact unmeasured |
| ANATOMY-SCHEMATIC-01 | P2 | Macro semantic zooms are implemented as primitive conceptual geometry, not anatomically derived models: L0 uses a cylinder/sphere body; L1 uses pelvis cylinders, vascular tori and a gonadal sphere; L2 uses a sphere capsule; L3 uses a plane and neighboring spheres. This is suitable as schematic scaffolding but does not substantiate a high-fidelity anatomical visualization claim. | Source-confirmed |
| RENDER-QUALITY-01 | P1 / validate | Biology Canvas sets antialiasing, alpha and high-performance preference but does not explicitly configure selectable quality/DPR tiers or enable Canvas shadows. Generator has explicit quality-based DPR (1.0/1.25/1.75/2.0) and shadows. Clarification: Biology is not necessarily missing all high-DPI scaling—R3F has default DPR behavior and the acceptance report claims a clamp to 2. The confirmed gap is user-selectable quality/shadow parity and measurable performance control. | Source-confirmed configuration gap |
| RENDER-4K-01 | P1 / validate | Existing Biology visual acceptance profiles are 1440×900, 820×1180 and 375×812; they do not establish 3840×2160 acceptance. The Generator upgrade plan lists its High-Res Capture Engine and adaptive performance monitor as NEW/planned. Repository code search found the plan references but no matching `WebGLRenderTarget` implementation. | Source/document-confirmed gap; runtime output not checked |

## Evidence links

- [Biology master view / Canvas and render composition](../../bio/MITOSIS-/components/MitosisVerticalSliceView.tsx#L436)
- [Reproductive anatomy mesh and wall-clock follicle rotation](../../bio/MITOSIS-/components/ReproductiveAnatomyMesh.tsx#L28)
- [Oocyte wall-clock animation](../../bio/MITOSIS-/components/OocyteSpecializationMesh.tsx)
- [Sperm flagellar wall-clock animation](../../bio/MITOSIS-/components/SpermatozoonMesh.tsx)
- [Generator quality tiers and shadows](../../src/components/3d/GeneratorScene.tsx#L24)
- [Biology visual acceptance report](../../docs/biology/PHASE_8_VISUAL_ACCEPTANCE.md)
- [Generator master upgrade plan](../../docs/physics/AC_GENERATOR_MASTER_UPGRADE_PLAN.md#L297)
- [Prior UI/rendering audit](./05-ui-rendering-interaction-audit.md)
- [Playback/state/physics follow-up](./06-playback-state-physics-follow-up.md)

## Required validation and acceptance tests

1. In Oogenesis, pause at a nonterminal follicular state and verify all state-dependent visual motion freezes; resume and verify it advances from the same canonical time.
2. Repeat for sperm flagellar motion, calcium-wave animation, and polar-body animation.
3. Replace wall-clock visual time with a documented render-time policy: canonical biological time for biological effects; explicitly labeled presentation-only motion for decorative camera/ambient effects.
4. Define Biology quality presets with explicit DPR bounds, shadow policy, geometry/line-density budgets, and device fallback behavior. Preserve scientific simulation precision while reducing render fidelity.
5. Record browser, OS, GPU, device pixel ratio, preset, frame-time distribution (including p95/p99), memory, resize/interaction latency, and thermal behavior for 1920×1080 and 3840×2160.
6. Review L0–L3 assets against cited anatomy references; label them schematic until the relevant models and scale transitions pass expert review.
7. Keep screenshot resolution and live interactivity as separate acceptance criteria: a 4K still does not prove sustained 4K frame rate.

## Corrections / precision notes

- Earlier audit wording that Biology has no DPR scaling should be read as **no explicit selectable DPR/quality preset**. The Biology Canvas omits the `dpr` prop; the existing visual acceptance document states a `Math.min(devicePixelRatio, 2)` clamp. Default R3F DPR behavior also applies.
- The Biology acceptance report describes successful browser tests and screenshots at the listed standard viewport profiles. This follow-up does not independently verify those historical claims; it establishes that those profiles are not 4K evidence.
- These findings do not imply the 3D renderer is unusable. They identify synchronization, fidelity and quality-control gaps relative to the stated simulation-first/premium-rendering vision.

## Recommended implementation order

1. Synchronize every biological visual effect to the canonical simulation time or explicitly classify it as presentation-only.
2. Correct Biology state/render mismatch and seek behavior before polishing animation.
3. Introduce quality presets and measured frame-time-based degradation that never alters mathematical simulation state.
4. Replace or clearly label macro-scale placeholder geometry; build a scientific asset/reference acceptance workflow.
5. Add reproducible 4K capture and live-performance acceptance, then close visual defects only after browser evidence is attached.

## Status

Audit document only. No application source changes, issues, pull requests, test runs, production builds, browser screenshots, or GPU measurements were created/performed in this pass.
