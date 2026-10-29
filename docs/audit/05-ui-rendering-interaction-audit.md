# SimulArena — UI/UX & Rendering Quality Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Source inspection of landing/catalog components, Biology HUD/timeline/Canvas and Generator Canvas/frame loop. No browser run, visual capture, profiling or interaction test was performed.

## Executive assessment

The repository contains a deliberate simulation-first visual direction and extensive Biology HUD controls, but it does not yet establish the requested premium 4K experience as a measured quality target. The Generator renderer has explicit quality/DPR controls, shadows and frame-driven engine updates; Biology lacks equivalent explicit rendering controls and its playback status can diverge from canonical simulation advancement. The landing page presents many simulation entries through static schematic art and catalog metadata rather than state-backed previews.

Prioritize the quality of a small set of verified flagship labs over catalog breadth. Treat UI polish, simulation correctness and render/state synchronization as one acceptance surface.

## Findings

| ID | Priority | Finding | Evidence | Confidence |
|---|---|---|---|
| UX-RENDER-01 | P1 | Biology Canvas has no explicit DPR/quality preset and does not enable Canvas shadows. Generator explicitly configures DPR by quality tier and enables shadows. This is a concrete configuration parity gap; actual image quality/performance is unmeasured. | [Biology view](../../bio/MITOSIS-/components/MitosisVerticalSliceView.tsx), [GeneratorScene](../../src/components/3d/GeneratorScene.tsx) |
| UX-RENDER-02 | P0 | The Biology HUD displays PLAYING from `isPaused`, while the previously recorded missing TimeManager frame bridge means canonical ticks may not advance. The primary playback indicator can therefore communicate activity while the biological state is frozen. | [HUD](../../bio/MITOSIS-/components/MitosisHUD.tsx), [FSM](../../bio/MITOSIS-/core/MitosisFSM.ts), [TimeManager](../../bio/MITOSIS-/core/TimeManager.ts) |
| UX-NAV-01 | P1 | Spotlight/story click is a catalog scroll/highlight action, not a launch. The StoryItem `route` property is not used by the component. Several process-specific catalog entries share `/biology`, which initializes MITOSIS; selected process is not restored from a URL. Distinguish spotlight from launch and use a process-aware deep link. | [Stories](../../src/components/landing/SimulationStories.tsx), [catalog data](../../src/components/landing/simulationData.ts), [Biology route](../../src/app/biology/page.tsx) |
| UX-PREVIEW-01 | P2 | Catalog thumbnail artwork is authored inline SVG, including fallback schematic illustrations. It is not a live or state-verified simulation preview. The catalog does provide a persistent Launch 3D Lab CTA for entries marked live; the hover overlay is secondary, not the sole launch affordance. | [Catalog](../../src/components/landing/SimulationCatalog.tsx) |
| UX-METRIC-01 | P2 | `views`, `likes`, and `fpsBadge` are static catalog strings. Like/save state is local component state and is not persisted. Do not present these as measured platform activity or durable learner preferences. | [Catalog data](../../src/components/landing/simulationData.ts), [Catalog component](../../src/components/landing/SimulationCatalog.tsx) |
| UX-COPY-01 | P2 | Coming-soon entries share a generic notice claiming physics/biology state models are completed and shaders/interactive controls are in production. That text is not derived from per-simulation readiness or evidence and can overstate a particular entry's status. | [Catalog component](../../src/components/landing/SimulationCatalog.tsx) |
| UX-RESP-01 | P2 / validate | Biology uses a wrapping top HUD, a bottom multi-row timeline and several viewport overlays. The phase strip is horizontally scrollable and the central commentary disappears below breakpoints. This is a layout/interaction risk, not a confirmed overlap; validate on real tablet/mobile viewports and short landscape heights. | [Biology view](../../bio/MITOSIS-/components/MitosisVerticalSliceView.tsx), [HUD](../../bio/MITOSIS-/components/MitosisHUD.tsx), [Timeline](../../bio/MITOSIS-/components/TimelineScrubber.tsx) |
| UX-A11Y-01 | P2 / validate | Catalog launch affordances include a hover-revealed preview overlay; local markup does not define a dedicated focus-visible treatment on that overlay. The footer CTA remains available. Audit global focus styling, keyboard order, screen-reader status announcements and touch operation in browser tests before assigning a definitive accessibility defect. | [Catalog](../../src/components/landing/SimulationCatalog.tsx), [Stories](../../src/components/landing/SimulationStories.tsx) |

## Rendering and interaction target

For each flagship lab, define a named quality profile and verify both image quality and interactive performance:

- **Performance:** lower DPR, reduced shadows/post-processing, bounded mesh/material complexity.
- **Balanced:** default profile for typical student laptops.
- **High:** stronger lighting/shadow quality and higher DPR on capable devices.
- **Ultra/4K:** explicit 3840×2160 target, bounded frame time and memory, tested on named hardware/browser/GPU.

A 4K screenshot proves output resolution only; it does not prove sustained 4K interactivity.

## Recommended acceptance criteria

1. Play/pause/step/reset/seek controls and HUD status reflect the same authoritative runtime state. While paused, no biology-dependent animation continues advancing.
2. Catalog cards clearly distinguish **Live lab**, **Preview/specification**, **In development**, and **Science reviewed**. No preview is presented as an executable simulation.
3. Selecting a process from a spotlight or catalog launches the matching process via a stable URL; refresh/back/forward restore it.
4. The 3D subject remains the visual hero; HUD and timeline do not obscure critical structures or controls at desktop, tablet, mobile portrait and short landscape.
5. Keyboard focus, accessible names, touch target sizes, reduced-motion and WebGL fallback are verified.
6. Visual regression captures include critical scientific states at 1920×1080 and 3840×2160, with image comparison reviewed by a human.
7. Performance acceptance records device/browser/GPU, preset, frame-time distribution, memory and interaction latency; target budgets are set before claiming 4K readiness.
8. Catalog social/usage figures are removed, labeled sample, or sourced from consent-aware product analytics; save/like behavior is clearly ephemeral or persisted.
9. Readiness/copy is generated from reviewed simulation metadata and evidence, not a generic template.

## Recommended UI/UX sequence

1. Fix state/playback truthfulness and process deep links before polishing controls.
2. Make Biology and Generator share a lab shell, transport semantics, status language, responsive control placement and accessible interaction patterns while retaining separate domain engines.
3. Establish adaptive quality tiers and visual/performance gates for the AC Generator and one Biology flagship.
4. Replace generic/static preview art with clearly labeled state captures or lightweight interactive previews only after the underlying lab is verified.
5. Expand catalog and promotional surface after pilot users can launch, understand, replay and complete a learning task reliably.

## Limitations

This is a source-level audit. No current browser screenshot, accessibility tree, actual 4K render, FPS, memory or touch/keyboard behavior was measured. Findings with `validate` status must be reproduced in a browser before being filed as confirmed defects.
