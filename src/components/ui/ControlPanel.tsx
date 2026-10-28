'use client';

import React, { useState, useMemo } from 'react';
import { useSimulation } from '@/context/SimulationContext';
import {
  VisualizationMode,
  CameraPreset,
  CollectorType,
  PoleCount,
  CurrentFlowType,
  FieldQualityLevel,
  FocusMode,
  EngineeringPreset,
} from '@/simulation/types';
import {
  IconBookmark,
  IconMicroscope,
  IconSearch,
  IconBolt,
  IconCheck,
  IconConstruction,
} from '@/components/icons/AppIcons';

interface ComponentDetails {
  name: string;
  category: string;
  role: string;
  material: string;
  governingLaw: string;
  formula: string;
  engineeringNotes: string;
  cameraPreset: CameraPreset;
  sections?: { id: string; label: string }[];
}

const COMPONENT_DATABASE: Record<string, ComponentDetails> = {
  magnets: {
    name: 'Field Magnets / Salient Pole Stator',
    category: 'Electromagnetic Field Subsystem',
    role: 'Establishes the steady magnetic flux density (B) across the armature air gap.',
    material: 'Neodymium-Iron-Boron (NdFeB) / Grain-oriented electrical silicon steel laminations',
    governingLaw: 'Gauss’s Law for Magnetism & Ampere’s Circuital Law',
    formula: 'B = μ · H, Φ = ∫ B · dA',
    engineeringNotes: 'Curved pole shoes ensure a uniform radial magnetic field across the air gap, preventing high fringing flux and cogging torque.',
    cameraPreset: 'front',
  },
  coil: {
    name: 'Armature Coil Windings',
    category: 'Active Conductor Subsystem',
    role: 'Rotates through the magnetic field to cut magnetic flux lines, inducing electromotive force.',
    material: 'Oxygen-free high-conductivity (OFHC) electrolytic copper (ρ ≈ 1.68 × 10⁻⁸ Ω·m) with polyimide enamel insulation',
    governingLaw: 'Faraday-Neumann-Lenz Law of Induction',
    formula: 'ℰ = -N · (dΦ/dt) = N · B · A · ω · sin(θ)',
    engineeringNotes: 'Multi-turn windings are tightly bound in insulated slots. High copper fill factor minimizes I²R copper thermal losses.',
    cameraPreset: 'coilCloseUp',
    sections: [
      { id: 'coil-front', label: 'Section 1: Front Turn' },
      { id: 'coil-active', label: 'Section 2: Active Core' },
      { id: 'coil-rear', label: 'Section 3: Rear Turn' },
      { id: 'coil-leads', label: 'Section 4: Collector Leads' },
    ],
  },
  collector: {
    name: 'Collector Assembly (Slip Rings / Split Ring)',
    category: 'Electrical Commutation Subsystem',
    role: 'Transfers induced alternating current (Slip Rings) or mechanically rectified direct current (Split Ring) to stationary circuit.',
    material: 'Phosphor bronze / hard-drawn brass rings insulated by natural mica or phenolic resin',
    governingLaw: 'Ohm’s Law & Sliding Contact Surface Mechanics',
    formula: 'V_terminal = ℰ_induced - I · r_internal - V_brush_drop',
    engineeringNotes: 'In split-ring commutators, mica insulation gaps prevent short-circuiting opposite poles while carbon brushes bridge segments at neutral plane.',
    cameraPreset: 'collectorCloseUp',
  },
  brushes: {
    name: 'Carbon Graphite Brushes & Holders',
    category: 'Sliding Contact Subsystem',
    role: 'Maintains low-friction electrical contact with rotating slip rings or commutator segments under constant spring pressure.',
    material: 'Electrographite carbon block with braided electrolytic copper pigtail shunts and phosphor bronze tension springs',
    governingLaw: 'Contact Voltage Drop & Archard Wear Equation',
    formula: 'ΔV_brush ≈ 1.0V - 2.0V (bipolar total)',
    engineeringNotes: 'Spring pressure is calibrated (15–25 kPa) to balance minimal electrical arcing against mechanical abrasive friction.',
    cameraPreset: 'collectorCloseUp',
  },
  shaft: {
    name: 'Machined Steel Rotor Shaft & Pulley',
    category: 'Mechanical Drive Subsystem',
    role: 'Transmits prime-mover mechanical drive torque and supports the rotating armature assembly.',
    material: 'High-tensile forged alloy steel (AISI 4140) with machined keyway and V-groove belt pulley',
    governingLaw: 'Mechanical Torque & Torsional Shear Stress',
    formula: 'P_mech = τ · ω_m, τ_counter = (P_elec) / ω_m',
    engineeringNotes: 'The stepped drive pulley couples mechanical energy directly from an external prime mover (hydro turbine, steam turbine, or engine).',
    cameraPreset: 'driveCloseUp',
    sections: [
      { id: 'rotor-pulley', label: 'Drive Pulley' },
      { id: 'rotor-front-bearing', label: 'Front Bearing' },
      { id: 'rotor-core', label: 'Armature Core' },
      { id: 'rotor-collector', label: 'Slip Rings' },
      { id: 'rotor-rear-bearing', label: 'Rear Bearing' },
    ],
  },
  rotor: {
    name: 'Laminated Armature Rotor & Shaft Assembly',
    category: 'Rotating Core Subsystem',
    role: 'Houses the multi-turn armature winding within low-reluctance silicon steel core slots to concentrate magnetic flux.',
    material: '0.35mm high-permeability silicon steel laminations with insulating varnish coating',
    governingLaw: 'Magnetic Reluctance & Faraday Induction',
    formula: 'Φ = B · A · cos(θ_e), ℰ = -N · (dΦ/dt)',
    engineeringNotes: 'Stacking thin insulated laminations forces eddy currents into microscopic loops, reducing unwanted heat dissipation by >90%.',
    cameraPreset: 'rotorCloseUp',
    sections: [
      { id: 'rotor-pulley', label: 'Drive Pulley' },
      { id: 'rotor-front-bearing', label: 'Front Bearing' },
      { id: 'rotor-core', label: 'Armature Core' },
      { id: 'rotor-collector', label: 'Slip Rings' },
      { id: 'rotor-rear-bearing', label: 'Rear Bearing' },
    ],
  },
  housing: {
    name: 'Generator Frame & Bearing Pedestals',
    category: 'Structural Containment Subsystem',
    role: 'Supports precision rolling-element bearings, protects internal active components, and serves as structural base.',
    material: 'Heavy gray cast iron (ASTM A48) bedplate with split pillow-block bearing pedestals',
    governingLaw: 'Structural Rigidity & Thermal Dissipation',
    formula: 'R_th = ΔT / P_loss',
    engineeringNotes: 'Rigid cast bedplate isolates vibrational harmonics, while open pillow blocks permit clear inspection of shaft and bearings.',
    cameraPreset: 'fullMachine',
  },
};

