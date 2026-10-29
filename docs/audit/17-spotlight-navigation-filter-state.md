# SimulArena — Spotlight Navigation & Filter State Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only source review of the landing-page spotlight callback, catalog filters, and DOM scroll behavior. No browser reproduction or tests were run.

## Finding

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| LANDING-SPOTLIGHT-02 | P2 | Selecting a spotlight can fail to reveal its target simulation because filtering state is only partially reset and scrolling occurs before the React render commits. | Source-confirmed state/data-flow defect; runtime reproduction pending |

## Evidence

### 1. Filter state is only partially reset

`src/app/page.tsx`, `handleSelectStory`:

- Stores `activeSimulationId`.
- Looks up the simulation and changes `activeCategory` to `all` only when the current category differs from the target's category.
- Does not clear or adapt `searchQuery` or `selectedDifficulty`.

A retained search or difficulty filter can exclude the selected simulation even after category is reset.

### 2. DOM scrolling occurs in the same event handler as state updates

`src/components/landing/SimulationStories.tsx`, spotlight button `onClick`:

- Calls `onSelectSimulation(story.simulationId)`.
- Immediately calls `document.getElementById(story.simulationId)`.
- If no element is found, scrolls to the catalog section instead.

When the current category filter excludes the target card, React's state update has not committed the newly selected category before this synchronous DOM lookup. The target element is therefore absent at lookup time, and the handler falls back to scrolling the catalog rather than the target card.

## Reproduction sequence from source

1. Set the catalog category to Biology.
2. Click a Physics spotlight.
3. The selection callback sets the category to `all`, but the spotlight click handler immediately looks for the target card before React commits that update.
4. The target is not in the current DOM, so the handler scrolls to the catalog section.
5. If search or difficulty also excludes the target, it remains absent after the category update.

This is a source-derived reproduction hypothesis, not a browser-verified reproduction.

## User-visible impact

The spotlight's “Direct Spotlight • Tap to Highlight Lab” promise is unreliable when catalog filters are active. A user may be taken to the catalog without the requested simulation card being revealed, and retained search/difficulty filters can make the target impossible to locate through that selection.

## Recommended remediation

1. Define spotlight selection as one coordinated state transition: clear or reconcile category, search, and difficulty filters so the target is included.
2. Scroll only after the filtered catalog has committed, for example through an effect keyed by the selected simulation ID and rendered catalog membership, or by a ref callback.
3. Pass the selected simulation ID to the catalog and give the target a visible, non-color-only selected treatment.
4. Avoid an unconditional fallback to the catalog section when the target is temporarily absent due to pending render; distinguish pending render from a catalog item that genuinely has no card.

## Acceptance tests required

- Selecting a spotlight while a different category is active reveals the target card and scrolls it into view after render.
- Selecting a spotlight while search and difficulty filters exclude the target clears/reconciles those filters according to the documented behavior.
- The selected target card receives visible feedback that persists until selection changes.
- Keyboard activation of a spotlight produces the same target navigation and feedback.
- No scroll attempt occurs against a stale DOM state; tests cover the state transition and rendered target.

## Status

Audit document only. No application source changes, issues, PRs, tests, production build, browser reproductions, analytics inspection, or performance measurements were performed in this pass.
