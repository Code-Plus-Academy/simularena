# SimulArena — Generator Electrical vs Mechanical Phase-Jump Review

**Audit date:** 2026-10-30 19:51 IST  
**Reviewed application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** GitHub source inspection. No local checkout, runtime, tests, browser E2E, production build, scientific expert review, or GPU profiling was performed.

## Scope

Review the AC Generator's phase-jump educational interaction and ensure its callouts, rotor-angle controls, electrical-angle waveform marker, and pole-count configuration describe the same physical state.

## Finding

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| GEN-PHASE-01 | P1 | Fixed electrical-phase explanations are selected using a mechanical rotor-angle input; the mapping is only correct for a 2-pole machine. | Source-confirmed |

## GEN-PHASE-01 — Phase jump explanations are not pole-aware

### Evidence

- [`LiveWaveform.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/components/ui/LiveWaveform.tsx) defines fixed explanations for 0°, 90°, 180°, 270°, and 360°. The 90° entry describes positive peak generation at +ℰmax; the 360° entry calls the target one complete electrical cycle.
- The phase-jump buttons call `handleSelectPhase(deg)`, which calls `setManualAngle(deg)` and separately selects the hardcoded explanation.
- [`SimulationContext.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/context/SimulationContext.tsx) assigns `manualAngleDeg: deg` directly. The engine treats this as mechanical rotor angle.
- [`SimulationEngine.ts`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/simulation/SimulationEngine.ts) calculates electrical angle as `θe = (P / 2) × θm mod 360°`.
- [`types.ts`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/simulation/types.ts) permits 2-, 4-, 6-, 8-, and 12-pole configurations. `poleCount` is read in `LiveWaveform` but is not used to convert the phase-jump target.

### Example

For a 4-pole generator, selecting the 90° jump sets 90° mechanical, which yields 180° electrical. The displayed explanation still says the rotor is at the 90° electrical positive-peak point. For 6 poles, 90° mechanical maps to 270° electrical. A full 360° mechanical revolution represents P/2 electrical cycles: two cycles for 4 poles and six for 12 poles—not one electrical cycle for all configurations.

The waveform marker is derived from the engine's electrical angle, while the explanatory drawer is chosen from the raw button value. They can therefore disagree for valid multi-pole configurations.

### Learner-facing impact

The simulator can teach the wrong EMF phase, peak polarity, or cycle count when a learner changes pole count. This is a scientific correctness defect in a core interactive explanation, not merely a missing label.

## Required resolution

- Make mechanical angle (θm) and electrical angle (θe) explicit in control labels, waveform markers, and callouts.
- Either convert electrical phase-jump targets into mechanical rotor angles using pole pairs, or define the controls as mechanical-angle targets and derive the explanation from the actual engine state.
- Bind the explanatory callout to the resulting engine state instead of selecting it independently from a fixed dictionary.
- Make the “cycles per revolution” explanation depend on pole count; label electrical cycle and mechanical revolution distinctly.
- Add deterministic tests for 2-, 4-, 6-, 8-, and 12-pole configurations at 0°, 90°, 180°, 270°, and 360° targets.
- Browser E2E must assert selected target, mechanical angle, electrical angle, waveform marker, and explanation are coherent.

## Related issue

- [#28](https://github.com/Code-Plus-Academy/simularena/issues/28) — tracking issue for GEN-PHASE-01.

## Recommended sequence

1. Decide whether phase-jump controls target mechanical or electrical angle.
2. Implement the conversion/state-derived callout contract.
3. Add unit and deterministic engine tests across all supported pole counts.
4. Add browser acceptance for the phase marker and explanation at each target.
5. Recheck other pole-dependent educational formulas and labels after this fix.

## Status

Audit artifact only. No application source, tests, workflow, or PR files were changed. The angle mapping defect is source-confirmed; its learner-visible rendering should be validated in the browser.
