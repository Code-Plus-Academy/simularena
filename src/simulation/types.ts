/**
 * AC Generator 3D Educational Simulator
 * Physics and Configuration Data Types (Refined Edition)
 */

export type VisualizationMode =
  | 'basic'           // Rotor, Stator, Coil, Magnets, Rotation
  | 'magnetic'        // + Magnetic field lines, pole labels, field density
  | 'electromagnetic' // + Flux indicators, Fleming's Right-Hand Rule vectors, dPhi/dt
  | 'electrical'      // + Electron/current flow, slip rings, brushes, load bulb, galvanometer
  | 'complete';       // All educational layers enabled simultaneously

export type CollectorType = 'slipRing' | 'splitRing';

export type PoleCount = 2 | 4 | 6 | 8 | 12;

export type CurrentFlowType = 'conventional' | 'electron';

export type LabelMode = 'default' | 'inspection' | 'educational' | 'presentation' | 'debug';

export type FocusMode = 'none' | 'magnetic' | 'flux' | 'emf' | 'current' | 'torque' | 'energy';

export type VisualDetailLevel = 'simplified' | 'detailed';

export type ViewMode = 'dashboard' | 'focus' | 'fullscreen';

export type ThemeMode = 'dark' | 'light';

export type WindingPattern = 'concentrated' | 'distributed';

export type WindingDirection = 'clockwise' | 'counterClockwise';

export type EngineeringPreset =
  | 'classroom'
  | 'grid50hz'
  | 'grid60hz'
  | 'hydro50hz'
  | 'dcDynamo'
  | 'fewCoils'
  | 'manyCoils'
  | 'strongField'
  | 'weakField'
  | 'custom';

export type FieldQualityLevel = 'off' | 'simple' | 'detailed' | 'cinematic';

export type RenderQuality = 'performance' | 'balanced' | 'high' | 'ultra';

export type CameraPreset =
  | 'isometric'
  | 'front'
  | 'side'
  | 'top'
  | 'rotorCloseUp'
  | 'coilCloseUp'
  | 'collectorCloseUp'
  | 'driveCloseUp'
  | 'internalView'
  | 'fullMachine';

export type RotationDirection = 1 | -1; // 1: Clockwise, -1: Counter-Clockwise

export type CameraInteractionMode =
  | 'free'         // User freely controls pointer zoom, orbit, and pan
  | 'focus'        // Smoothly moving to focus a specific 3D component, then returns to free
  | 'inspect'      // Focuses inspected part and returns to free
  | 'section'      // Moving to inspect an axial section, then returns to free
  | 'preset'       // Moving to a standard camera angle, then returns to free
  | 'presentation';// Locked cinematic presentation

export interface SavedMachineConfig {
  id: string;
  name: string;
  timestamp: number;
  config: GeneratorConfig;
}

export interface GeneratorConfig {
  // Viewing & Theme Mode
  viewMode: ViewMode;
  theme: ThemeMode;

  // Mechanical / Rotor settings
  rotorSpeedRPM: number;         // 0 to 3000 RPM (default 600)
  rotationDirection: RotationDirection;
  isPaused: boolean;
  simSpeedMultiplier: number;    // 0.1x, 0.25x, 0.5x, 1x, 2x, 4x
  manualAngleDeg: number | null; // null if running continuously, 0-360 if scrubbing

  // Multi-Pole Configuration
  poleCount: PoleCount;          // 2, 4, 6, 8, 12 poles

  // Collector Configuration
  collectorType: CollectorType;  // 'slipRing' (AC) vs 'splitRing' (DC Commutator)

  // Armature Coil settings & Multi-Coil Winding
  coilCount: number;             // Number of distributed coil groups (1 to 24)
  coilTurns: number;             // Turns per coil (1 to 500)
  windingPattern: WindingPattern;// 'concentrated' | 'distributed'
  windingDirection: WindingDirection; // 'clockwise' | 'counterClockwise'
  coilWidth: number;             // in meters (e.g. 1.2)
  coilLength: number;            // in meters (e.g. 1.8)
  wireGaugeMM: number;           // Wire conductor diameter in mm

