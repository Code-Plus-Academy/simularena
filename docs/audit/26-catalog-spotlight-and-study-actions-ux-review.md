# SimulArena — Catalog Spotlight & Study Actions UX Review

**Audit date:** 30 October 2026  
**Application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Related issues:** [#21 — Spotlight target hidden by filters](https://github.com/Code-Plus-Academy/simularena/issues/21), [#22 — Catalog favorite/bookmark persistence](https://github.com/Code-Plus-Academy/simularena/issues/22), [#6 — Typed catalog/route readiness source of truth](https://github.com/Code-Plus-Academy/simularena/issues/6)

## Finding 1 — P2: Spotlight selection can point to a filtered-out card

### Evidence

In `src/app/page.tsx`:

- `handleSelectStory()` sets `activeSimulationId`.
- It may clear `activeCategory` when the selected item's category differs.
- It does not clear or adjust `searchQuery` or `selectedDifficulty`.

In `src/components/landing/SimulationStories.tsx`:

- The story click handler attempts to find the card by `story.simulationId` and call `scrollIntoView()`.
- If the element is absent, it falls back to scrolling to `#catalog`.

In `src/components/landing/SimulationCatalog.tsx`:

- The catalog filters entries by category, search text, and difficulty before rendering cards.
- A non-matching card is not present in the DOM, so it cannot be scrolled into view.

### User-visible impact

A learner can click a spotlight, see the spotlight selected, and still not see its target lab. The catalog heading is brought into view instead of the intended card. The interaction is inconsistent with “Direct Spotlight • Tap to Highlight Lab.”

### Recommended behavior

Define a consistent policy: spotlight selection should reveal the target by adjusting filters, clearing only incompatible filters, or explicitly explaining why the target is currently hidden. Keep selection and the visible target synchronized. Respect reduced-motion preferences for scrolling.

### Acceptance criteria

- Spotlight reveals its target regardless of prior category/search/difficulty filters.
- Tests cover search-excluded target, difficulty-excluded target, and category mismatch.
- Active spotlight state always corresponds to a visible target or an explicit filtered-out explanation.
- Direct links, browser history, filter reset, and reduced-motion behavior remain coherent.

## Finding 2 — P2: Favorite/bookmark controls imply persistence but only toggle local state

### Evidence

In `src/components/landing/SimulationCatalog.tsx`:

- `likedSims` and `savedSims` are component-local `useState<Record<string, boolean>>({})` maps.
- `toggleLike()` and `toggleSave()` only update those maps.
- The bookmark button title is `Bookmark to study list`.
- The inspected component has no persistence, account association, or saved-items retrieval/surface.

### User-visible impact

The controls appear to perform durable favorite/bookmark actions, but state is lost when the component remounts or the page reloads. Learners can reasonably believe they have saved a study item when no durable saved item exists.

### Recommended behavior

Decide whether these are actual product features or prototypes. If actual features, persist them under the learner (or a documented local-first state contract) and expose a saved-items/study-list surface. If prototype-only, remove misleading wording and communicate the limitation. Expose accessible pressed/saved state.

### Acceptance criteria

- Product behavior and persistence scope are explicit.
- Save/favorite survives reload/remount if supported.
- Saved items are retrievable from a visible study-list surface.
- Failure and logged-out states are understandable.
- Accessible names and pressed/saved state are announced.

## Architecture and catalog consistency notes

The landing experience duplicates simulation metadata across `SIMULATION_STORIES` and `SIMULATION_CATALOG`. The catalog separately carries `badge`, `status`, `isLive`, `isUnderDevelopment`, and `route`; rendering/CTA precedence depends on those fields. Some reproductive-biology entries route to `/biology`, whose page initializes the Mitosis vertical slice by default. The route/readiness/launch mismatch is already tracked in [issue #6](https://github.com/Code-Plus-Academy/simularena/issues/6); this review does not create a duplicate issue.

The longer-term product recommendation remains to use a typed simulation manifest as the source of truth for catalog cards, spotlights, routes, readiness, audience, and launch behavior.

## Status and limitations

- Issues #21 and #22 were created with source evidence and acceptance criteria.
- This is static source review of `main`; no application source was changed.
- No browser reproduction, UI test, build, persistence test, or accessibility validation was performed.