interface ControlPanelProps {
  onOpenQuiz?: () => void;
  onOpenCalcModal?: () => void;
  onOpenWhatIfModal?: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  onOpenQuiz,
  onOpenCalcModal,
  onOpenWhatIfModal,
}) => {
  const {
    config,
    state,
    setConfig,
    togglePause,
    setRPM,
    setTurns,
    setMagnetStrength,
    setLoadResistance,
    setCameraPreset,
    setExplodedProgress,
    stepManualAngle,
    setCollectorType,
    setPoleCount,
    setCurrentFlowType,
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
    setUiMode,
    setCoilCount,
    setWindingPattern,
    setWindingDirection,
    setActiveSection,
    resetCameraView,
    focusComponent,
    exportCSV,
  } = useSimulation();

  // 4 Core Master Tabs
  const [activeTab, setActiveTab] = useState<'scenarios' | 'customLab' | 'inspect' | 'learn'>('scenarios');

  // Search filter inside Custom Lab tab
  const [searchQuery, setSearchQuery] = useState('');

  // Accordion collapsed state for Custom Lab categories
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    generator: true,
    magnets: true,
    coils: true,
    primeMover: true,
    electrical: true,
    visibility: false,
    predictions: true,
  });

  // Save drawer state inside Custom Lab
  const [isSaveDrawerOpen, setIsSaveDrawerOpen] = useState(false);
  const [configSaveName, setConfigSaveName] = useState('');

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const speedMultipliers = [0.1, 0.25, 0.5, 1.0, 2.0, 4.0];
  const coilCountPresets = [1, 2, 3, 4, 6, 8, 12];
  const poleOptions: PoleCount[] = [2, 4, 6, 8, 12];

  const effectiveCoils = config.coilCount || 1;
  const inspectedData = config.inspectedComponent
    ? COMPONENT_DATABASE[config.inspectedComponent] || COMPONENT_DATABASE['coil']
    : null;

  // Filter helper for settings search
  const matchesSearch = (text: string) => {
    if (!searchQuery.trim()) return true;
    return text.toLowerCase().includes(searchQuery.toLowerCase().trim());
  };

  const PREDEFINED_SCENARIOS: {
    id: EngineeringPreset;
    title: string;
    subtitle: string;
    specs: string;
    description: string;
  }[] = [
    {
      id: 'classroom',
      title: 'Classroom Benchmark',
      subtitle: 'Standard AC Alternator',
      specs: '2-Pole • 600 RPM • 10 Hz AC • Dual Slip Rings',
      description: 'Single-turn / 10-turn demonstration machine. Generates a pure sinusoidal EMF waveform via Faraday induction.',
    },
    {
      id: 'grid50hz',
      title: 'National Grid 50 Hz',
      subtitle: 'European & Asian Standard',
      specs: '4-Pole • 1500 RPM • 50 Hz AC • Dual Slip Rings',
      description: 'Synchronous utility alternator: f = (P · n) / 120 = (4 · 1500) / 120 = 50.0 Hz. Industrial power transmission standard.',
    },
    {
      id: 'grid60hz',
      title: 'Commercial Grid 60 Hz',
      subtitle: 'North American Standard',
      specs: '4-Pole • 1800 RPM • 60 Hz AC • Dual Slip Rings',
      description: 'Synchronous utility alternator: f = (P · n) / 120 = (4 · 1800) / 120 = 60.0 Hz. High-speed power generation standard.',
    },
    {
      id: 'hydro50hz',
      title: 'Hydro Turbine Generator',
      subtitle: 'Salient Multi-Pole Machine',
      specs: '12-Pole • 500 RPM • 50 Hz AC • 6 Distributed Coils',
      description: 'Low-speed, high-torque hydro-generator with 12 stator poles and multi-slot distributed windings.',
    },
    {
      id: 'dcDynamo',
      title: 'DC Dynamo Generator',
      subtitle: 'Split-Ring Commutation',
      specs: '2-Pole • 600 RPM • Commutator • Pulsating DC',
      description: 'Split-ring mechanical commutator inverts reverse half-cycles into pulsating direct current.',
    },
    {
      id: 'manyCoils',
      title: 'Distributed Multi-Coil',
      subtitle: 'High Fill-Factor Armature',
      specs: '6 Coils • 15 Turns/Coil • Distributed Windings',
      description: 'Demonstrates distributed multi-coil slots around the rotor circumference with phase-spread winding distribution factor.',
    },
    {
      id: 'strongField',
      title: 'Neodymium Super-Field',
      subtitle: 'Rare-Earth High Flux',
      specs: '2.20 Tesla • NdFeB Magnets • High EMF',
      description: 'High-flux rare earth permanent magnets generating extreme magnetic flux density across the air gap.',
    },
    {
      id: 'weakField',
      title: 'Ferrite Weak-Field',
      subtitle: 'Ceramic Low Flux',
      specs: '0.20 Tesla • Ceramic Magnets • Low EMF',
      description: 'Demonstrates low-flux magnetic circuits with reduced terminal voltage and low Lenz counter-torque.',
    },
  ];

  const handleSaveConfig = () => {
    if (!configSaveName.trim()) return;
    saveCurrentConfig(configSaveName);
    setConfigSaveName('');
    setIsSaveDrawerOpen(false);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-2xl overflow-hidden shadow-lg text-xs select-none">
      {/* ================= ACTIVE MACHINE STATUS BANNER ================= */}
      <div className="p-3 bg-canvas-light dark:bg-canvas-dark border-b border-border-light dark:border-border-dark space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isCustomConfig ? (
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 font-mono text-[10px] font-bold flex items-center gap-1.5 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                <span>CUSTOM LAB</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] font-bold flex items-center gap-1.5 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>PRESET SCENARIO</span>
              </span>
            )}
            <h2 className="font-bold text-slate-900 dark:text-white text-xs truncate max-w-[190px]">
              {customConfigName}
            </h2>
          </div>

          {isCustomConfig ? (
            <button
              onClick={resetCustomLab}
              className="text-[10px] font-mono text-zinc-500 hover:text-amber-500 transition-colors flex items-center gap-1"
              title="Reset custom parameters to default"
            >
              <span>↺</span>
              <span>Reset</span>
            </button>
          ) : (
            <button
              onClick={() => setActiveTab('customLab')}
              className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 hover:underline transition-colors flex items-center gap-1"
              title="Open Custom Lab to modify this machine"
            >
              <span>Customize in Lab ↗</span>
            </button>
          )}
        </div>

        {/* Live Active Parameters Summary Chip */}
        <div className="p-2 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark font-mono text-[10px] text-zinc-600 dark:text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-amber-600 dark:text-amber-400 font-bold">{config.rotorSpeedRPM} RPM</span>
          <span>•</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-bold">{config.poleCount}-Pole</span>
          <span>•</span>
          <span className="text-slate-800 dark:text-zinc-200 font-medium">{config.collectorType === 'slipRing' ? 'AC Slip Rings' : 'DC Commutator'}</span>
          <span>•</span>
          <span className="text-cyan-600 dark:text-cyan-400 font-bold">{effectiveCoils} Coils ({config.coilTurns}N)</span>
          <span>•</span>
          <span className="text-purple-600 dark:text-purple-400 font-bold">{config.magnetStrengthB.toFixed(2)} T</span>
          <span>•</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{config.loadResistance} Ω</span>
        </div>
      </div>

      {/* ================= 4 CORE MASTER TABS HEADER ================= */}
      <div className="p-2 bg-canvas-light dark:bg-canvas-dark border-b border-border-light dark:border-border-dark flex items-center justify-between gap-1">
        <div className="flex items-center gap-1 bg-surface-light dark:bg-surface-dark p-1 rounded-xl border border-border-light dark:border-border-dark w-full">
          {[
            { id: 'scenarios', label: 'Scenarios', icon: <IconBookmark className="w-3.5 h-3.5" /> },
            { id: 'customLab', label: 'Custom Lab', icon: <IconMicroscope className="w-3.5 h-3.5" /> },
            { id: 'inspect', label: 'Inspect', icon: <IconSearch className="w-3.5 h-3.5" /> },
            { id: 'learn', label: 'Theory', icon: <IconBolt className="w-3.5 h-3.5" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-1.5 px-1.5 rounded-lg font-medium text-[11px] transition-all flex items-center justify-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ================= SCROLLABLE CONTENT BODY ================= */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* ========================================================================= */}
        {/* TAB 1: PREDEFINED SCENARIOS                                               */}
        {/* ========================================================================= */}
        {activeTab === 'scenarios' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-xs text-slate-900 dark:text-white">
                  Authoritative Engineering Scenarios
                </h3>
                <p className="text-[10px] text-zinc-500">
                  Preconfigured reference machines. Click to load instantly into the 3D lab.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {PREDEFINED_SCENARIOS.map((p) => {
                const isActive = activePreset === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => requestLoadPreset(p.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all relative ${
                      isActive
                        ? 'bg-amber-500/15 border-amber-500 shadow-sm ring-1 ring-amber-500/30'
                        : 'bg-surface-light dark:bg-canvas-dark border-border-light dark:border-border-dark hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          {p.title}
                        </span>
                        {isActive && (
                          <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-black font-extrabold text-[9px] uppercase tracking-wider">
                            Active
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                        {p.subtitle}
                      </span>
                    </div>

                    <div className="mt-1 font-mono text-[10px] text-amber-600 dark:text-amber-300 font-medium">
                      {p.specs}
                    </div>

                    <p className="text-[10px] text-zinc-600 dark:text-zinc-400 mt-1 leading-snug">
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: CUSTOM LABORATORY (STEP-BY-STEP BUILDER)                           */}
        {/* ========================================================================= */}
        {activeTab === 'customLab' && (
          <div className="space-y-4">
            {/* Save / Saved Machines Manager */}
            <div className="p-3 bg-canvas-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                  <IconBookmark className="w-3.5 h-3.5 text-amber-500" />
                  <span>Custom Configurations</span>
                </span>
                <button
                  onClick={() => setIsSaveDrawerOpen(!isSaveDrawerOpen)}
                  className="px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-[10px] font-mono text-slate-700 dark:text-zinc-300 hover:text-amber-500 border border-border-light dark:border-border-dark"
                >
                  {isSaveDrawerOpen ? '▲ Close' : `Saved (${savedConfigs.length})`}
                </button>
              </div>

              {isSaveDrawerOpen ? (
                <div className="space-y-2 pt-2 border-t border-border-light dark:border-border-dark">
                  {/* Save current config */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Configuration Name..."
                      value={configSaveName}
                      onChange={(e) => setConfigSaveName(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                    <button
                      onClick={handleSaveConfig}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg text-xs font-mono transition-colors"
                    >
                      Save
                    </button>
                  </div>

                  {/* List of saved configs */}
                  {savedConfigs.length > 0 ? (
                    <div className="space-y-1 max-h-36 overflow-y-auto">
                      {savedConfigs.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-1.5 bg-surface-light dark:bg-surface-dark rounded-lg border border-border-light dark:border-border-dark text-[11px]"
                        >
                          <div className="font-medium text-slate-900 dark:text-zinc-200 truncate max-w-[180px]">
                            {item.name}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => loadSavedConfig(item.id)}
                              className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 font-mono text-[10px]"
                            >
                              Load
                            </button>
                            <button
                              onClick={() => deleteSavedConfig(item.id)}
                              className="px-1.5 py-0.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-500 font-mono text-[10px]"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-zinc-500 italic">No saved custom machines yet.</p>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between text-[10px] text-zinc-500">
                  <span>Modify any parameter below to customize machine physics.</span>
                </div>
              )}
            </div>

            {/* Search Filter for Custom Parameters */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search custom parameters (e.g. pole, rpm, turns, tesla)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-1.5 pl-8 pr-3 bg-surface-light dark:bg-canvas-dark border border-border-light dark:border-border-dark rounded-xl text-xs placeholder:text-zinc-400 text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
              <IconSearch className="absolute left-2.5 top-2.5 text-zinc-400 w-3.5 h-3.5 pointer-events-none" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1.5 text-zinc-400 hover:text-zinc-200 text-xs font-mono"
                >
                  ✕
                </button>
              )}
            </div>

            {/* ================= STEP 1: MACHINE & STATOR POLES ================= */}
            {matchesSearch('pole poles commutator slip ring dc ac machine commutation') && (
              <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-3">
                <button
                  onClick={() => toggleSection('generator')}
                  className="w-full flex items-center justify-between font-semibold text-slate-800 dark:text-zinc-200 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-500 font-bold">1.</span>
                    <span>Machine &amp; Stator Poles</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-mono">
                      ✓ Affects Simulation
                    </span>
                  </div>
                  <span>{expandedSections.generator ? '▾' : '▸'}</span>
                </button>

                {expandedSections.generator && (
                  <div className="space-y-3 pt-1">
                    {/* Commutator Type */}
                    <div className="space-y-1">
                      <span className="text-[11px] text-zinc-600 dark:text-zinc-400 font-medium">Commutation Mechanism:</span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setCollectorType('slipRing')}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            config.collectorType === 'slipRing'
                              ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-200'
                              : 'bg-canvas-light dark:bg-surface-dark border-border-light dark:border-border-dark text-zinc-500'
                          }`}
                        >
                          <div className="font-bold text-xs text-slate-900 dark:text-white">Dual Slip Rings</div>
                          <div className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">AC Alternator</div>
                        </button>

                        <button
                          onClick={() => setCollectorType('splitRing')}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            config.collectorType === 'splitRing'
                              ? 'bg-cyan-500/15 border-cyan-500 text-cyan-700 dark:text-cyan-200'
                              : 'bg-canvas-light dark:bg-surface-dark border-border-light dark:border-border-dark text-zinc-500'
                          }`}
                        >
                          <div className="font-bold text-xs text-slate-900 dark:text-white">Split Ring</div>
                          <div className="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono">DC Dynamo</div>
                        </button>
                      </div>
                    </div>

                    {/* Pole Count Selection */}
                    <div className="space-y-1.5 pt-2 border-t border-border-light dark:border-border-dark">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-600 dark:text-zinc-400">Stator Pole Count (P)</span>
                        <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                          {config.poleCount} Poles ({config.poleCount / 2} Pairs)
                        </span>
                      </div>
                      <div className="grid grid-cols-5 gap-1 font-mono text-[10px]">
                        {poleOptions.map((poles) => (
                          <button
                            key={poles}
                            onClick={() => setPoleCount(poles)}
                            className={`py-1.5 rounded border transition-colors ${
                              config.poleCount === poles
                                ? 'bg-indigo-600 text-white font-bold'
                                : 'bg-canvas-light dark:bg-surface-dark border-border-light dark:border-border-dark text-zinc-500'
                            }`}
                          >
                            {poles}P
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-zinc-500 leading-snug">
                        Frequency relation: f = (P · n) / 120 = ({config.poleCount} · {config.rotorSpeedRPM}) / 120 = {state.electricalFrequency.toFixed(1)} Hz.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= STEP 2: MAGNETIC FIELD SYSTEM ================= */}
            {matchesSearch('magnet magnetic field strength tesla air gap') && (
              <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-3">
                <button
                  onClick={() => toggleSection('magnets')}
                  className="w-full flex items-center justify-between font-semibold text-slate-800 dark:text-zinc-200 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-purple-500 font-bold">2.</span>
                    <span>Magnetic Field System</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-mono">
                      ✓ Affects Simulation
                    </span>
                  </div>
                  <span>{expandedSections.magnets ? '▾' : '▸'}</span>
                </button>

                {expandedSections.magnets && (
                  <div className="space-y-3 pt-1">
                    {/* Field Strength B (Tesla) */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-600 dark:text-zinc-400">Flux Density (B)</span>
                        <span className="font-mono text-purple-600 dark:text-purple-400 font-bold">
                          {config.magnetStrengthB.toFixed(2)} Tesla
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="2.5"
                        step="0.05"
                        value={config.magnetStrengthB}
                        onChange={(e) => setMagnetStrength(Number(e.target.value))}
                        className="w-full accent-purple-500 cursor-pointer"
                      />
                      <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
                        {[
                          { label: '0.2T Ferrite', val: 0.2 },
                          { label: '1.0T AlNiCo', val: 1.0 },
                          { label: '2.2T NdFeB', val: 2.2 },
                        ].map((m) => (
                          <button
                            key={m.val}
                            onClick={() => setMagnetStrength(m.val)}
                            className="py-1 rounded bg-canvas-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-zinc-500 hover:text-purple-500"
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Educational Air Gap Framing */}
                    <div className="pt-2 border-t border-border-light dark:border-border-dark flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-slate-800 dark:text-zinc-200">
                            Educational Air Gap
                          </span>
                          <span className="text-[9px] px-1 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500 font-mono">
                            ◌ Visual Only
                          </span>
                        </div>
                        <span className="text-[10px] text-zinc-500">
                          Widens gap slightly to frame internal rotor core
                        </span>
                      </div>
                      <button
                        onClick={() => setConfig({ isEducationalView: !config.isEducationalView })}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-colors border ${
                          config.isEducationalView
                            ? 'bg-purple-500/20 border-purple-500 text-purple-600 dark:text-purple-300'
                            : 'bg-zinc-100 dark:bg-zinc-800 border-border-light dark:border-border-dark text-zinc-500'
                        }`}
                      >
                        {config.isEducationalView ? 'Wide Gap' : 'Standard'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= STEP 3: ARMATURE COILS & WINDINGS ================= */}
            {matchesSearch('coil winding turns gauge pattern armature') && (
              <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-3">
                <button
                  onClick={() => toggleSection('coils')}
                  className="w-full flex items-center justify-between font-semibold text-slate-800 dark:text-zinc-200 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-500 font-bold">3.</span>
                    <span>Armature Coils &amp; Windings</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-mono">
                      ✓ Affects Simulation
                    </span>
                  </div>
                  <span>{expandedSections.coils ? '▾' : '▸'}</span>
                </button>

                {expandedSections.coils && (
                  <div className="space-y-3 pt-1">
                    {/* Number of Coils (1 to 24) */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-600 dark:text-zinc-400">Coil Groups</span>
                        <div className="flex items-center gap-1.5 font-mono">
                          <button
                            onClick={() => setCoilCount(effectiveCoils - 1)}
                            disabled={effectiveCoils <= 1}
                            className="w-5 h-5 rounded bg-zinc-200 dark:bg-zinc-800 disabled:opacity-30 text-slate-800 dark:text-white flex items-center justify-center font-bold"
                          >
                            -
                          </button>
                          <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold">
                            {effectiveCoils}
                          </span>
                          <button
                            onClick={() => setCoilCount(effectiveCoils + 1)}
                            disabled={effectiveCoils >= 24}
                            className="w-5 h-5 rounded bg-zinc-200 dark:bg-zinc-800 disabled:opacity-30 text-slate-800 dark:text-white flex items-center justify-center font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Coil Count Quick Buttons */}
                      <div className="grid grid-cols-7 gap-1 font-mono text-[10px]">
                        {coilCountPresets.map((cnt) => (
                          <button
                            key={cnt}
                            onClick={() => setCoilCount(cnt)}
                            className={`py-1 rounded border transition-colors ${
                              effectiveCoils === cnt
                                ? 'bg-cyan-500 text-black font-bold'
                                : 'bg-canvas-light dark:bg-surface-dark border-border-light dark:border-border-dark text-zinc-500'
                            }`}
                          >
                            {cnt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Turns per Coil (N) */}
                    <div className="space-y-1.5 pt-2 border-t border-border-light dark:border-border-dark">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-600 dark:text-zinc-400">Turns per Coil (N)</span>
                        <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold px-2 py-0.5 rounded bg-cyan-500/20">
                          {config.coilTurns} Turns
                        </span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="200"
                        step="1"
                        value={config.coilTurns}
                        onChange={(e) => setTurns(Number(e.target.value))}
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                      <div className="grid grid-cols-6 gap-1 font-mono text-[10px]">
                        {[1, 5, 10, 20, 50, 100].map((t) => (
                          <button
                            key={t}
                            onClick={() => setTurns(t)}
                            className={`py-1 rounded border transition-colors ${
                              config.coilTurns === t
                                ? 'bg-cyan-500 text-black font-bold'
                                : 'bg-canvas-light dark:bg-surface-dark border-border-light dark:border-border-dark text-zinc-500'
                            }`}
                          >
                            {t}N
                          </button>
                        ))}
                      </div>
                      <div className="font-mono text-[10px] text-zinc-500 pt-0.5">
                        Total Active Machine Turns: <strong>{effectiveCoils * config.coilTurns} Turns</strong> (ℰ ∝ N_total)
                      </div>
                    </div>

                    {/* Winding Architecture */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-light dark:border-border-dark">
                      <div>
                        <span className="text-[10px] text-zinc-500 block mb-1">Winding Pattern</span>
                        <select
                          value={config.windingPattern || 'concentrated'}
                          onChange={(e) => setWindingPattern(e.target.value as any)}
                          className="w-full p-1.5 rounded-lg bg-canvas-light dark:bg-surface-dark border border-border-light dark:border-border-dark font-mono text-[11px]"
                        >
                          <option value="concentrated">Concentrated</option>
                          <option value="distributed">Distributed (kd ≈ 0.95)</option>
                        </select>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-500 block mb-1">Winding Direction</span>
                        <select
                          value={config.windingDirection || 'clockwise'}
                          onChange={(e) => setWindingDirection(e.target.value as any)}
                          className="w-full p-1.5 rounded-lg bg-canvas-light dark:bg-surface-dark border border-border-light dark:border-border-dark font-mono text-[11px]"
                        >
                          <option value="clockwise">Clockwise</option>
                          <option value="counterClockwise">Counter-Clockwise</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= STEP 4: MECHANICAL PRIME MOVER ================= */}
            {matchesSearch('rpm speed rotation mover prime shaft jog reverse') && (
              <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-3">
                <button
                  onClick={() => toggleSection('primeMover')}
                  className="w-full flex items-center justify-between font-semibold text-slate-800 dark:text-zinc-200 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-amber-500 font-bold">4.</span>
                    <span>Mechanical Prime Mover</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-mono">
                      ✓ Affects Simulation
                    </span>
                  </div>
                  <span>{expandedSections.primeMover ? '▾' : '▸'}</span>
                </button>

                {expandedSections.primeMover && (
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-600 dark:text-zinc-400 text-xs">Shaft Speed (RPM)</span>
                      <span className="font-mono text-amber-600 dark:text-amber-400 font-bold text-sm">
                        {config.rotorSpeedRPM} RPM
                      </span>
                    </div>

                    {/* Start / Pause / Reverse Controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={togglePause}
                        className={`flex-1 py-2 px-3 rounded-xl font-semibold text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5 ${
                          config.isPaused
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : 'bg-amber-500 hover:bg-amber-400 text-black'
                        }`}
                      >
                        <span>{config.isPaused ? '▶ Start Rotation' : '❚❚ Pause Machine'}</span>
                      </button>

                      <button
                        onClick={() => {
                          const nextDir = config.rotationDirection === 1 ? -1 : 1;
                          setConfig({ rotationDirection: nextDir });
                        }}
                        className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-mono text-xs border border-border-light dark:border-border-dark"
                        title="Reverse mechanical shaft rotation"
                      >
                        {config.rotationDirection === 1 ? 'CW ↻' : 'CCW ↺'}
                      </button>
                    </div>

                    {/* RPM Slider */}
                    <input
                      type="range"
                      min="0"
                      max="2400"
                      step="30"
                      value={config.rotorSpeedRPM}
                      onChange={(e) => setRPM(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />

                    {/* Quick RPM Presets */}
                    <div className="grid grid-cols-5 gap-1 font-mono text-[10px]">
                      {[
                        { label: 'Stop', val: 0 },
                        { label: '300', val: 300 },
                        { label: '600', val: 600 },
                        { label: '1500', val: 1500 },
                        { label: '1800', val: 1800 },
                      ].map((item) => (
                        <button
                          key={item.val}
                          onClick={() => setRPM(item.val)}
                          className={`py-1 rounded-lg border transition-colors ${
                            config.rotorSpeedRPM === item.val
                              ? 'bg-amber-500/20 border-amber-500 text-amber-600 dark:text-amber-300 font-bold'
                              : 'bg-canvas-light dark:bg-surface-dark border-border-light dark:border-border-dark text-zinc-600 dark:text-zinc-400'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    {/* Precise Step Jogging */}
                    <div className="pt-2 border-t border-border-light dark:border-border-dark flex items-center justify-between text-[11px]">
                      <span className="text-zinc-500">Manual Angle Step:</span>
                      <div className="flex items-center gap-1 font-mono">
                        {[-15, -1, 1, 15].map((delta) => (
                          <button
                            key={delta}
                            onClick={() => stepManualAngle(delta)}
                            className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 border border-border-light dark:border-border-dark"
                          >
                            {delta > 0 ? `+${delta}°` : `${delta}°`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= STEP 5: ELECTRICAL LOAD CIRCUIT ================= */}
            {matchesSearch('load resistance ohms power voltage current circuit lenz') && (
              <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-3">
                <button
                  onClick={() => toggleSection('electrical')}
                  className="w-full flex items-center justify-between font-semibold text-slate-800 dark:text-zinc-200 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">5.</span>
                    <span>Electrical Load Circuit</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-mono">
                      ✓ Affects Simulation
                    </span>
                  </div>
                  <span>{expandedSections.electrical ? '▾' : '▸'}</span>
                </button>

                {expandedSections.electrical && (
                  <div className="space-y-3 pt-1">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-600 dark:text-zinc-400">Load Resistance (R_L)</span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                          {config.loadResistance} Ω
                        </span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="200"
                        step="1"
                        value={config.loadResistance}
                        onChange={(e) => setLoadResistance(Number(e.target.value))}
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono p-2 bg-canvas-light dark:bg-surface-dark rounded-lg">
                      <div>
                        <span className="text-zinc-400 block text-[9px]">Internal Resistance r:</span>
                        <span className="font-bold text-amber-500">{state.internalResistance.toFixed(3)} Ω</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block text-[9px]">Terminal Voltage:</span>
                        <span className="font-bold text-cyan-400">{state.terminalVoltage.toFixed(2)} V</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block text-[9px]">Load Current I:</span>
                        <span className="font-bold text-emerald-500">{state.current.toFixed(2)} A</span>
                      </div>
                      <div>
                        <span className="text-zinc-400 block text-[9px]">Lenz Counter-Torque:</span>
                        <span className="font-bold text-purple-400">{state.counterTorque.toFixed(3)} N·m</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= STEP 6: VISUALIZATION & OVERLAYS ================= */}
            {matchesSearch('visibility layer xray exploded housing shaft rotor coil magnet flow') && (
              <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-3">
                <button
                  onClick={() => toggleSection('visibility')}
                  className="w-full flex items-center justify-between font-semibold text-slate-800 dark:text-zinc-200 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-blue-500 font-bold">6.</span>
                    <span>Visual Layers &amp; Overlays</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500 font-mono">
                      ◌ Visualization Only
                    </span>
                  </div>
                  <span>{expandedSections.visibility ? '▾' : '▸'}</span>
                </button>

                {expandedSections.visibility && (
                  <div className="space-y-3 pt-1">
                    {/* Layer Checkboxes */}
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <label className="flex items-center gap-2 p-1.5 bg-canvas-light dark:bg-surface-dark rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.showHousing}
                          onChange={(e) => setConfig({ showHousing: e.target.checked })}
                          className="accent-amber-500"
                        />
                        <span>Outer Housing</span>
                      </label>

                      <label className="flex items-center gap-2 p-1.5 bg-canvas-light dark:bg-surface-dark rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.showRotorCore !== false}
                          onChange={(e) => setConfig({ showRotorCore: e.target.checked })}
                          className="accent-amber-500"
                        />
                        <span>Rotor Core</span>
                      </label>

                      <label className="flex items-center gap-2 p-1.5 bg-canvas-light dark:bg-surface-dark rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.showCoils !== false}
                          onChange={(e) => setConfig({ showCoils: e.target.checked })}
                          className="accent-amber-500"
                        />
                        <span>Armature Coils</span>
                      </label>

                      <label className="flex items-center gap-2 p-1.5 bg-canvas-light dark:bg-surface-dark rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.showShaft !== false}
                          onChange={(e) => setConfig({ showShaft: e.target.checked })}
                          className="accent-amber-500"
                        />
                        <span>Drive Shaft</span>
                      </label>

                      <label className="flex items-center gap-2 p-1.5 bg-canvas-light dark:bg-surface-dark rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.showMagnets !== false}
                          onChange={(e) => setConfig({ showMagnets: e.target.checked })}
                          className="accent-amber-500"
                        />
                        <span>Field Magnets</span>
                      </label>

                      <label className="flex items-center gap-2 p-1.5 bg-canvas-light dark:bg-surface-dark rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.showCollector !== false}
                          onChange={(e) => setConfig({ showCollector: e.target.checked, showBrushes: e.target.checked })}
                          className="accent-amber-500"
                        />
                        <span>Collector/Brushes</span>
                      </label>

                      <label className="flex items-center gap-2 p-1.5 bg-canvas-light dark:bg-surface-dark rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.showMagneticField}
                          onChange={(e) => setConfig({ showMagneticField: e.target.checked })}
                          className="accent-amber-500"
                        />
                        <span>Field Lines</span>
                      </label>

                      <label className="flex items-center gap-2 p-1.5 bg-canvas-light dark:bg-surface-dark rounded-lg cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.isXRayMode}
                          onChange={(e) => setConfig({ isXRayMode: e.target.checked, showHousing: true })}
                          className="accent-amber-500"
                        />
                        <span>X-Ray Housing</span>
                      </label>
                    </div>

                    {/* Current Flow Convention */}
                    <div className="pt-2 border-t border-border-light dark:border-border-dark flex items-center justify-between text-[11px]">
                      <span className="text-zinc-500">Current Flow Style:</span>
                      <div className="flex items-center gap-1 font-mono">
                        <button
                          onClick={() => setCurrentFlowType('electron')}
                          className={`px-2 py-0.5 rounded text-[10px] ${
                            config.currentFlowType === 'electron'
                              ? 'bg-amber-500 text-black font-bold'
                              : 'bg-canvas-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-zinc-500'
                          }`}
                        >
                          Electron Flow (– to +)
                        </button>
                        <button
                          onClick={() => setCurrentFlowType('conventional')}
                          className={`px-2 py-0.5 rounded text-[10px] ${
                            config.currentFlowType === 'conventional'
                              ? 'bg-amber-500 text-black font-bold'
                              : 'bg-canvas-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-zinc-500'
                          }`}
                        >
                          Conventional (+ to –)
                        </button>
                      </div>
                    </div>

                    {/* Exploded View Slider */}
                    <div className="space-y-1 pt-2 border-t border-border-light dark:border-border-dark">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-zinc-500">Exploded Separation</span>
                        <span className="font-mono text-amber-500">
                          {Math.round(config.explodedViewProgress * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.02"
                        value={config.explodedViewProgress}
                        onChange={(e) => setExplodedProgress(Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= STEP 7: LIVE PREDICTIONS & REVIEW ================= */}
            <div className="p-3 bg-gradient-to-br from-amber-500/10 via-surface-light to-cyan-500/10 dark:from-amber-950/30 dark:via-canvas-dark dark:to-cyan-950/30 rounded-xl border border-amber-500/40 space-y-2">
              <span className="font-mono text-[10px] uppercase font-bold text-amber-600 dark:text-amber-300 tracking-wider block">
                7. Live Physical Predictions &amp; Effects
              </span>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                <div className="p-2 bg-surface-light/80 dark:bg-surface-dark/80 rounded-lg border border-border-light dark:border-border-dark">
                  <div className="text-zinc-500 text-[9px]">Peak Induced EMF:</div>
                  <div className="text-amber-500 font-bold text-xs">{state.peakEMF.toFixed(1)} V</div>
                  <div className="text-[9px] text-zinc-400 mt-0.5">ℰ₀ = N·B·A·ω_e</div>
                </div>

                <div className="p-2 bg-surface-light/80 dark:bg-surface-dark/80 rounded-lg border border-border-light dark:border-border-dark">
                  <div className="text-zinc-500 text-[9px]">Electrical Frequency:</div>
                  <div className="text-cyan-400 font-bold text-xs">{state.electricalFrequency.toFixed(1)} Hz</div>
                  <div className="text-[9px] text-zinc-400 mt-0.5">f = (P·n)/120</div>
                </div>

                <div className="p-2 bg-surface-light/80 dark:bg-surface-dark/80 rounded-lg border border-border-light dark:border-border-dark">
                  <div className="text-zinc-500 text-[9px]">Delivered Power:</div>
                  <div className="text-emerald-500 font-bold text-xs">{state.loadPower.toFixed(2)} W</div>
                  <div className="text-[9px] text-zinc-400 mt-0.5">P = I²·R_L</div>
                </div>

                <div className="p-2 bg-surface-light/80 dark:bg-surface-dark/80 rounded-lg border border-border-light dark:border-border-dark">
                  <div className="text-zinc-500 text-[9px]">Lenz Counter-Torque:</div>
                  <div className="text-purple-400 font-bold text-xs">{state.counterTorque.toFixed(3)} N·m</div>
                  <div className="text-[9px] text-zinc-400 mt-0.5">τ = P / ω_m</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: INSPECT & 3D VIEWPOINTS                                            */}
        {/* ========================================================================= */}
        {activeTab === 'inspect' && (
          <div className="space-y-4">
            {/* View Notice */}
            <div className="p-2.5 bg-blue-500/10 dark:bg-blue-950/40 rounded-xl border border-blue-500/30 text-[10px] text-blue-700 dark:text-blue-300 leading-relaxed">
              <span className="font-bold">◌ Viewport Only:</span> Component inspection and camera positioning adjust only your viewing angle and component telemetry. Machine physics and configuration parameters are never modified.
            </div>

            {inspectedData ? (
              <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-3">
                <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-2">
                  <div>
                    <span className="text-[9px] uppercase font-mono text-zinc-400 block">
                      {inspectedData.category}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                      {inspectedData.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => focusComponent(config.inspectedComponent || 'coil')}
                      className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded-lg text-[10px] font-mono transition-colors shadow-xs flex items-center gap-1"
                      title="Center camera on this component"
                    >
                      <IconSearch className="w-3 h-3" />
                      <span>Dynamic Focus</span>
                    </button>
                    <button
                      onClick={() => setConfig({ inspectedComponent: null, activeSection: null })}
                      className="px-2 py-1 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-lg text-[10px] font-mono"
                      title="Clear inspection selection"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <p className="text-zinc-600 dark:text-zinc-300 text-xs leading-relaxed">
                  {inspectedData.role}
                </p>

                {/* Section Stepper */}
                {inspectedData.sections && (
                  <div className="p-2 bg-canvas-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark space-y-2">
                    <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-semibold block">
                      Axial Inspection Sections:
                    </span>
                    <div className="grid grid-cols-2 gap-1 font-mono text-[10px]">
                      {inspectedData.sections.map((sec) => (
                        <button
                          key={sec.id}
                          onClick={() => setActiveSection(sec.id)}
                          className={`p-1.5 rounded-lg border text-left transition-colors ${
                            config.activeSection === sec.id
                              ? 'bg-amber-500/20 border-amber-500 text-amber-600 dark:text-amber-300 font-bold'
                              : 'bg-surface-light dark:bg-canvas-dark border-border-light dark:border-border-dark text-zinc-500'
                          }`}
                        >
                          {sec.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Material Specs */}
                <div className="p-2 bg-canvas-light dark:bg-surface-dark rounded-lg text-[10px] font-mono space-y-1">
                  <div className="text-zinc-400 font-semibold">Material Specification:</div>
                  <div className="text-amber-600 dark:text-amber-300">{inspectedData.material}</div>
                </div>

                {/* Governing Law & Formula */}
                <div className="p-2 bg-canvas-light dark:bg-surface-dark rounded-lg text-[10px] font-mono space-y-1">
                  <div className="text-zinc-400 font-semibold">{inspectedData.governingLaw}:</div>
                  <div className="text-cyan-600 dark:text-cyan-400 font-bold">{inspectedData.formula}</div>
                </div>

                {/* Engineering Insights */}
                <div className="text-[11px] text-zinc-600 dark:text-zinc-300 leading-normal p-2.5 bg-zinc-100 dark:bg-zinc-900 rounded-lg">
                  <span className="font-semibold text-zinc-500 block text-[9px] uppercase font-mono mb-1">
                    Engineering Insights:
                  </span>
                  {inspectedData.engineeringNotes}
                </div>
              </div>
            ) : (
              <div className="p-5 text-center text-zinc-400 space-y-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-dashed border-border-light dark:border-border-dark">
                <div className="flex justify-center text-zinc-400">
                  <IconSearch className="w-8 h-8" />
                </div>
                <h4 className="font-semibold text-slate-800 dark:text-zinc-200">Select a Component to Inspect</h4>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Click on the Armature Coil, Field Magnets, Drive Shaft, Pulley, or Slip Rings in the 3D scene, or pick one below:
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-1.5 font-mono text-[10px]">
                  {[
                    { id: 'coil', label: 'Coil Windings' },
                    { id: 'magnets', label: 'Field Magnets' },
                    { id: 'shaft', label: 'Drive Shaft' },
                    { id: 'collector', label: 'Collector Assembly' },
                    { id: 'brushes', label: 'Carbon Brushes' },
                    { id: 'rotor', label: 'Rotor Assembly' },
                    { id: 'housing', label: 'Frame & Base' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      onClick={() => focusComponent(c.id)}
                      className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 hover:text-amber-500 border border-border-light dark:border-border-dark"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Camera Presets Grid */}
            <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800 dark:text-zinc-200 text-xs">
                  Camera Viewpoints:
                </span>
                <button
                  onClick={resetCameraView}
                  className="text-[10px] font-mono text-zinc-500 hover:text-amber-500 transition-colors"
                >
                  ↺ Reset View
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
                {[
                  { id: 'isometric', label: 'Isometric' },
                  { id: 'front', label: 'Front' },
                  { id: 'side', label: 'Side' },
                  { id: 'top', label: 'Top' },
                  { id: 'rotorCloseUp', label: 'Rotor' },
                  { id: 'coilCloseUp', label: 'Coil' },
                  { id: 'collectorCloseUp', label: 'Collector' },
                  { id: 'driveCloseUp', label: 'Drive Pulley' },
                  { id: 'fullMachine', label: 'Full Machine' },
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setCameraPreset(p.id as CameraPreset)}
                    className={`py-1.5 rounded-lg border text-center transition-colors ${
                      config.cameraPreset === p.id
                        ? 'bg-amber-500/20 border-amber-500 text-amber-600 dark:text-amber-300 font-bold'
                        : 'bg-canvas-light dark:bg-surface-dark border-border-light dark:border-border-dark text-zinc-500'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: THEORY & INTERACTIVE LABORATORY TOOLS                              */}
        {/* ========================================================================= */}
        {activeTab === 'learn' && (
          <div className="space-y-4">
            {/* Core Faraday Formula Card */}
            <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-2 font-mono">
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider block">
                Faraday-Lenz Law of Induction
              </span>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                ℰ = -N · (dΦ/dt) = N · B · A · ω_e · sin(θ_e)
              </div>
              <p className="text-[10px] text-zinc-500 leading-snug">
                Induced electromotive force depends on total active turns ({effectiveCoils * config.coilTurns} N), magnetic flux density ({config.magnetStrengthB.toFixed(2)} T), coil loop area ({state.coilArea.toFixed(4)} m²), and electrical angular speed ({state.electricalAngularVelocity.toFixed(1)} rad/s).
              </p>
            </div>

            {/* Synchronous Frequency Relation */}
            <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-1 font-mono">
              <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-bold uppercase tracking-wider block">
                Synchronous Frequency Relation
              </span>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                f = (P · n) / 120 = ({config.poleCount} · {config.rotorSpeedRPM}) / 120 = {state.electricalFrequency.toFixed(1)} Hz
              </div>
            </div>

            {/* Lenz Counter-Torque & Power */}
            <div className="p-3 bg-surface-light dark:bg-canvas-dark rounded-xl border border-border-light dark:border-border-dark space-y-1 font-mono">
              <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold uppercase tracking-wider block">
                Conservation of Energy &amp; Lenz Counter-Torque
              </span>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                τ_counter = P_elec / ω_m = {state.counterTorque.toFixed(3)} N·m
              </div>
              <p className="text-[10px] text-zinc-500 leading-snug">
                Lenz’s law ensures electrical power output is supplied by equal mechanical shaft torque from the prime mover.
              </p>
            </div>

            {/* Interactive Engineering Modal Triggers */}
            <div className="space-y-2 pt-1">
              <span className="font-semibold text-slate-900 dark:text-white text-xs block">
                Virtual Laboratory Tools:
              </span>

              {onOpenWhatIfModal && (
                <button
                  onClick={onOpenWhatIfModal}
                  className="w-full py-2 px-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-semibold text-xs rounded-xl border border-amber-500/30 transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <IconBolt className="w-3.5 h-3.5 text-amber-500" />
                    <span>&quot;What-If?&quot; Scenario Explorer</span>
                  </span>
                  <span>↗</span>
                </button>
              )}

              {onOpenCalcModal && (
                <button
                  onClick={onOpenCalcModal}
                  className="w-full py-2 px-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-semibold text-xs rounded-xl border border-cyan-500/30 transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <IconBolt className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Engineering Electrical Calculator</span>
                  </span>
                  <span>↗</span>
                </button>
              )}

              {onOpenQuiz && (
                <button
                  onClick={onOpenQuiz}
                  className="w-full py-2 px-3 bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-semibold text-xs rounded-xl border border-purple-500/30 transition-colors flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <IconCheck className="w-3.5 h-3.5 text-purple-500" />
                    <span>Interactive Knowledge Quiz</span>
                  </span>
                  <span>↗</span>
                </button>
              )}

              <button
                onClick={exportCSV}
                className="w-full py-2 px-3 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 font-mono text-xs rounded-xl border border-border-light dark:border-border-dark transition-colors flex items-center justify-center gap-2"
              >
                <IconBookmark className="w-3.5 h-3.5" />
                <span>Export Simulation CSV Telemetry</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= PRESET OVERWRITE CONFIRMATION MODAL ================= */}
      {pendingPresetToLoad && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-amber-500/50 rounded-2xl p-4 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2.5 text-amber-500">
              <IconConstruction className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Overwrite Custom Configuration?
              </h3>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              You are currently working in a <strong>Custom Configuration</strong> ({customConfigName}). Loading preset <span className="font-mono text-amber-600 dark:text-amber-400 font-bold">&quot;{pendingPresetToLoad}&quot;</span> will overwrite your active customized machine parameters.
            </p>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={cancelLoadPreset}
                className="flex-1 py-2 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-mono text-xs font-semibold transition-colors"
              >
                Keep Custom
              </button>
              <button
                onClick={confirmLoadPreset}
                className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs font-bold transition-colors shadow-sm"
              >
                Overwrite &amp; Load
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
