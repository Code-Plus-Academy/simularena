'use client';

import React, { createContext, useContext, useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { SimulationEngine } from '../simulation/SimulationEngine';
import {
  GeneratorConfig,
  SimulationState,
  DEFAULT_CONFIG,
  VisualizationMode,
  CameraPreset,
  CollectorType,
  PoleCount,
  CurrentFlowType,
  LabelMode,
  FocusMode,
  VisualDetailLevel,
  FieldQualityLevel,
  EngineeringPreset,
  ViewMode,
  ThemeMode,
  SavedMachineConfig,
} from '../simulation/types';

interface SimulationContextValue {
  engine: SimulationEngine;
  config: GeneratorConfig;
  state: SimulationState;
  activePreset: EngineeringPreset;
  isCustomConfig: boolean;
  customConfigName: string;
  savedConfigs: SavedMachineConfig[];
  saveCurrentConfig: (name: string) => void;
  loadSavedConfig: (id: string) => void;
  deleteSavedConfig: (id: string) => void;
  resetCustomLab: () => void;
  pendingPresetToLoad: EngineeringPreset | null;
  requestLoadPreset: (preset: EngineeringPreset) => void;
  confirmLoadPreset: () => void;
  cancelLoadPreset: () => void;
  viewMode: ViewMode;
  theme: ThemeMode;
  isCinematicActive: boolean;
  cinematicStep: number;
  cinematicMessage: string;
  isPresentationMode: boolean;
  setConfig: (update: Partial<GeneratorConfig>) => void;
  togglePause: () => void;
  setRPM: (rpm: number) => void;
  setTurns: (turns: number) => void;
  setMagnetStrength: (b: number) => void;
  setLoadResistance: (r: number) => void;
  setVisualizationMode: (mode: VisualizationMode) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setExplodedProgress: (val: number) => void;
  setManualAngle: (deg: number | null) => void;
  stepManualAngle: (deltaDeg: number) => void;
  setCollectorType: (type: CollectorType) => void;
  setPoleCount: (poles: PoleCount) => void;
  setCurrentFlowType: (type: CurrentFlowType) => void;
  setLabelMode: (mode: LabelMode) => void;
  setFocusMode: (mode: FocusMode) => void;
  setVisualDetailLevel: (level: VisualDetailLevel) => void;
  setFieldQualityLevel: (level: FieldQualityLevel) => void;
  setInspectedComponent: (id: string | null) => void;
  applyEngineeringPreset: (preset: EngineeringPreset) => void;
  togglePresentationMode: () => void;
  resetSimulation: () => void;
  startCinematicTour: () => void;
  stopCinematicTour: () => void;
  exportCSV: () => void;
  setUiMode: (mode: 'simple' | 'advanced' | 'expert') => void;
  setViewMode: (mode: 'dashboard' | 'focus' | 'fullscreen') => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  setCoilCount: (count: number) => void;
  setWindingPattern: (pattern: 'concentrated' | 'distributed') => void;
  setWindingDirection: (dir: 'clockwise' | 'counterClockwise') => void;
  setActiveSection: (section: string | null) => void;
  setSectionCutPosition: (pos: number) => void;
  isOscilloscopeExpanded: boolean;
  setIsOscilloscopeExpanded: (expanded: boolean) => void;
  resetCameraView: () => void;
  focusComponent: (id: string, section?: string) => void;
}

const SimulationContext = createContext<SimulationContextValue | null>(null);

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const engineRef = useRef<SimulationEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new SimulationEngine();
  }
  const engine = engineRef.current;

  const [config, setConfigState] = useState<GeneratorConfig>(() => engine.getConfig());
  const [state, setState] = useState<SimulationState>(() => engine.getState());
  const [activePreset, setActivePreset] = useState<EngineeringPreset>('classroom');
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);
  const [isOscilloscopeExpanded, setIsOscilloscopeExpanded] = useState<boolean>(false);

  // Custom Laboratory State & Persistence
  const [customConfigName, setCustomConfigName] = useState<string>('Classroom Benchmark');
  const [savedConfigs, setSavedConfigs] = useState<SavedMachineConfig[]>([]);
  const [pendingPresetToLoad, setPendingPresetToLoad] = useState<EngineeringPreset | null>(null);

  // Initialize saved configs from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('ac_gen_saved_configs_v1');
        if (stored) setSavedConfigs(JSON.parse(stored));
      } catch (e) {
        // Ignore JSON error
      }
    }
  }, []);

  const isCustomConfig = activePreset === 'custom';

  // Cinematic sequence state
  const [isCinematicActive, setIsCinematicActive] = useState<boolean>(false);
  const [cinematicStep, setCinematicStep] = useState<number>(0);
  const [cinematicMessage, setCinematicMessage] = useState<string>('');
  const cinematicTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Subscribe to throttled state updates for UI displays
  useEffect(() => {
    const unsubscribe = engine.subscribe((newState) => {
      setState(newState);
      setConfigState(engine.getConfig());
    });
    return () => unsubscribe();
  }, [engine]);

  const setConfig = useCallback((update: Partial<GeneratorConfig>) => {
    engine.setConfig(update);
    setConfigState(engine.getConfig());
    // If user changed parameters manually, set preset to custom
    if (!update.collectorType && !update.poleCount && !update.rotorSpeedRPM) {
      // Minor change
    }
  }, [engine]);

  const togglePause = useCallback(() => {
    setConfig({ isPaused: !engine.getConfig().isPaused });
  }, [engine, setConfig]);

  const markCustomMode = useCallback(() => {
    setActivePreset('custom');
    setCustomConfigName((prev) => (prev.startsWith('Custom') ? prev : 'Custom Configuration'));
  }, []);

  const setRPM = useCallback((rpm: number) => {
    markCustomMode();
    setConfig({ rotorSpeedRPM: rpm, manualAngleDeg: null });
  }, [setConfig, markCustomMode]);

  const setTurns = useCallback((turns: number) => {
    markCustomMode();
    setConfig({ coilTurns: Math.max(1, turns) });
  }, [setConfig, markCustomMode]);

  const setMagnetStrength = useCallback((b: number) => {
    markCustomMode();
    setConfig({ magnetStrengthB: Math.max(0.1, b) });
  }, [setConfig, markCustomMode]);

  const setLoadResistance = useCallback((r: number) => {
    markCustomMode();
    setConfig({ loadResistance: Math.max(0.5, r) });
  }, [setConfig, markCustomMode]);

  const setVisualizationMode = useCallback((mode: VisualizationMode) => {
    const showMag = mode === 'magnetic' || mode === 'electromagnetic' || mode === 'complete';
    const showCurr = mode === 'electrical' || mode === 'complete';
    const showVec = mode === 'electromagnetic' || mode === 'complete';
    setConfig({
      visualizationMode: mode,
      showMagneticField: showMag,
      showCurrentFlow: showCurr,
      showVectors: showVec,
    });
  }, [setConfig]);

  const setCameraPreset = useCallback((preset: CameraPreset) => {
    setConfig({ cameraPreset: preset });
  }, [setConfig]);

  const setExplodedProgress = useCallback((val: number) => {
    setConfig({ explodedViewProgress: Math.min(1, Math.max(0, val)) });
  }, [setConfig]);

  const setManualAngle = useCallback((deg: number | null) => {
    setConfig({ manualAngleDeg: deg });
  }, [setConfig]);

  const stepManualAngle = useCallback((deltaDeg: number) => {
    engine.stepManualAngle(deltaDeg);
    setConfigState(engine.getConfig());
    setState(engine.getState());
  }, [engine]);

  const setCollectorType = useCallback((type: CollectorType) => {
    markCustomMode();
    setConfig({ collectorType: type });
  }, [setConfig, markCustomMode]);

  const setPoleCount = useCallback((poles: PoleCount) => {
    markCustomMode();
    setConfig({ poleCount: poles });
  }, [setConfig, markCustomMode]);

  const setCurrentFlowType = useCallback((type: CurrentFlowType) => {
    setConfig({ currentFlowType: type });
  }, [setConfig]);

  const setLabelMode = useCallback((mode: LabelMode) => {
    setConfig({ labelMode: mode, showLabels: mode !== 'presentation' });
  }, [setConfig]);

  const setFocusMode = useCallback((mode: FocusMode) => {
    setConfig({ focusMode: mode });
  }, [setConfig]);

  const setVisualDetailLevel = useCallback((level: VisualDetailLevel) => {
    setConfig({ visualDetailLevel: level });
  }, [setConfig]);

  const setFieldQualityLevel = useCallback((level: FieldQualityLevel) => {
    setConfig({ fieldQualityLevel: level, showMagneticField: level !== 'off' });
  }, [setConfig]);

  const setInspectedComponent = useCallback((id: string | null) => {
    setConfig({ inspectedComponent: id });
  }, [setConfig]);

  const togglePresentationMode = useCallback(() => {
    setIsPresentationMode((prev) => {
      const next = !prev;
      setConfig({
        labelMode: next ? 'presentation' : 'default',
        showLabels: !next,
      });
      return next;
    });
  }, [setConfig]);

  const applyEngineeringPreset = useCallback((preset: EngineeringPreset) => {
    setActivePreset(preset);
    setPendingPresetToLoad(null);
    let displayName = 'Classroom Benchmark';
    switch (preset) {
      case 'classroom':
        displayName = 'Classroom Benchmark';
        setConfig({
          poleCount: 2,
          rotorSpeedRPM: 600,
          coilTurns: 10,
          coilCount: 1,
          magnetStrengthB: 1.0,
          windingPattern: 'concentrated',
          windingDirection: 'clockwise',
          collectorType: 'slipRing',
          loadResistance: 50,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'grid50hz':
        displayName = 'National Grid 50Hz';
        // 4 poles + 1500 RPM = 50 Hz
        setConfig({
          poleCount: 4,
          rotorSpeedRPM: 1500,
          coilTurns: 20,
          coilCount: 2,
          magnetStrengthB: 1.2,
          collectorType: 'slipRing',
          loadResistance: 25,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'grid60hz':
        displayName = 'Commercial Grid 60Hz';
        // 4 poles + 1800 RPM = 60 Hz
        setConfig({
          poleCount: 4,
          rotorSpeedRPM: 1800,
          coilTurns: 20,
          coilCount: 2,
          magnetStrengthB: 1.2,
          collectorType: 'slipRing',
          loadResistance: 25,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'hydro50hz':
        displayName = 'Hydro Turbine 50Hz';
        // 12 poles + 500 RPM = 50 Hz
        setConfig({
          poleCount: 12,
          rotorSpeedRPM: 500,
          coilTurns: 40,
          coilCount: 6,
          magnetStrengthB: 1.5,
          collectorType: 'slipRing',
          loadResistance: 15,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'dcDynamo':
        displayName = 'DC Dynamo (Split Ring)';
        // Split-ring DC commutator generator
        setConfig({
          poleCount: 2,
          rotorSpeedRPM: 600,
          coilTurns: 15,
          coilCount: 1,
          collectorType: 'splitRing',
          loadResistance: 40,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'fewCoils':
        displayName = 'Few Coils Benchmark';
        setConfig({
          poleCount: 2,
          coilCount: 1,
          coilTurns: 5,
          windingPattern: 'concentrated',
          rotorSpeedRPM: 600,
          magnetStrengthB: 1.0,
          collectorType: 'slipRing',
          loadResistance: 50,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'manyCoils':
        displayName = 'Multi-Coil Distributed';
        setConfig({
          poleCount: 2,
          coilCount: 6,
          coilTurns: 15,
          windingPattern: 'distributed',
          rotorSpeedRPM: 600,
          magnetStrengthB: 1.0,
          collectorType: 'slipRing',
          loadResistance: 25,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'strongField':
        displayName = 'Neodymium Strong Field (2.2T)';
        setConfig({
          poleCount: 2,
          magnetStrengthB: 2.2,
          rotorSpeedRPM: 600,
          coilTurns: 10,
          loadResistance: 50,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'weakField':
        displayName = 'Ferrite Weak Field (0.2T)';
        setConfig({
          poleCount: 2,
          magnetStrengthB: 0.2,
          rotorSpeedRPM: 600,
          coilTurns: 10,
          loadResistance: 50,
          manualAngleDeg: null,
          isPaused: false,
        });
        break;
      case 'custom':
        displayName = 'Custom Configuration';
        break;
    }
    setCustomConfigName(displayName);
  }, [setConfig]);

  const requestLoadPreset = useCallback((preset: EngineeringPreset) => {
    if (activePreset === 'custom') {
      setPendingPresetToLoad(preset);
    } else {
      applyEngineeringPreset(preset);
    }
  }, [activePreset, applyEngineeringPreset]);

  const confirmLoadPreset = useCallback(() => {
    if (pendingPresetToLoad) {
      applyEngineeringPreset(pendingPresetToLoad);
      setPendingPresetToLoad(null);
    }
  }, [pendingPresetToLoad, applyEngineeringPreset]);

  const cancelLoadPreset = useCallback(() => {
    setPendingPresetToLoad(null);
  }, []);

  const saveCurrentConfig = useCallback((name: string) => {
    const trimmed = name.trim() || `Custom Machine ${savedConfigs.length + 1}`;
    const newSaved: SavedMachineConfig = {
      id: `cfg_${Date.now()}`,
      name: trimmed,
      timestamp: Date.now(),
      config: { ...engine.getConfig() },
    };
    const updated = [newSaved, ...savedConfigs];
    setSavedConfigs(updated);
    setCustomConfigName(trimmed);
    setActivePreset('custom');
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('ac_gen_saved_configs_v1', JSON.stringify(updated));
      } catch (e) {}
    }
  }, [engine, savedConfigs]);

  const loadSavedConfig = useCallback((id: string) => {
    const found = savedConfigs.find((c) => c.id === id);
    if (!found) return;
    setActivePreset('custom');
    setCustomConfigName(found.name);
    setConfig(found.config);
  }, [savedConfigs, setConfig]);

  const deleteSavedConfig = useCallback((id: string) => {
    const updated = savedConfigs.filter((c) => c.id !== id);
    setSavedConfigs(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('ac_gen_saved_configs_v1', JSON.stringify(updated));
      } catch (e) {}
    }
  }, [savedConfigs]);

  const resetCustomLab = useCallback(() => {
    setActivePreset('custom');
    setCustomConfigName('Custom Machine (Reset)');
    setConfig({
      ...DEFAULT_CONFIG,
      cameraPreset: config.cameraPreset,
      labelMode: config.labelMode,
      focusMode: config.focusMode,
      visualDetailLevel: config.visualDetailLevel,
      fieldQualityLevel: config.fieldQualityLevel,
      theme: config.theme,
      viewMode: config.viewMode,
    });
  }, [config, setConfig]);

  const resetSimulation = useCallback(() => {
    engine.reset();
    setActivePreset('classroom');
    setCustomConfigName('Classroom Benchmark');
    setPendingPresetToLoad(null);
    setConfig({ ...DEFAULT_CONFIG });
  }, [engine, setConfig]);

  const setUiMode = useCallback((mode: 'simple' | 'advanced' | 'expert') => {
    setConfig({ uiMode: mode });
  }, [setConfig]);

  const setViewMode = useCallback((mode: 'dashboard' | 'focus' | 'fullscreen') => {
    setConfig({ viewMode: mode });
    if (mode === 'fullscreen') {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }, [setConfig]);

  const setTheme = useCallback((theme: 'dark' | 'light') => {
    setConfig({ theme });
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [setConfig]);

  const toggleTheme = useCallback(() => {
    const nextTheme = config.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  }, [config.theme, setTheme]);

  // Sync initial theme to document on mount
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', config.theme);
      if (config.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [config.theme]);

  const setCoilCount = useCallback((count: number) => {
    markCustomMode();
    setConfig({ coilCount: Math.min(24, Math.max(1, Math.round(count))) });
  }, [setConfig, markCustomMode]);

  const setWindingPattern = useCallback((pattern: 'concentrated' | 'distributed') => {
    markCustomMode();
    setConfig({ windingPattern: pattern });
  }, [setConfig, markCustomMode]);

  const setWindingDirection = useCallback((dir: 'clockwise' | 'counterClockwise') => {
    markCustomMode();
    setConfig({ windingDirection: dir });
  }, [setConfig, markCustomMode]);

  const setActiveSection = useCallback((section: string | null) => {
    setConfig({ activeSection: section });
  }, [setConfig]);

  const setSectionCutPosition = useCallback((pos: number) => {
    setConfig({ sectionCutPosition: Math.min(1.0, Math.max(0.0, pos)) });
  }, [setConfig]);

  const resetCameraView = useCallback(() => {
    setConfig({ cameraPreset: 'isometric', inspectedComponent: null, activeSection: null });
  }, [setConfig]);

  const focusComponent = useCallback((id: string, section?: string) => {
    let preset: CameraPreset = 'isometric';
    if (id === 'coil') preset = 'coilCloseUp';
    else if (id === 'rotor' || id === 'shaft' || id === 'core') preset = 'rotorCloseUp';
    else if (id === 'collector' || id === 'brushes') preset = 'collectorCloseUp';
    else if (id === 'magnets') preset = 'front';
    else if (id === 'housing') preset = 'fullMachine';

    setConfig({
      inspectedComponent: id,
      cameraPreset: preset,
      activeSection: section || null,
    });
  }, [setConfig]);

  const exportCSV = useCallback(() => {
    const csvContent = engine.exportSimulationCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ac_generator_timeseries_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [engine]);

  // Cinematic Guided Tour Sequence
  const stopCinematicTour = useCallback(() => {
    if (cinematicTimerRef.current) clearTimeout(cinematicTimerRef.current);
    setIsCinematicActive(false);
    setCinematicStep(0);
    setCinematicMessage('');
    setConfig({ explodedViewProgress: 0, isPaused: false });
  }, [setConfig]);

  const startCinematicTour = useCallback(() => {
    stopCinematicTour();
    setIsCinematicActive(true);

    const steps = [
      {
        step: 1,
        message: '1. Stator Field Magnets: Robust permanent magnetic pole shoes establish a concentrated, uniform magnetic flux B across the central cylindrical air gap.',
        action: () => setConfig({
          visualizationMode: 'magnetic',
          showMagneticField: true,
          showCurrentFlow: false,
          explodedViewProgress: 0.65,
          cameraPreset: 'isometric',
          rotorSpeedRPM: 0,
          isPaused: true,
        }),
        delay: 5500,
      },
      {
        step: 2,
        message: '2. Rotor Shaft & Armature Windings: Highly conductive copper coil loops mounted within the laminated rotor core spin directly through the magnetic field.',
        action: () => setConfig({
          explodedViewProgress: 0,
          cameraPreset: 'rotorCloseUp',
          coilTurns: 10,
          rotorSpeedRPM: 300,
          isPaused: false,
        }),
        delay: 5500,
      },
      {
        step: 3,
        message: '3. Faraday-Lenz Law of Induction: The rotating coil continuously cuts magnetic flux lines. The resulting time-rate of flux change (dΦ/dt) induces a sinusoidal Electromotive Force (EMF).',
        action: () => setConfig({
          visualizationMode: 'electromagnetic',
          showVectors: true,
          cameraPreset: 'side',
          simSpeedMultiplier: 0.5,
        }),
        delay: 6000,
      },
      {
        step: 4,
        message: '4. Collector & Carbon Brushes: Rotating brass slip rings slide continuously against stationary spring-loaded carbon brushes, transferring AC current to the load without twisting leads.',
        action: () => setConfig({
          cameraPreset: 'collectorCloseUp',
          visualizationMode: 'electrical',
          showCurrentFlow: true,
        }),
        delay: 6000,
      },
      {
        step: 5,
        message: '5. Electrical Power & Lenz Counter-Torque: Alternating current energizes the load, causing the incandescent bulb to pulse and creating an opposing Lenz counter-torque on the shaft.',
        action: () => setConfig({
          cameraPreset: 'fullMachine',
          visualizationMode: 'complete',
          showCurrentFlow: true,
          showWaveform: true,
          showTorqueVectors: true,
          simSpeedMultiplier: 1.0,
          rotorSpeedRPM: 600,
        }),
        delay: 6500,
      },
    ];

    let currentIdx = 0;
    const executeNextStep = () => {
      if (currentIdx >= steps.length) {
        setIsCinematicActive(false);
        setCinematicMessage('Cinematic Tour Completed! Explore the virtual laboratory parameters freely.');
        return;
      }
      const item = steps[currentIdx];
      setCinematicStep(item.step);
      setCinematicMessage(item.message);
      item.action();
      currentIdx++;
      cinematicTimerRef.current = setTimeout(executeNextStep, item.delay);
    };

    executeNextStep();
  }, [setConfig, stopCinematicTour]);

  const value = useMemo(() => ({
    engine,
    config,
    state,
    activePreset,
    isCustomConfig,
    customConfigName,
    savedConfigs,
    saveCurrentConfig,
    loadSavedConfig,
    deleteSavedConfig,
    resetCustomLab,
    pendingPresetToLoad,
    requestLoadPreset,
    confirmLoadPreset,
    cancelLoadPreset,
    isCinematicActive,
    cinematicStep,
    cinematicMessage,
    isPresentationMode,
    setConfig,
    togglePause,
    setRPM,
    setTurns,
    setMagnetStrength,
    setLoadResistance,
    setVisualizationMode,
    setCameraPreset,
    setExplodedProgress,
    setManualAngle,
    stepManualAngle,
    setCollectorType,
    setPoleCount,
    setCurrentFlowType,
    setLabelMode,
    setFocusMode,
    setVisualDetailLevel,
    setFieldQualityLevel,
    setInspectedComponent,
    applyEngineeringPreset,
    togglePresentationMode,
    resetSimulation,
    startCinematicTour,
    stopCinematicTour,
    exportCSV,
    setUiMode,
    viewMode: config.viewMode,
    theme: config.theme,
    setViewMode,
    setTheme,
    toggleTheme,
    setCoilCount,
    setWindingPattern,
    setWindingDirection,
    setActiveSection,
    setSectionCutPosition,
    isOscilloscopeExpanded,
    setIsOscilloscopeExpanded,
    resetCameraView,
    focusComponent,
  }), [
    engine,
    config,
    state,
    activePreset,
    isCustomConfig,
    customConfigName,
    savedConfigs,
    saveCurrentConfig,
    loadSavedConfig,
    deleteSavedConfig,
    resetCustomLab,
    pendingPresetToLoad,
    requestLoadPreset,
    confirmLoadPreset,
    cancelLoadPreset,
    isCinematicActive,
    cinematicStep,
    cinematicMessage,
    isPresentationMode,
    setConfig,
    togglePause,
    setRPM,
    setTurns,
    setMagnetStrength,
    setLoadResistance,
    setVisualizationMode,
    setCameraPreset,
    setExplodedProgress,
    setManualAngle,
    stepManualAngle,
    setCollectorType,
    setPoleCount,
    setCurrentFlowType,
    setLabelMode,
    setFocusMode,
    setVisualDetailLevel,
    setFieldQualityLevel,
    setInspectedComponent,
    applyEngineeringPreset,
    togglePresentationMode,
    resetSimulation,
    startCinematicTour,
    stopCinematicTour,
    exportCSV,
    setUiMode,
    setViewMode,
    setTheme,
    toggleTheme,
    setCoilCount,
    setWindingPattern,
    setWindingDirection,
    setActiveSection,
    setSectionCutPosition,
    isOscilloscopeExpanded,
    setIsOscilloscopeExpanded,
    resetCameraView,
    focusComponent,
  ]);

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = (): SimulationContextValue => {
  const context = useContext(SimulationContext);
  if (!context) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return context;
};
