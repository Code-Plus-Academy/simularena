# SimulArena — Generator Torque-Vector Direction Review

**Audit date:** 2026-10-30 22:48 IST  
**Reviewed application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** GitHub source inspection of `TorqueVisualizer.tsx`, `SimulationEngine.ts`, `ControlPanel.tsx`, and `types.ts`. No local checkout, runtime, tests, browser E2E, production build, scientific expert review, or GPU profiling was performed.

## Scope

Review whether the Generator's drive-torque and Lenz counter-torque vectors communicate the correct direction under both clockwise and counter-clockwise operating configurations.

## Finding

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| GEN-TORQUE-VECTOR-01 | P1 | Torque-vector arrows are fixed in world orientation and do not respond to the selected rotor direction. | Source-confirmed configuration/render mismatch |

## Evidence

- [`ControlPanel.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/components/ui/ControlPanel.tsx) exposes a rotation-direction control that switches `config.rotationDirection` between `1` and `-1`.
- [`SimulationEngine.ts`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/simulation/SimulationEngine.ts) uses the signed direction in `effectiveRPM`, `omegaMech`, and `omegaElec`. The state therefore distinguishes the selected direction.
- [`TorqueVisualizer.tsx`](https://github.com/Code-Plus-Academy/simularena/blob/46aab71f131db75eb59c879943546134ae00856a/src/components/3d/TorqueVisualizer.tsx) constructs the green drive-torque and red counter-torque torus segments/arrowheads with static rotations and positions. It does not read `rotationDirection` or signed angular velocity. Its `useFrame` callback only hides the counter-torque when stationary and scales it using scalar magnitude.
- The component labels the green vector as “Drive Torque (Prime Mover)” and the red vector as “Lenz Counter-Torque (Load Opposing)”, so their visual directions carry physical meaning rather than being decorative.

## Learner-facing impact

When the rotor direction is reversed, the rotor animation and electrical phase/current may reverse while both torque arrows remain oriented as before. The scene then contradicts the selected operating state and can misteach the direction of applied torque and electromagnetic counter-torque.

This finding concerns vector direction in the visualization. It does not establish that the scalar torque magnitudes or all underlying electromagnetic equations are incorrect.

## Required resolution

- Derive vector orientation from the authoritative signed rotor/angular-velocity state and a documented sign convention.
- Drive torque should point in the direction required to sustain the selected rotation; Lenz counter-torque should oppose it.
- Hide or clearly represent vectors at zero RPM/stationary state rather than implying active torque without motion.
- Keep arrow direction, labels, and magnitude readouts coherent with the same state.
- Rendering-quality changes must not alter simulation state or exported data.

## Acceptance criteria

- [ ] Deterministic tests cover clockwise, counter-clockwise, zero-RPM, and loaded/unloaded states.
- [ ] Reversing rotor direction reverses the torque-vector orientations consistently.
- [ ] Lenz counter-torque always opposes the selected rotation under the documented convention.
- [ ] Stationary/manual-angle states do not display misleading torque vectors.
- [ ] Browser E2E verifies the rotation-direction control, rotor, vectors, and telemetry together.
- [ ] Any remaining schematic assumptions are labeled explicitly.

## Recommended sequence

1. Establish the mechanical torque sign convention and distinguish vector direction from scalar magnitude.
2. Update the torque visualizer to derive orientation from the canonical engine state.
3. Add deterministic tests for both rotation directions and stationary states.
4. Run browser visual acceptance for vector orientation and labels.
5. Include the torque layer in the broader rendering-performance review without changing physics.

## Related

- [#24 — Manual rotor-angle state semantics](https://github.com/Code-Plus-Academy/simularena/issues/24)
- [#28 — Mechanical vs. electrical phase-jump explanations](https://github.com/Code-Plus-Academy/simularena/issues/28)
- [#30 — Energy-flow animation state coherence](https://github.com/Code-Plus-Academy/simularena/issues/30)
- [#9 — Render failure recovery and adaptive graphics quality](https://github.com/Code-Plus-Academy/simularena/issues/9)

## Status

Audit artifact only. No application source, tests, workflow, or PR files were changed. [Issue #31](https://github.com/Code-Plus-Academy/simularena/issues/31) tracks the finding. Runtime reproduction, browser visual acceptance, and GPU profiling remain pending.
