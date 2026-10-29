# SimulArena — Snapshot Immutability & Bivalent Aliasing Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only GitHub source inspection of `BiologicalStateEngine.getSnapshot()`, `restoreSnapshot()`, bivalent construction, and recombination code. No tests, build, browser, or runtime execution performed.

## Scope

Follow-up to `09-snapshot-lifecycle-clock-coherence.md`. This pass checks whether a saved keyframe is an immutable, complete, internally coherent state that can be restored and continued—not merely a render snapshot that looks correct at capture time.

## Findings

| ID | Priority | Finding | Evidence | Confidence |
|---|---|---|---|---|
| SNAPSHOT-ALIAS-01 | P1 | `getSnapshot()` shallow-copies each bivalent (`{...b}`) but does not clone `maternalChromosome` or `paternalChromosome`. Those fields retain references to mutable engine chromosome objects. Because keyframes store this snapshot directly, later engine updates can mutate objects inside an earlier keyframe. | Source-confirmed aliasing; runtime impact/reproduction pending |
| SNAPSHOT-RESTORE-01 | P1 | `restoreSnapshot()` rebuilds `this.chromosomes` from the snapshot's chromosome array, then rebuilds `this.bivalents` from snapshot bivalents without relinking each homolog to the corresponding chromosome in the restored map. Bivalent homologs and the canonical chromosome map can therefore refer to different object instances after restore. | Source-confirmed object graph divergence |
| SNAPSHOT-CONTRACT-01 | P2 | `CellStateSnapshot` captures render/observable fields, but not all engine-internal transition state. In particular, `armCohesinCleaved`, `centromericCohesinProtected`, and `centromericCohesinCleaved` are not snapshot fields and are not restored. The engine's restored state is therefore not a complete continuation state; its private flags can retain values from the trajectory that existed before seeking. | Source-confirmed incomplete restore contract |
| SCI-RECOMB-01 | P2 | The meiosis vertical-slice report describes seeded pseudo-random crossover generation, but code search found no call site for `seededRandom()`; the current crossover `genomicPosition` is assigned using fixed values (`0.45 + c * 0.3`). This is deterministic hard-coded placement, not seeded stochastic placement or a validated crossover-distribution model. | Source/document mismatch confirmed; biological-model adequacy needs expert review |

## Evidence links

- [BiologicalStateEngine snapshot save/seek/getSnapshot/restoreSnapshot](../../bio/MITOSIS-/core/BiologicalStateEngine.ts#L3183)
- [Bivalent state type with nested homolog references](../../bio/MITOSIS-/core/types.ts)
- [Meiosis I transition mutates bivalent homolog objects](../../bio/MITOSIS-/core/BiologicalStateEngine.ts)
- [Meiosis vertical-slice report: seeded crossover claim](../../bio/MITOSIS-/PHASE_3_MEIOSIS_VERTICAL_SLICE_REPORT.md#L0)
- [Prior snapshot lifecycle and clock report](./09-snapshot-lifecycle-clock-coherence.md)

## Required validation tests

1. Capture a keyframe containing bivalents; advance multiple ticks; assert the captured keyframe's complete nested state hash is unchanged.
2. Restore a keyframe; assert every bivalent maternal/paternal homolog is object-identical to the corresponding entry in the restored canonical chromosome map (or use immutable IDs and resolve references at access time).
3. Restore at Metaphase I, continue through Anaphase I, and compare complete semantic state against an uninterrupted run from the same initial seed.
4. Restore before/after scenario mutation and assert all transition flags, checkpoints, events, and affected chromosome state match the captured branch.
5. If seeded recombination is a product requirement, test that equal seeds produce identical crossover positions/products, different seeds can produce different valid outcomes, and all outputs satisfy expert-reviewed biological constraints.

## Recommended implementation

1. Separate `RenderSnapshot` from `EngineCheckpoint`; do not use a presentation snapshot as the sole replay contract.
2. Make snapshots deeply immutable (or use a canonical serialized state format with explicit schema/versioning).
3. Store bivalents by homolog chromosome IDs and resolve them through the canonical chromosome map, avoiding duplicate mutable object graphs.
4. Restore all continuation state atomically: clocks, phase progress, transition flags, scenario state, event history, PRNG state, and snapshot branch/version.
5. Replace fixed crossover placement with a documented model only if the learning objectives require stochastic recombination; cite its species/model assumptions and do not label it research-grade without validation.
6. Add state-hash replay tests before relying on seek/undo or branching what-if experiences.

## Status

Audit document only. No application source changes, issues, pull requests, tests, production builds, browser reproductions, or performance measurements were created/performed in this pass.
