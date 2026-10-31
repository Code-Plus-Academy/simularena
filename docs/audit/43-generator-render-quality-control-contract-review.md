# SimulArena — Generator Render-Quality Control Contract Review

**Audit date:** 2026-10-31 09:48 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static inspection of the Generator render-quality type/default, scene renderer, SimulationContext API, and ControlPanel. No runtime, build, visual, or performance execution was performed.

## Summary

The Generator declares four render-quality tiers (`performance`, `balanced`, `high`, `ultra`), but the inspected application exposes no UI control or context setter for selecting them. The default is `high`, and the only runtime use of `config.renderQuality` in application source is a device-pixel-ratio mapping in `GeneratorScene.tsx`.

Even if the configuration is changed through another path, the quality value does not currently control the other expensive scene settings: antialiasing, shadows, the 2048×2048 directional shadow map, and 1024-resolution ContactShadows remain fixed.

This extends issue [#9](https://github.com/Code-Plus-Academy/simularena/issues/9) with source-confirmed evidence. It does not establish measured performance impact.

## Finding

### GEN-QUALITY-01 — P2: Declared render-quality tiers are not user-controllable and only affect DPR

**Evidence:**

- `src/simulation/types.ts` declares `RenderQuality = 'performance' | 'balanced' | 'high' | 'ultra'` and sets `DEFAULT_CONFIG.renderQuality = 'high'`.
- `src/components/3d/GeneratorScene.tsx` maps those values to DPR 1.0, 1.25, 1.75, and 2.0, respectively.
- `src/context/SimulationContext.tsx` exposes setters for multiple visualization/view properties but no `setRenderQuality` API. The inspected `ControlPanel.tsx` does not import the render-quality type or render a quality selector.
- `GeneratorScene.tsx` keeps `shadows`, `antialias: true`, the directional light's 2048×2048 shadow map, and `ContactShadows` resolution 1024 fixed across all quality values.

## Learner/product impact

- Learners cannot choose a lower-cost graphics tier on mobile or lower-powered devices from the visible UI.
- The configuration schema suggests a quality-selection capability that the product interface does not provide.
- A DPR-only mapping is not a complete quality policy; expensive shadow and antialiasing work remains enabled.
- The audit has not measured whether these fixed settings cause frame drops, thermal load, or memory pressure on target devices.

## Recommended remediation

1. Either expose a keyboard-accessible quality selector with clear trade-offs or remove the unused quality field until the feature exists.
2. Define each tier as an explicit rendering contract covering DPR, shadow-map size, ContactShadows, antialiasing, field/overlay density, and any costly post-processing.
3. Keep quality selection separate from scientific/simulation state and persist it only if the product intends to remember user preferences.
4. Do not claim automatic adaptation until device/browser behavior is measured and the fallback policy is implemented.
5. Add tests that verify selecting a tier updates the intended renderer settings; add browser acceptance for visible feedback and persistence.
6. Profile frame-time p50/p95/p99 and long frames under a documented Generator workload, viewport, browser, device, and renderer before tuning the tier thresholds.
7. Keep context-loss recovery and general render-failure handling under issue #9.

## Repository impact

This document and a follow-up comment on issue #9 only. No application source, tests, workflows, or renderer settings were changed. No tests, production build, browser E2E, screenshot, device profiling, or GPU benchmark was performed.
