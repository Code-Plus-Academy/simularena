# SimulArena — Generator Render-Quality Control Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only source inspection of `src/simulation/types.ts`, `src/context/SimulationContext.tsx`, `src/components/ui/ControlPanel.tsx`, and `src/components/3d/GeneratorScene.tsx`. No tests, build, browser session, or GPU measurements were run.

## Scope

Verify whether the Generator's render-quality settings are user-accessible and whether they control the rendering cost/quality dimensions their labels imply.

## Findings

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| GEN-RENDER-01 | P2 | Render-quality presets are declared and consumed by the scene, but no render-quality selector or setter is exposed through the current control panel/context API. | Source-confirmed reachability gap |
| GEN-RENDER-02 | P2 | The quality preset changes DPR only; expensive shadows and lighting remain fixed across all preset values. | Source-confirmed configuration behavior |
| GEN-RENDER-03 | P2 / validate | Ultra quality at a 3840×2160 CSS viewport requests DPR 2, producing a nominal 7680×4320 drawing buffer (33,177,600 pixels). Actual GPU cost and memory behavior have not been measured. | Derived from configured dimensions; runtime unverified |

## Evidence

### Preset is defined and read, but no UI/setter is found

`src/simulation/types.ts` declares:

```ts
export type RenderQuality = 'performance' | 'balanced' | 'high' | 'ultra';
```

The default configuration sets `renderQuality: 'high'`.

`src/components/3d/GeneratorScene.tsx` reads `config.renderQuality` and maps it to DPR:

- performance → 1.0
- balanced → 1.25
- high → 1.75
- ultra → 2.0

Repository search for `renderQuality`, `setRenderQuality`, and `Render Quality` found references in the type/config and scene, but no render-quality control in `ControlPanel.tsx` and no dedicated setter in `SimulationContext.tsx`. The context does expose generic `setConfig`, but the user-facing control is absent.

### Quality levels do not alter fixed shadow settings

The same `GeneratorScene.tsx` Canvas configuration enables shadows for every preset. Its directional light uses a fixed 2048×2048 shadow map, and `ContactShadows` uses a fixed 1024 resolution. Light count/intensity and shadow behavior are not selected by the quality preset.

Therefore, even if a user or external caller sets `renderQuality: 'performance'`, the code lowers DPR but does not disable/reduce the shadow passes or other costly scene features. This is a configuration-level observation, not a claim that measured FPS is poor.

### 4K × DPR calculation

For a CSS viewport of 3840×2160 at DPR 2:

- Drawing-buffer width: 7680
- Drawing-buffer height: 4320
- Nominal pixel count: 33,177,600 (4× the 4K CSS pixel count)

This indicates a potential high GPU/memory burden, but does not establish a specific frame rate or device compatibility.

## User-visible impact

- The application declares multiple render-quality choices, but users cannot select them through the current visible control panel.
- A nominal “performance” preset would not address fixed shadow-map costs.
- Ultra DPR can multiply raster pixel count at large displays, while the application has no documented device-aware cap or measured adaptive fallback.
- The platform's 4K/high-quality promise is not backed by runtime performance evidence in this source audit.

## Recommended remediation

1. Expose a render-quality selector with clear descriptions (Performance, Balanced, High, Ultra) and persist the user's choice.
2. Make quality profiles control a coherent set of costs: DPR cap, shadow map size/enablement, ContactShadows resolution, and optionally field/particle density.
3. Keep simulation precision and time-step behavior independent from visual quality.
4. Add a device-aware DPR ceiling and graceful fallback; avoid blindly applying DPR 2 to all 4K devices.
5. Add a visible rendering diagnostics panel for measured FPS/frame time, active DPR, and profile.
6. Benchmark representative low/mid/high-tier devices at 1080p, 1440p, and 4K before declaring acceptance.

## Acceptance tests required

- Render-quality selector is discoverable, keyboard-accessible, and updates the scene without resetting simulation state.
- Each profile updates its documented DPR and shadow/visual-cost configuration.
- Performance profile lowers rendering cost while simulation results remain invariant.
- 4K ultra profile is tested for frame time, GPU memory pressure, resize behavior, and thermal throttling on representative devices.
- Adaptive quality never changes physics tick rate, authoritative state, or exported data.
- Quality setting persists across reload and has a safe fallback when unsupported.

## Status

Audit document only. No Generator source changes, issues, PRs, tests, production build, browser reproductions, or GPU performance measurements were performed in this pass.