  // Magnetic Field settings
  magnetStrengthB: number;       // in Tesla (0.1 to 2.5 T) - Educational field model
  magnetWidth: number;           // physical width
  magnetHeight: number;          // physical height
  magnetDepth: number;           // physical depth
  airGapMM: number;              // distance between magnet pole face and rotor (mm)

  // Electrical Load circuit
  loadResistance: number;        // Ohms (e.g. 2 to 500 ohms)

  // Educational & Visual Modes
  visualizationMode: VisualizationMode;
  currentFlowType: CurrentFlowType;
  labelMode: LabelMode;
  focusMode: FocusMode;
  visualDetailLevel: VisualDetailLevel;
  fieldQualityLevel: FieldQualityLevel;
  showMagneticField: boolean;
  showCurrentFlow: boolean;
  showWaveform: boolean;
  showPoles: boolean;
  showVectors: boolean;
  showLabels: boolean;
  showHousing: boolean;
  showRotorCore: boolean;
  showShaft: boolean;
  showMagnets: boolean;
  showCoils: boolean;
  showCollector: boolean;
  showBrushes: boolean;
  showGalvanometer: boolean;
  showBulb: boolean;
  showTorqueVectors: boolean;
  showEnergyFlow: boolean;
  isXRayMode: boolean;
  explodedViewProgress: number;  // 0.0 (assembled) to 1.0 (fully exploded)
  wireframeMode: boolean;
  sectionCutPosition: number;    // 0.0 to 1.0 (1.0 = full display, < 1.0 = axial cutaway reveal)

  // Selected component for 3D inspection & section navigation
  inspectedComponent: string | null;
  activeSection: string | null;

  // Camera & view
  cameraPreset: CameraPreset;
  renderQuality: RenderQuality;

  // Information disclosure mode: simple (default, beginner) vs advanced vs expert
  uiMode: 'simple' | 'advanced' | 'expert';

  // Smart Educational View (frames rotor, increases air-gap clarity, subtle magnet transparency)
  isEducationalView: boolean;
}

export interface WaveformSample {
  time: number;                  // Simulation time in seconds
  rotorAngleDeg: number;         // Mechanical degrees 0 - 360
  electricalAngleDeg: number;    // Electrical degrees 0 - 360 (p * theta_m)
  magneticFlux: number;          // Webers (Wb)
  inducedEMF: number;            // Volts (V) - AC or Rectified DC
  terminalVoltage: number;       // Volts (V)
  current: number;               // Amperes (A)
  power: number;                 // Watts (W)
  counterTorque: number;         // Newton-meters (N·m)
}

export interface SimulationState {
  time: number;                  // Elapsed seconds
  rotorAngle: number;            // Mechanical radians [0, 2pi)
  rotorAngleDeg: number;         // Mechanical degrees [0, 360)
  angularVelocity: number;       // Mechanical rad/s (omega_m)

  // Multi-Pole Electrical Angles & Frequencies:
  polePairs: number;             // p = P / 2
  electricalAngle: number;       // Electrical radians (p * theta_m) % (2pi)
  electricalAngleDeg: number;    // Electrical degrees [0, 360)
  electricalAngularVelocity: number; // rad/s (omega_e = p * omega_m)
  electricalFrequency: number;   // Hz: f = (P * n) / 120
  period: number;                // seconds: T = 1 / f

  // Magnetic Flux: Phi = B * A * cos(theta_e)
  coilArea: number;              // m^2 (width * length)
  magneticFlux: number;          // Webers (Wb)
  peakFlux: number;              // Webers (Wb = B * A)

  // Faraday's Law: EMF = -N * dPhi/dt = N * B * A * omega_e * sin(theta_e)
  fluxChangeRate: number;        // Wb/s (dPhi/dt)
  rawInducedEMF: number;         // Instantaneous raw AC Volts
  inducedEMF: number;            // Collector output Volts (AC or rectified DC)
  peakEMF: number;               // Peak Volts (V_peak = N * B * A * omega_e)
  rmsVoltage: number;            // RMS Volts (V_rms = V_peak / sqrt(2))

