# SimulArena — Biology Meiotic Anaphase State-Transition Integrity Review

**Audit date:** 2026-10-31 14:47 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static source and test inspection of `BiologicalStateEngine.ts`, `types.ts`, and `meiosis_invariant.test.ts`. No runtime/test/build/browser execution was performed.

## Summary

The Biology engine's Meiosis I and Meiosis II anaphase actions mutate the live chromosome/cohesin state, then call `transitionToPhase()`. That method unconditionally calls `initializeGenomeForPhase(newPhase)`, which clears and reconstructs chromosome and bivalent collections. Consequently, the transition can discard the homolog/sister segregation just performed by the anaphase action.

This is a **P1 scientific-state integrity issue** because phase labels, event commentary, metrics, checkpoint status, and the object graph can disagree at the exact educational moment the simulation is intended to teach.

## Finding BIO-STATE-04 — P1: Anaphase transitions discard the segregation state

### Evidence

- `BiologicalStateEngine.transitionToPhase(newPhase)` sets `currentPhase`, resets progress, calls `initializeGenomeForPhase(newPhase)`, then interpolates, records an event, and saves a snapshot.
- `initializeGenomeForPhase()` clears `chromosomes` and `bivalents` before rebuilding phase structures and evaluating SAC.
- `triggerMeiosis1Anaphase()` evaluates SAC, cleaves arm cohesin, moves maternal and paternal homolog objects toward opposite poles, preserves centromeric cohesin, records homolog disjunction, and then calls `transitionToPhase('ANAPHASE_I')`. The transition reconstructs the state, losing those poleward positions.
- The Anaphase I initializer does not use the Metaphase I attachment branch (`isMetI` is false); newly created kinetochores become `UNATTACHED`, tension is 0, and Mad2 is recruited. SAC evaluation therefore yields an unsatisfied checkpoint in the newly built Anaphase I state.
- `triggerMeiosis2Anaphase()` marks centromeric cohesin cleaved and records sister separation, then calls `transitionToPhase('ANAPHASE_II')`. The initializer sets Anaphase II metrics to n=23, 23 chromosomes, 23 chromatids, 1C, but its generic chromosome-construction loop still creates maternal and paternal homolog objects for each of the 23 pairs, each with two chromatids. It does not construct the post-separation sisters moving to opposite poles.
- `meiosis_invariant.test.ts` checks metric values and cohesin flags after the transition, but not the object graph, pole assignment, attachment semantics, or phase/SAC consistency.

## Scientific and learner impact

Meiosis I is reductional: homologous chromosomes disjoin while sister chromatids remain joined at centromeres. Meiosis II is equational: sister chromatids separate. The current transition path can emit these event claims and then replace the segregated state with a fresh non-segregated structure.

The timeline, checkpoint HUD, event commentary, chromosome metrics, and 3D scene may therefore contradict one another. This is not just a rendering glitch; the rendered geometry is downstream of the state that has been rebuilt incorrectly.

This finding is distinct from issue [#37](https://github.com/Code-Plus-Academy/simularena/issues/37), which addresses whether SAC is applicable/active in a phase. This review concerns loss of the completed segregation transition itself.

## Recommended remediation

1. Make phase entry a state-preserving transition: apply a phase-specific transform to the current canonical state, or derive the next state from the prior snapshot plus the event.
2. Avoid calling a destructive canonical initializer after mutating the live state. Keep direct phase navigation initialization separate from sequential event-driven progression.
3. Model pole assignment and attachment type explicitly for homolog disjunction and sister separation.
4. Keep metrics, chromosome objects, cohesin flags, kinetochore state, SAC state, event history, and rendered state in one atomic transition.
5. Do not allow a phase/event label to claim completion when the canonical post-event invariants have not been satisfied.

## Acceptance criteria

- [ ] After Anaphase I, homologs occupy opposite poles; sister chromatids remain joined at centromeres; the cell-level metrics remain 2n=46 chromosomes, 92 chromatids, 4C before cytokinesis.
- [ ] After Anaphase II, sister chromatids occupy opposite poles and are represented as single-chromatid chromosomes; each haploid product is consistent with n=23 chromosomes, 23 chromatids, 1C.
- [ ] Anaphase state does not reinitialize away the segregation event.
- [ ] Attachment type, target pole, tension, Mad2/SAC, and cohesin protection/cleavage are coherent with the modeled phase and division.
- [ ] Unit tests assert post-transition object counts, pole assignment, sister/homolog relationships, cohesin state, and checkpoint state—not only metric fields.
- [ ] Browser acceptance verifies that event commentary, HUD, timeline, and rendered chromosome geometry agree in both anaphases.
- [ ] Scientific reviewer confirms the simplified representation and terminology before release.

## Repository impact

- GitHub issue [#42](https://github.com/Code-Plus-Academy/simularena/issues/42) records the source evidence and acceptance criteria.
- This audit document is documentation only.
- No application source, tests, or CI workflow was changed.
- No test, production build, browser E2E, screenshot reproduction, performance profiling, or expert scientific review was run.

## Audit context and next priority

Keep UI/rendering acceptance first, but treat this as a blocking state-integrity defect before visual polish is declared complete: a high-fidelity scene can still teach the wrong event if the engine reconstructs the wrong chromosome state. Next, validate the full path from user action → engine transition → metrics/checkpoint → HUD/timeline → rendered geometry for Meiosis I and II, then resume responsive UI and rendering acceptance.
