/**
 * AC Generator 3D Educational Simulator
 * Real-time Mathematical Simulation Engine (Refined Laboratory Edition)
 * 
 * Implements:
 * - Multi-Pole kinematics & electrical frequency: f = (P * n) / 120
 * - Faraday-Lenz Law: EMF(t) = -N * (dPhi/dt) = N * B * A * omega_e * sin(theta_e)
 * - Collector transformation: Slip Ring (AC) vs Split-Ring Commutator (rectified DC)
 * - Physical internal copper resistance: R_int = rho * (L / A_wire)
 * - Terminal voltage & voltage regulation: V_t = EMF - I * R_int
 * - Lenz's Law counter-torque & energy conservation with safe zero-RPM handling
 * - Single authoritative physics state decoupled from React re-renders.
 */

import { GeneratorConfig, SimulationState, WaveformSample, DEFAULT_CONFIG } from './types';

export type StateListener = (state: SimulationState) => void;

export class SimulationEngine {
  private config: GeneratorConfig;
  private state: SimulationState;
  private listeners: Set<StateListener> = new Set();
  private lastUpdateTime: number = 0;
  private updateThrottleMs: number = 33; // ~30 FPS for React UI updates

  // Waveform ring buffer for live oscilloscope
  private readonly maxSamples: number = 720;
  private waveformBuffer: WaveformSample[] = [];

