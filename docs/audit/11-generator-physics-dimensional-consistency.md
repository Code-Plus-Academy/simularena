# SimulArena — Generator Physics Dimensional Consistency & Coil Fidelity Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only inspection of `SimulationEngine.ts`, `types.ts`, `ArmatureCoil.tsx`, and `RotorAssembly.tsx`. No tests, build, browser session, or measurements were run.

## Scope

This follow-up checks whether the Generator's stated SI-unit inputs, physics outputs, and 3D representation agree with each other. It prioritizes scientific trust and the user-visible link between controls, telemetry, and the rendered machine.

## Findings

| ID | Priority | Finding | Evidence | Confidence |
|---|---|---|---|
| GEN-PHYS-01 | P1 | Coil area and conductor perimeter use incompatible unexplained scale factors despite config/types and UI labels declaring width/length in meters. | Source-confirmed contract/dimensional mismatch |
| GEN-PHYS-02 | P1 | `mechanicalDrivePower` and `efficiencyPct` are computed from instantaneous phase power, while the engine separately exposes average load power, average counter-torque, and average drive torque. | Source-confirmed power/metric inconsistency |
| GEN-RENDER-01 | P1 | Physics uses up to 24 coil groups, while the renderer caps visible coil groups at 12. Controls/telemetry can therefore describe a different winding count than the scene depicts. | Source-confirmed physics/render mismatch |
| GEN-RENDER-02 | P2 | The labeled wire diameter does not match the tube radius generated from `wireGaugeMM`; the default geometry is substantially exaggerated relative to the stated dimension. | Source-confirmed scale mismatch; intent needs product clarification |

## Evidence and impact

### GEN-PHYS-01 — inconsistent geometry scaling

`GeneratorConfig` declares `coilWidth` and `coilLength` in meters, with defaults of 1.2 m and 1.8 m. The engine computes:

- `coilArea = coilWidth * coilLength * 0.04`
- `turnPerimeterM = 2 * (coilWidth + coilLength) * 0.25`

For those defaults, the declared physical area is 2.16 m², but the engine uses 0.0864 m² (25× smaller). The declared rectangular loop perimeter is 6 m, but the engine uses 1.5 m (4× smaller). These two scale factors are not consistent with one common linear unit conversion: area scaling of 0.04 implies a linear scale of 0.2, while perimeter scaling uses 0.25.

The type and UI labels call the dimensions meters; the scene uses the same width/length values and labels them in meters. If the constants are intentional pedagogical normalization, the normalization must be explicit, dimensionally coherent, and consistently applied across EMF, conductor length, resistance, and rendered dimensions. As written, the values are not SI-consistent.

### GEN-PHYS-02 — phase-dependent efficiency and mechanical input power

The engine calculates:

- `loadPower = current² * loadResistance` (instantaneous)
- `copperLoss = current² * internalResistance` (instantaneous)
- `averageLoadPower = 0.5 * peakCurrent² * loadResistance` (cycle average)
- `averageCounterTorque = 0.5 * peakEMF * peakCurrent / |omega|`
- `driveTorque = averageCounterTorque + frictionLoss / |omega|`
- `mechanicalDrivePower = loadPower + copperLoss + frictionLoss`
- `efficiencyPct = loadPower / mechanicalDrivePower * 100`

For a sinusoidal generator feeding a resistive load, instantaneous electrical power pulsates over the cycle, but cycle-average load power and cycle-average mechanical input should be stable at fixed RPM/load. The current `mechanicalDrivePower` and `efficiencyPct` vary with rotor phase and approach zero load power at an electrical zero crossing even when the generator is operating steadily. They are not valid cycle-average efficiency telemetry.

A consistent average-power contract would derive average load and copper loss from RMS/peak quantities, and ensure `mechanicalDrivePower` agrees with `driveTorque * |omega|` (including the stated friction model). Keep instantaneous power/torque as separate metrics if the teaching experience needs phase inspection.

### GEN-RENDER-01 — visible coil count does not follow physics coil count

The config comment permits `coilCount` 1–24. The engine uses `Math.max(1, coilCount)` in `totalTurns = coilTurns * effectiveCoilCount`. The renderer computes coil group angles with `Math.min(12, Math.max(1, coilCount || 1))`. Thus, for 13–24 groups, the electrical model increases series turns while the 3D scene displays no more than 12 groups. This breaks the intended control→model→visual correspondence.

Either render all configured groups with a performance-aware level of detail, or explicitly distinguish physical coil groups from the simplified visible representation and show a fidelity indicator.

### GEN-RENDER-02 — wire gauge label and tube radius differ

The coil renderer calculates:

`wireRadius = max(0.016, min(0.045, wireGaugeMM / 1000 * 8.5))`

At the default 3.5 mm input, this yields a tube radius of 0.02975 scene units (diameter 59.5 mm if scene units correspond to the labeled meters), versus a stated wire diameter of 3.5 mm. This is approximately 17× larger in diameter. The minimum radius alone also exceeds a 3.5 mm wire by over 9×.

A visual exaggeration can be useful for teaching, but it must be disclosed as not-to-scale; otherwise the wire label and scene imply conflicting physical dimensions.

## Recommended remediation

1. Define one explicit unit contract for all Generator inputs and outputs. Remove hidden geometry factors or centralize them as a documented scene-to-SI conversion.
2. Recalculate EMF, conductor length, internal resistance, power, torque and efficiency from a coherent physical model; expose simplified/normalized model assumptions in the UI.
3. Separate instantaneous telemetry from cycle-average telemetry. Add invariant tests for power balance and `P_mech_avg ≈ tau_drive_avg * omega` under the selected loss assumptions.
4. Make rendered coil-group count consistent with configured/physical coil groups, or label the visual winding as an intentionally simplified proxy.
5. Add a documented physical-scale toggle or explicit `schematic / not to scale` disclosure for wire geometry and other exaggerated parts.
6. Verify the final model against hand-calculated test cases and a domain expert before presenting it as an engineering-accurate generator.

## Acceptance tests required

- With SI dimensions, assert `coilArea = width_m * length_m` and loop length matches the defined geometry; no unexplained factors.
- For fixed RPM, B, winding and load, sample one full electrical cycle and assert cycle-average efficiency is constant within numerical tolerance.
- Assert average mechanical power matches average drive torque times angular speed, with losses accounted for exactly once.
- For each supported `coilCount`, compare the engine's effective series turns with a scene fidelity descriptor (exact, simplified, or omitted).
- Assert displayed wire gauge and physical scene dimensions agree in physical-scale mode; otherwise display a not-to-scale disclosure.
- Compare selected configurations against a hand-calculated reference case and record the expected model assumptions.

## Status

Audit document only. No Generator source changes, issues, PRs, tests, production build, browser reproductions, or performance measurements were performed in this pass.
