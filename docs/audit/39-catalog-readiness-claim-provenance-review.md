# SimulArena — Catalog Readiness Claim Provenance Review

**Audit date:** 2026-10-31 02:51 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only inspection of catalog status metadata and the Coming Soon banner rendering. No application code, tests, production build, browser E2E, external project-management inspection, or user research was performed.

## Summary

The catalog's generic Coming Soon banner claims that 3D physics/biological state models are complete and that WebGL shaders and interactive controls are in engineering production. The message is hard-coded and shown across Coming Soon entries, without simulation-specific readiness evidence. This conflicts with the catalog's own status metadata, which marks these modules unavailable and identifies their entries as 3D specifications.

This is a product-trust and readiness-provenance finding. It does not establish that no work exists outside the inspected repository.

## Finding

### CAT-READY-01 — P2: Coming Soon implementation-readiness claims are not evidence-backed in the catalog

**Evidence:**

- `src/components/landing/SimulationCatalog.tsx`: the `sim.badge === 'COMING SOON'` branch renders the same fixed copy: “3D physics & biological state models are completed. WebGL shaders and real-time interactive controls are in engineering production for release.”
- `src/components/landing/simulationData.ts`: Coming Soon entries (including Solar Cell, Nuclear Power Plant, Hydroelectric Power Plant, Parts of Flower, Double Fertilization, Multiple Fission, and Human Male Reproductive System) are marked `status: 'Coming Soon'`, `isLive: false`, and `isUnderDevelopment: false`; their routes lead to catalog anchors/spec previews and their `fpsBadge` values say `Coming Soon • 3D Spec`.
- The inspected catalog data includes equations, descriptive copy, highlights, and planned features, but does not provide a source, owner, date, or simulation-specific milestone confirming that 3D models are complete or shader/control work is in production.

## User and institutional impact

Learners and institutional evaluators may treat the generic banner as a verified engineering milestone instead of a planned specification. This can misrepresent platform progress and damage trust when the advertised modules cannot be launched.

## Acceptance criteria

1. Replace the generic statement with neutral specification/planned-module copy, or bind the banner to simulation-specific, verifiable readiness metadata.
2. Separate planned features from implemented features in catalog cards and spec modals.
3. Do not claim completed models, shader production, or release readiness without a documented source and last-updated date.
4. Ensure visible status, route availability, and CTA agree (Live, Beta, Spec, Coming Soon).
5. Add a data-contract/test preventing unsupported readiness claims from rendering as fact.
6. Review adjacent static FPS and engagement claims against evidence; see issues #9, #13, and #34.

## Recommended remediation

1. Model readiness explicitly (e.g. concept/specification, engine/model, rendering, interaction, validation, release) rather than inferring it from a single badge.
2. Keep catalog UI factual and make future features visibly planned.
3. Link milestone claims to a project record or release note and show an updated date.
4. Avoid marketing-style social proof until usage/performance evidence has a source and methodology.

## Repository impact

Issue #35 and this audit document only. No application source changes, tests, production build, browser E2E, external project-management inspection, or user research were performed.