  constructor(initialConfig: Partial<GeneratorConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...initialConfig };
    this.state = this.calculateState(0, 0);
  }

  public getConfig(): GeneratorConfig {
    return this.config;
  }

  public setConfig(newConfig: Partial<GeneratorConfig>): void {
    this.config = { ...this.config, ...newConfig };
    // Immediately recalculate static properties
    this.state = this.calculateState(this.state.time, this.state.rotorAngle);
    this.notifyListeners();
  }

  public getState(): SimulationState {
    return this.state;
  }

  public getWaveformHistory(): WaveformSample[] {
    return this.waveformBuffer;
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    // Initial call
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  /**
   * Primary time-stepping function called by R3F useFrame at 60 FPS
   * @param deltaSeconds Frame elapsed time in seconds
   */
  public step(deltaSeconds: number): SimulationState {
    const { isPaused, simSpeedMultiplier, rotorSpeedRPM, rotationDirection, manualAngleDeg } = this.config;

    let newAngle = this.state.rotorAngle;
    let newTime = this.state.time;

    if (manualAngleDeg !== null) {
      // Manual scrubbing / step jog mode
      newAngle = ((manualAngleDeg % 360) * Math.PI) / 180;
      if (newAngle < 0) newAngle += 2 * Math.PI;
    } else if (!isPaused && rotorSpeedRPM > 0) {
      const effectiveRPM = rotorSpeedRPM * simSpeedMultiplier * rotationDirection;
      const omega = (effectiveRPM * 2 * Math.PI) / 60; // rad/s mechanical
      newAngle = (this.state.rotorAngle + omega * deltaSeconds) % (2 * Math.PI);
      if (newAngle < 0) newAngle += 2 * Math.PI;
      newTime += deltaSeconds * simSpeedMultiplier;
    }

    this.state = this.calculateState(newTime, newAngle);

    // Record sample into rolling waveform buffer
    this.recordWaveformSample(this.state);

    // Throttled notification for React UI to prevent frame drop
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastUpdateTime >= this.updateThrottleMs) {
      this.lastUpdateTime = now;
      this.notifyListeners();
    }

    return this.state;
  }

  /**
   * Step rotor manually by a delta in degrees (e.g. +1, -1, +15, -15)
   */
  public stepManualAngle(deltaDeg: number): void {
    const currentDeg = this.config.manualAngleDeg !== null
      ? this.config.manualAngleDeg
      : this.state.rotorAngleDeg;
    let targetDeg = (currentDeg + deltaDeg) % 360;
    if (targetDeg < 0) targetDeg += 360;

    this.setConfig({
      isPaused: true,
      manualAngleDeg: Math.round(targetDeg * 10) / 10,
    });
  }

  /**
   * Reset simulation time and waveform buffer
   */
  public reset(): void {
    this.waveformBuffer = [];
    this.state = this.calculateState(0, 0);
    this.notifyListeners();
  }

  /**
   * Generate downloadable CSV dataset of simulation history
   */
  public exportSimulationCSV(): string {
    const headers = [
      'Time_s',
      'Mechanical_Angle_deg',
      'Electrical_Angle_deg',
      'Magnetic_Flux_Wb',
      'Induced_EMF_V',
      'Terminal_Voltage_V',
      'Load_Current_A',
      'Electrical_Power_W',
      'Counter_Torque_Nm',
    ];

    const rows = this.waveformBuffer.map((s) => [
      s.time.toFixed(4),
      s.rotorAngleDeg.toFixed(2),
      s.electricalAngleDeg.toFixed(2),
      s.magneticFlux.toExponential(4),
      s.inducedEMF.toFixed(3),
      s.terminalVoltage.toFixed(3),
      s.current.toFixed(4),
      s.power.toFixed(3),
      s.counterTorque.toFixed(4),
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  /**
   * Core electromagnetic & mechanical equations
   */
  private calculateState(time: number, rotorAngle: number): SimulationState {
    const {
      rotorSpeedRPM,
      rotationDirection,
      poleCount,
      collectorType,
      coilTurns,
      coilWidth,
      coilLength,
      wireGaugeMM,
      magnetStrengthB,
      loadResistance,
      manualAngleDeg,
      isPaused,
    } = this.config;

    // 1. Mechanical Kinematics
    const isStationary = (manualAngleDeg === null && isPaused) || rotorSpeedRPM === 0;
    const omegaMagnitude = (rotorSpeedRPM * 2 * Math.PI) / 60; // rad/s
    const omegaMech = isStationary ? 0 : omegaMagnitude * rotationDirection;

    // 2. Multi-Pole Relationships: f = (P * n) / 120
    const polePairs = poleCount / 2; // p
    const electricalFrequency = isStationary ? 0 : (poleCount * Math.abs(rotorSpeedRPM)) / 120; // Hz
    const period = electricalFrequency > 0 ? 1 / electricalFrequency : 0;
    const omegaElec = polePairs * omegaMech; // electrical rad/s

    // Electrical Angle: theta_e = (p * theta_m) % (2pi)
    const electricalAngle = (polePairs * rotorAngle) % (2 * Math.PI);
    const electricalAngleDeg = ((electricalAngle * 180) / Math.PI) % 360;
    const rotorAngleDeg = ((rotorAngle * 180) / Math.PI) % 360;

    // 3. Coil Geometry & Magnetic Flux
    const coilArea = coilWidth * coilLength * 0.04; // m^2 normalized
    const peakFlux = magnetStrengthB * coilArea; // Webers (Wb = B * A)
    const magneticFlux = peakFlux * Math.cos(electricalAngle);

    // Rate of change of flux: dPhi/dt = -B * A * omega_e * sin(theta_e)
    const fluxChangeRate = -peakFlux * omegaElec * Math.sin(electricalAngle);

    // 4. Faraday's Law Induced EMF
    // Total series participating turns: N_total = coilCount * coilTurns
    const effectiveCoilCount = Math.max(1, this.config.coilCount || 1);
    const windingDistributionFactor = this.config.windingPattern === 'distributed' && effectiveCoilCount > 1 ? 0.95 : 1.0;
    const totalTurns = coilTurns * effectiveCoilCount;

    // Raw alternating induced EMF: E = -N_eff * dPhi/dt
    const peakEMF = totalTurns * windingDistributionFactor * peakFlux * Math.abs(omegaElec);
    const rawInducedEMF = totalTurns * windingDistributionFactor * (-fluxChangeRate); // Raw AC (sinusoidal)

    // Collector Rectification: Slip Ring (AC) vs Split Ring Commutator (Pulsating DC)
    const isCommutatedDC = collectorType === 'splitRing';
    const inducedEMF = isCommutatedDC ? Math.abs(rawInducedEMF) : rawInducedEMF;
    const rmsVoltage = peakEMF / Math.SQRT2;

    // 5. Physical Internal Resistance (Copper resistivity: rho = 1.68e-8 Ohm*m)
    const wireRadiusM = (wireGaugeMM * 1e-3) / 2;
    const wireCrossSectionAreaM2 = Math.PI * Math.pow(wireRadiusM, 2);
    const turnPerimeterM = 2 * (coilWidth + coilLength) * 0.25;
    const conductorLengthTotal = totalTurns * turnPerimeterM;
    const rhoCopper = 1.68e-8;
    // Internal resistance in Ohms (scaled to fractional ohm range 0.05 to ~3 Ohm)
    const rawRInt = (rhoCopper * conductorLengthTotal) / Math.max(1e-7, wireCrossSectionAreaM2);
    const internalResistance = Math.max(0.02, rawRInt * 80);
    const totalResistance = Math.max(0.05, loadResistance + internalResistance);

    // 6. Circuit Dynamics & Terminal Voltage: V_t = EMF - I * R_int = I * R_load
    const peakCurrent = peakEMF / totalResistance;
    const current = inducedEMF / totalResistance;
    const rmsCurrent = peakCurrent / Math.SQRT2;

    const terminalVoltage = current * loadResistance;
    const terminalVoltagePeak = peakCurrent * loadResistance;
    const terminalVoltageRMS = rmsCurrent * loadResistance;
    const voltageRegulationPct = (internalResistance / Math.max(0.1, loadResistance)) * 100;

    // 7. Power & Energy Accounting
    const generatedPower = inducedEMF * current; // W
    const loadPower = Math.pow(current, 2) * loadResistance; // W
    const copperLoss = Math.pow(current, 2) * internalResistance; // W
    const averageLoadPower = 0.5 * Math.pow(peakCurrent, 2) * loadResistance;

    // Mechanical friction/windage loss: ~4% of peak power + speed damping
    const mechanicalFrictionLoss = 0.04 * (peakEMF * peakCurrent) + 0.05 * Math.abs(omegaMech);
    const mechanicalDrivePower = loadPower + copperLoss + mechanicalFrictionLoss;
    const efficiencyPct = mechanicalDrivePower > 0
      ? Math.min(98, Math.max(0, (loadPower / mechanicalDrivePower) * 100))
      : 0;

    // 8. Lenz's Law & Counter-Torque (Division-by-zero protected)
    const isTorqueStationary = Math.abs(omegaMech) < 0.05;
    let counterTorque = 0;
    let averageCounterTorque = 0;
    let driveTorque = 0;

    if (!isTorqueStationary) {
      // Instantaneous counter-torque: tau = P_gen / omega_m = N * B * A * p * I * sin(theta_e)
      counterTorque = generatedPower / Math.abs(omegaMech);
      averageCounterTorque = (0.5 * peakEMF * peakCurrent) / Math.abs(omegaMech);
      driveTorque = averageCounterTorque + (mechanicalFrictionLoss / Math.abs(omegaMech));
    }

    // Direction flag for visual electrons / current markers
    let currentDirection: 1 | 0 | -1 = 0;
    if (Math.abs(current) > 1e-4) {
      if (isCommutatedDC) {
        currentDirection = 1; // Always positive external flow in DC
      } else {
        currentDirection = current > 0 ? 1 : -1;
      }
    }

    // Winding Visualization Quality status
    let windingQualityStatus = `Exact turns (${coilTurns})`;
    if (coilTurns > 60) {
      windingQualityStatus = `Optimized industrial bundle (${coilTurns} turns)`;
    } else if (coilTurns > 20) {
      windingQualityStatus = `Multi-strand layered bundle (${coilTurns} turns)`;
    }

    // 9. Three-Phase Foundation (Analytical readiness: 0, 120, 240 deg)
    const phaseA = peakEMF * Math.sin(electricalAngle);
    const phaseB = peakEMF * Math.sin(electricalAngle - (2 * Math.PI) / 3);
    const phaseC = peakEMF * Math.sin(electricalAngle - (4 * Math.PI) / 3);

    return {
      time,
      rotorAngle,
      rotorAngleDeg,
      angularVelocity: omegaMech,

      polePairs,
      electricalAngle,
      electricalAngleDeg,
      electricalAngularVelocity: omegaElec,
      electricalFrequency,
      period,

      coilArea,
      magneticFlux,
      peakFlux,
      fluxChangeRate,
      rawInducedEMF,
      inducedEMF,
      peakEMF,
      rmsVoltage,

      conductorLengthTotal,
      wireCrossSectionAreaM2,
      internalResistance,
      totalResistance,

      current,
      peakCurrent,
      rmsCurrent,
      terminalVoltage,
      terminalVoltagePeak,
      terminalVoltageRMS,
      voltageRegulationPct,

      generatedPower,
      loadPower,
      copperLoss,
      averageLoadPower,
      mechanicalDrivePower,
      efficiencyPct,

      counterTorque,
      averageCounterTorque,
      driveTorque,
      isTorqueStationary,

      currentDirection,
      isGenerating: !isStationary && coilTurns > 0 && magnetStrengthB > 0,
      isCommutatedDC,
      windingQualityStatus,

      threePhaseEMF: { phaseA, phaseB, phaseC },
    };
  }

  private recordWaveformSample(state: SimulationState): void {
    const sample: WaveformSample = {
      time: state.time,
      rotorAngleDeg: state.rotorAngleDeg,
      electricalAngleDeg: state.electricalAngleDeg,
      magneticFlux: state.magneticFlux,
      inducedEMF: state.inducedEMF,
      terminalVoltage: state.terminalVoltage,
      current: state.current,
      power: state.loadPower,
      counterTorque: state.counterTorque,
    };

    this.waveformBuffer.push(sample);
    if (this.waveformBuffer.length > this.maxSamples) {
      this.waveformBuffer.shift();
    }
  }

  private notifyListeners(): void {
    for (const listener of this.listeners) {
      try {
        listener(this.state);
      } catch (err) {
        console.error('Error in simulation state listener:', err);
      }
    }
  }
}
