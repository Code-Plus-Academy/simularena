# SimulArena — Catalog Engagement Metric Provenance Review

**Audit date:** 2026-10-31 01:49 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only inspection of the catalog data model, landing-page card rendering, and package manifest. No application code, tests, production build, browser E2E, analytics inspection outside this repository, or user research was performed.

## Summary

The catalog displays static learner/view counts as if they were measured engagement. The values are hard-coded into `simulationData.ts`, and the card renderer prints them directly. Several catalog entries marked Coming Soon or Mathematical Spec also carry substantial view counts. The inspected repository does not establish a telemetry source or provenance for these numbers.

This is a product trust and platform-readiness finding, not a runtime defect. External analytics could exist outside this repository; this audit did not inspect such systems.

## Finding

### CAT-ENG-01 — P2: Hard-coded catalog learner/view counts are presented as measured social proof

**Evidence:**

- `src/components/landing/simulationData.ts`, lines 200–202: Generator values include `views: '32.4K learners'` and `likes: '2.8K'`.
- The same data file contains fixed view counts for live, under-development, coming-soon, and mathematical-spec entries. For example, Solar Cell is marked `Coming Soon • 3D Spec` and carries `34.8K views`.
- `src/components/landing/SimulationCatalog.tsx`, line 418: `{sim.views}` is rendered in the creator/learner row without a placeholder label.
- `package.json` contains no analytics SDK. The inspected catalog is a local static data array.

## Learner/institutional impact

Learners and institutional evaluators can interpret the numbers as real engagement or adoption. This is especially misleading when a simulation is not available yet. Unsupported social proof can damage trust in the platform's scientific and product claims.

## Acceptance criteria

1. Remove view/learner counts or clearly label them as illustrative demo values.
2. If real metrics are added, source them from a documented telemetry service and define aggregation, freshness, privacy and consent expectations.
3. Do not display engagement counts for unavailable simulations unless the metric is explicitly defined (for example, specification-page views).
4. Keep readiness badges (Live, Beta, Coming Soon, Spec) distinct from usage evidence.
5. Add a test or data contract that prevents unexplained hard-coded engagement values from being rendered as live metrics.
6. Review related product claims—FPS, test counts, and saved-study-list behavior—against evidence; see issues #9, #13, and #22.

## Repository impact

Issue #34 and this audit document only. No application source changes, tests, production build, browser E2E, analytics inspection outside the repository, or user research were performed.
