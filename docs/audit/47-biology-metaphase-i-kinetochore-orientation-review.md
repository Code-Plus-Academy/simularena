# SimulArena — Biology Metaphase I Kinetochore Orientation Review

**Audit date:** 2026-10-31 15:54 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static source, type, lesson-data, and invariant-test inspection. No runtime/test/build/browser execution or expert scientific review was performed.

## Summary

The Biology engine's Metaphase I initialization assigns each sister kinetochore an `AMPHOTELIC` attachment label while assigning both sisters to the same target pole and same-pole microtubule IDs. The homologs are assigned to opposite poles. This encodes the intended Meiosis I co-orientation in pole fields, but contradicts the attachment label and the repository's own lesson text.

This is a **P1 scientific-state integrity finding**: the state model and checkpoint evaluation can encode a different kinetochore configuration from the one the lesson and visual scene claim.

## Finding BIO-STATE-05 — P1: Metaphase I co-oriented sisters are labeled amphitelic

### Evidence

- In `bio/MITOSIS-/core/BiologicalStateEngine.ts`, `initMeiosisPhase('METAPHASE_I')` sets `isMetI`. Both maternal sister kinetochore objects receive `attachmentStatus: 'AMPHOTELIC'`, the same `targetPoleIndex: matPole`, and same-pole `attachedMicrotubuleIds`. Both paternal sisters receive the same configuration for `patPole`. `matPole` and `patPole` are opposite, preserving homolog opposition while each sister pair co-orients.
- `bio/MITOSIS-/core/types.ts` defines distinct `SYNTELIC` and `AMPHOTELIC` attachment values. Its `BivalentState.coOrientation` documentation says Meiosis I sister kinetochores co-orient toward the same pole and the initializer sets `coOrientation: 'MONOPOLAR'`.
- `bio/MITOSIS-/core/lessonData.ts` describes Metaphase I as syntelic/monopolar same-pole sister co-orientation, while the Metaphase II explanation describes amphitelic bi-orientation toward opposite poles.
- `evaluateSAC()` treats `AMPHOTELIC` plus tension >= 0.85 as a tense kinetochore. Therefore the incorrect attachment label feeds checkpoint evaluation, not only explanatory text.
- `bio/MITOSIS-/tests/meiosis_invariant.test.ts` verifies metrics, bivalent counts, and cohesin behavior, but does not assert Metaphase I pole mapping or attachment semantics.

### Scientific and learner impact

Meiosis I is reductional: homologs segregate while sister chromatids remain joined. Sister-kinetochore co-orientation toward one pole is distinct from the amphitelic bipolar orientation of mitosis and Meiosis II. The code's pole assignments express the former, but its attachment label expresses the latter.

As a result, the engine, SAC calculation, lesson explanation, and rendered pole-facing configuration can disagree. The bug is particularly consequential because the distinction between reductional and equational division is a core learning objective.

This finding is distinct from issue [#37](https://github.com/Code-Plus-Academy/simularena/issues/37) (SAC applicability) and issue [#42](https://github.com/Code-Plus-Academy/simularena/issues/42) (anaphase state discarded on phase transition). It concerns the Metaphase I attachment/orientation semantics.

### Scientific reference cross-check

The terminology and distinction were checked against published biology references:

- Watanabe, “Geometry and force behind kinetochore orientation: lessons from meiosis,” *Nature Reviews Molecular Cell Biology* (2012), describes sister kinetochores attaching from the same pole in meiosis I and opposite poles in mitosis. [Article](https://doi.org/10.1038/nrm3349)
- Ishiguro, “The cohesin complex in mammalian meiosis,” *Genes to Cells* (2019), describes monopolar sister-kinetochore orientation in meiosis I and mitosis-like sister bi-orientation in meiosis II. [Article](https://doi.org/10.1111/gtc.12652)
- *Molecular Biology of the Cell*, NCBI Bookshelf, “Meiosis,” explains the same-pole behavior of sister kinetochores in meiosis I and opposite-pole attachment in meiosis II. [Chapter](https://www.ncbi.nlm.nih.gov/books/NBK26840/)

These references support the broad biological distinction. They do not validate the application's complete simplified attachment/tension/SAC model; that requires a domain-expert review.

## Recommended remediation

1. Separate per-kinetochore attachment from chromosome/sister-pair orientation and from tension/checkpoint state; do not overload one enum as all three.
2. Represent the intended Metaphase I co-orientation explicitly: sister kinetochores of each homolog face the same pole, while the homolog pair faces opposite poles. Choose terminology carefully for the simplified abstraction (co-oriented/monopolar or syntelic where appropriate).
3. Represent Metaphase II/mitotic sister bi-orientation distinctly, with sister kinetochores facing opposite poles.
4. Make SAC evaluation phase-aware and grounded in attachment/tension invariants rather than counting a string label as sufficient proof of a biologically valid configuration.
5. Keep the engine, metrics, checkpoint state, lesson copy, and render-facing geometry derived from the same canonical representation.

## Acceptance criteria

- [ ] Metaphase I state asserts same-pole co-orientation for each sister pair and opposite-pole assignment for homologs.
- [ ] Attachment labels and attached microtubule/target-pole fields are mutually consistent.
- [ ] Metaphase II and mitosis assert sister bi-orientation to opposite poles.
- [ ] SAC/tension assertions distinguish the modeled configurations and phases.
- [ ] Tests assert pole mapping, orientation, attachment semantics, and checkpoint consistency for Metaphase I vs Metaphase II.
- [ ] Browser acceptance verifies the rendered bivalents, HUD, and lesson explanation agree.
- [ ] Scientific review confirms terminology and abstraction before release.

## Repository impact

- GitHub issue [#43](https://github.com/Code-Plus-Academy/simularena/issues/43) records the source evidence and acceptance criteria.
- This audit document is documentation only.
- No application source, tests, or CI workflow was changed.
- No tests, production build, browser E2E, screenshot reproduction, or expert scientific review was run.

## Next audit priority

Continue UI/UX and rendering acceptance first, but treat contradictory chromosome-orientation semantics as a blocker to declaring the Biology experience scientifically trustworthy. Validate the full path from canonical kinetochore state → SAC/tension → HUD/lesson → rendered pole-facing geometry. Then resume the broader responsive layout and playback acceptance work.
