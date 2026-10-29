# SimulArena — Landing Spotlight Feedback & Catalog Trust Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only inspection of landing-page story selection, catalog card interactions, and simulation metadata. No browser, analytics, or performance measurement was performed.

## Findings

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| LANDING-SPOTLIGHT-01 | P2 | Spotlight selection scrolls to a catalog item but does not visually select/highlight the destination card. | Source-confirmed UI state/data-flow gap |
| LANDING-ENGAGEMENT-02 | P2 | Favorite and bookmark controls mutate only component-local React state; their UI labels imply saved/favorite behavior but do not persist across reload or remount. | Source-confirmed behavior |
| LANDING-METRICS-03 | P2 | Catalog learner/view counts and FPS badges are hard-coded metadata rendered as if they were current platform/performance facts. No measurement/provenance is connected in these UI paths. | Source-confirmed static values; external provenance not assessed |

## Evidence

### Spotlight feedback

`src/components/landing/SimulationStories.tsx`:

- Lines 49–50 derive `isSelected` from `activeSimulationId` and use it only to style the story label.
- Lines 55–64 call the selection callback and scroll the matching catalog element (or the catalog section) into view.
- The section header at lines 40–43 says “Direct Spotlight • Tap to Highlight Lab”.

`src/app/page.tsx`:

- Lines 18 and 39 keep/update `activeSimulationId`.
- Lines 74–77 pass it to `SimulationStories`.
- Lines 98–102 render `SimulationCatalog` without that selected ID.

`src/components/landing/SimulationCatalog.tsx`:

- Lines 8–18 declare only category, search, and difficulty props.
- Lines 63–71 render catalog articles with generic hover styling; no spotlight-selected state is applied.

### Favorite/bookmark behavior

`src/components/landing/SimulationCatalog.tsx`:

- Lines 17–18 hold `likedSims` and `savedSims` in component-local `useState`.
- Lines 20–26 only toggle those in-memory maps.
- Lines 425–445 render the favorite and bookmark controls.
- No storage, account, or persistence operation is connected in this component.

The controls can appear selected during the current mount, but their state is lost when the catalog component unmounts or the page reloads.

### Static catalog metrics

`src/components/landing/simulationData.ts` contains fixed values such as:

- Generator `fpsBadge: '60 FPS • 3D WebGL'`, `views: '32.4K learners'`, `likes: '2.8K'`.
- Other catalog entries similarly contain authored view-count and FPS/spec labels.

`src/components/landing/SimulationCatalog.tsx` renders `sim.fpsBadge` directly (around lines 390–395) and displays `sim.views` in the creator row (around lines 430–440). These are not runtime measurements in the examined path. This finding does not establish whether separate external analytics exist; it establishes that the displayed component values are static source data.

## User-visible impact

- A user taps a spotlight, the page scrolls to the catalog, but the destination card receives no selected treatment. The “highlight” feedback is therefore incomplete.
- Favorite/bookmark state is transient despite labels like “Favorite this simulation” and “Bookmark to study list”.
- Fixed “60 FPS” and learner/view counts can be interpreted as measured performance or actual usage, although the inspected UI renders authored constants.

## Recommended remediation

1. Pass a selected simulation ID into the catalog and apply a clear non-color-only selected state, with focus/scroll behavior that remains accessible.
2. Decide whether favorite/bookmark are prototype controls or real product features. If real, persist them (local-first or account-backed) and define synchronization; if prototype-only, label them accordingly.
3. Replace static FPS claims with measured, device/browser-specific performance reporting or remove the claim. Give usage metrics a real source, update window, and methodology; otherwise mark them as illustrative or omit them.

## Acceptance tests required

- Selecting a spotlight scrolls to the matching card and gives that card a persistent, perceivable selected state until selection changes.
- Keyboard users receive equivalent spotlight selection feedback; focus is not lost during scroll.
- Favorite/bookmark state survives the documented persistence boundary, or the UI explicitly communicates that it is a temporary demo state.
- FPS is measured under a defined test configuration and is not presented as a universal constant; usage metrics show a source/time window or are clearly labeled as examples.
- Landing/catalog behavior is tested at narrow viewport sizes and with reduced-motion preferences.

## Status

Audit document only. No application source changes, issues, PRs, tests, production build, browser reproductions, analytics inspection, or performance measurements were performed in this pass.
