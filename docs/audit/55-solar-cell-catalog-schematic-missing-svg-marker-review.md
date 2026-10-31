# Solar Cell Catalog Schematic — Missing SVG Marker Review

**Audit date:** 2026-11-01  
**Priority:** P2  
**Related issue:** [#50 — Restore missing arrowhead in Solar Cell catalog schematic](https://github.com/Code-Plus-Academy/simularena/issues/50)  
**Reviewed source ref:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Reviewed file:** `src/components/landing/SimulationCatalog.tsx`

## Finding

The inline SVG for the Solar Cell catalog thumbnail references an arrow marker that is not defined.

The Solar Cell diagram contains the following path:

```tsx
<path
  d="M 160 135 L 160 125"
  stroke="#38bdf8"
  strokeWidth="1.5"
  markerEnd="url(#arrow)"
/>
```

A full source scan of the 651-line `SimulationCatalog.tsx` component found the `markerEnd="url(#arrow)"` reference, but no `<marker>` element or `id="arrow"` definition. The SVG therefore has no locally defined arrowhead for that reference. The line itself may still render, but its intended direction marker is not provided by the source.

## Learner-facing impact

The catalog schematic illustrates a photovoltaic junction and electron/hole separation. The missing arrowhead weakens the directional cue in the thumbnail and makes the diagram less visually clear. This is a catalog artwork/rendering defect; it does not establish an error in the underlying photovoltaic physics or a live simulation engine.

## Recommended remediation

Define a valid SVG `<marker>` with an appropriate `viewBox`, `refX`, `refY`, `markerWidth`, `markerHeight`, and `orient`, or draw the arrowhead explicitly. If the SVG is ever rendered multiple times in the same document, ensure IDs remain unique or use a marker strategy that avoids duplicate document IDs.

## Acceptance criteria

- [ ] The referenced arrow marker is defined or the path uses explicit arrow geometry.
- [ ] The arrow points in the intended direction and is legible at card thumbnail size.
- [ ] IDs remain valid and unique when multiple catalog cards are rendered together.
- [ ] Browser screenshots verify the Solar Cell card at desktop and mobile widths.
- [ ] Relevant build/test checks pass after the source change.

## Validation and limitations

This was a static source audit. No application source was changed; no tests, production build, browser E2E, or screenshot reproduction was performed. The missing SVG marker definition is source-confirmed. Actual browser rendering and release readiness remain unverified.

## Repository status

This document is audit-only and does not change application code.