  // Derived Physical Internal Resistance (Copper resistivity)
  conductorLengthTotal: number;  // meters: N * 2 * (W + L)
  wireCrossSectionAreaM2: number;// m^2: pi * (d/2)^2
  internalResistance: number;    // Ohms: rho * (L / A_wire)
  totalResistance: number;       // R_load + R_int

  // Circuit Dynamics & Terminal Voltage: V_t = EMF - I * R_int
  current: number;               // Instantaneous Amperes (I = EMF / R_total)
  peakCurrent: number;           // Peak Amperes (I_peak = V_peak / R_total)
  rmsCurrent: number;            // RMS Amperes (I_rms = I_peak / sqrt(2))
  terminalVoltage: number;       // Instantaneous terminal Volts: I * R_load
  terminalVoltagePeak: number;   // Peak terminal Volts
  terminalVoltageRMS: number;    // RMS terminal Volts
  voltageRegulationPct: number;  // (V_no_load - V_full_load) / V_full_load * 100

  // Power & Energy Balance:
  generatedPower: number;        // Instantaneous generated power: EMF * I
  loadPower: number;             // Instantaneous power dissipated in load: I^2 * R_load
  copperLoss: number;            // Instantaneous power lost in windings: I^2 * R_int
  averageLoadPower: number;      // Average power: 0.5 * I_peak^2 * R_load
  mechanicalDrivePower: number;  // Mechanical input power required (P_load + P_loss + mech_loss)
  efficiencyPct: number;         // (P_load / P_mech) * 100

  // Mechanical Torques & Lenz's Law:
  counterTorque: number;         // Opposing torque (N·m)
  averageCounterTorque: number;  // Average opposing torque (N·m)
  driveTorque: number;           // Input drive torque to sustain RPM (N·m)
  isTorqueStationary: boolean;   // true if RPM < 1

  // Direction & Operational Indicators:
  currentDirection: 1 | 0 | -1;  // For particle flow direction
  isGenerating: boolean;         // true when rotating with non-zero B and turns
  isCommutatedDC: boolean;       // true if split ring is active
  windingQualityStatus: string;  // e.g. "Exact (10 turns)" or "Optimized bundle (100 turns)"

  // Three-Phase Foundation (Analytical readiness)
  threePhaseEMF: {
    phaseA: number;
    phaseB: number;
    phaseC: number;
  };
}

export const DEFAULT_CONFIG: GeneratorConfig = {
  viewMode: 'dashboard',
  theme: 'light',

  rotorSpeedRPM: 600,
  rotationDirection: 1,
  isPaused: false,
  simSpeedMultiplier: 1.0,
  manualAngleDeg: null,

  poleCount: 2,
  collectorType: 'slipRing',

  coilCount: 1,
  coilTurns: 10,
  windingPattern: 'concentrated',
  windingDirection: 'clockwise',
  coilWidth: 1.2,
  coilLength: 1.8,
  wireGaugeMM: 3.5,

  magnetStrengthB: 1.0,
  magnetWidth: 0.85,
  magnetHeight: 1.45,
  magnetDepth: 1.35,
  airGapMM: 12.0,

  loadResistance: 50,

  visualizationMode: 'complete',
  currentFlowType: 'conventional',
  labelMode: 'default',
  focusMode: 'none',
  visualDetailLevel: 'detailed',
  fieldQualityLevel: 'detailed',
  showMagneticField: true,
  showCurrentFlow: true,
  showWaveform: true,
  showPoles: true,
  showVectors: false,
  showLabels: true,
  showHousing: false,
  showRotorCore: true,
  showShaft: true,
  showMagnets: true,
  showCoils: true,
  showCollector: true,
  showBrushes: true,
  showGalvanometer: true,
  showBulb: true,
  showTorqueVectors: false,
  showEnergyFlow: false,
  isXRayMode: false,
  explodedViewProgress: 0.0,
  wireframeMode: false,
  sectionCutPosition: 1.0,

  inspectedComponent: null,
  activeSection: null,

  cameraPreset: 'isometric',
  renderQuality: 'high',
  uiMode: 'simple',
  isEducationalView: false,
};
