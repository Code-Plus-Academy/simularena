# SimulArena — Biology SAC Applicability & HUD Semantics Review

**Audit date:** 2026-10-31 04:47 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static source inspection of the Biology HUD, phase initialization, and SAC evaluator. No application runtime, tests, production build, browser E2E, screenshot, or expert review was performed.

## Summary

The Biology HUD renders the Spindle Assembly Checkpoint (SAC) as a binary `SATISFIED`/`WAIT` badge in every phase. The engine computes attachment/tension readiness but does not model whether SAC surveillance is currently active. Consequently, the initial mitotic G2 state is presented as an active wait-anaphase signal, although SAC surveillance is associated with spindle assembly and unattached kinetochores during prometaphase/metaphase.

## Finding

### BIO-HUD-SAC-01 — P2: SAC applicability is conflated with checkpoint satisfaction

**Evidence:**

- `bio/MITOSIS-/components/MitosisHUD.tsx` lines 223–230 render the badge unconditionally. Any unsatisfied snapshot produces a red pulsing `SAC: WAIT`.
- `bio/MITOSIS-/core/BiologicalStateEngine.ts` lines 233–294 initialize the genome for each phase and call `evaluateSAC()`.
- `initMitosisPhase()` lines 442–445 initialize kinetochores as `UNATTACHED` with Mad2 `RECRUITED` for every phase except `METAPHASE`.
- `evaluateSAC()` lines 2170–2181 set `mad2ActiveSignaling` and `mccActive` from `!allAttachedAndTense`, without checking current process or phase applicability.

For the default `MITOSIS / INTERPHASE_G2` state, this yields `SAC: WAIT` and active checkpoint signaling. The HUD turns a pre-checkpoint/non-surveillance state into a visible warning. The issue is tracked in [#37](https://github.com/Code-Plus-Academy/simularena/issues/37).

## Learner impact

Learners can interpret “kinetochores not attached yet” as “an active SAC is blocking anaphase.” The same binary label is also insufficient for Oogenesis Metaphase II arrest: SAC can be satisfied while CSF/Emi2 keeps APC/C inhibited. The engine contains this distinction (`apcBlockedByCSF`), but the HUD badge does not explain it.

## Recommended remediation

1. Add a canonical checkpoint applicability/activity state, separate from satisfaction.
2. Define the phase/process windows where SAC surveillance is active; use domain-reviewed semantics for meiosis and oogenesis.
3. Keep attachment/tension metrics observable outside the checkpoint window without asserting active MCC/Mad2 signaling.
4. Render a contextual HUD state (`inactive/not applicable`, `WAIT`, `SATISFIED`) and avoid a warning pulse when inactive.
5. Show SAC satisfaction and APC/C activation/inhibition as separate states, including CSF/Emi2 arrest.
6. Add deterministic phase-matrix tests and browser acceptance.

## Repository impact

Issue #37 and this audit document only. No application source changes, tests, production build, browser E2E, screenshot, or expert scientific review were performed.