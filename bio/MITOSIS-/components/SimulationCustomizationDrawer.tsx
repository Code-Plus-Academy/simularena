'use client';

/**
 * SIMULATION CUSTOMIZATION & ACTIVE CONFIGURATION DRAWER (PHASE 7)
 * 
 * Reorganizes all simulation controls into 4 strict, non-competing categories:
 * 1. Simulation & Biological Parameters (SAC, cleavage, age, LH surge, fertilization, failure scenarios)
 * 2. Visualization (18 layer toggles grouped into architecture, spindle, chromosomes, reproductive)
 * 3. Inspection (presets, focus target, isolation)
 * 4. Active Configuration Summary (shows exact state of the system)
 * 
 * Uses progressive disclosure: Basic vs Advanced controls.
 */

import React, { useState } from 'react';
import type { 
  CellStateSnapshot, 
  VisualizationLayerConfig, 
  FailureScenario, 
  BiologicalProcess,
  SimulationPhase 
} from '../core/types.ts';

interface SimulationCustomizationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: CellStateSnapshot;
  layers: VisualizationLayerConfig;
  onToggleLayer: (layerKey: keyof VisualizationLayerConfig) => void;
  onSelectPresetView: (view: 'FACE_ON' | 'EDGE_ON' | 'RESET') => void;
  onSelectScenario: (scenario: FailureScenario, process?: BiologicalProcess) => void;
  onPerturbKinetochore: () => void;
  onRepairKinetochore: () => void;
  onTriggerCohesinCleavage: () => void;
  onSetDevelopmentalAge?: (years: number) => void;
  onTriggerLhSurge?: () => void;
  onTriggerFertilization?: () => void;
  selectedEntityId: string | null;
  isIsolated: boolean;
  onToggleIsolation: () => void;
  onFocusEntity: () => void;
  playbackSpeed: number;
}

export const SimulationCustomizationDrawer: React.FC<SimulationCustomizationDrawerProps> = ({
  isOpen,
  onClose,
  snapshot,
  layers,
  onToggleLayer,
  onSelectPresetView,
  onSelectScenario,
  onPerturbKinetochore,
  onRepairKinetochore,
  onTriggerCohesinCleavage,
  onSetDevelopmentalAge,
  onTriggerLhSurge,
  onTriggerFertilization,
  selectedEntityId,
  isIsolated,
  onToggleIsolation,
  onFocusEntity,
  playbackSpeed
}) => {
  const [activeTab, setActiveTab] = useState<'SIMULATION' | 'VISUALIZATION' | 'INSPECTION' | 'SUMMARY'>('SUMMARY');
  const [showAdvancedParams, setShowAdvancedParams] = useState<boolean>(false);

  if (!isOpen) return null;

  const { process, phase, activeScenario, spindleAssemblyCheckpoint, developmentalAgeYears } = snapshot;

  const totalActiveLayers = Object.values(layers).filter(Boolean).length;
  const totalLayers = Object.keys(layers).length;

  return (
    <aside 
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-neutral-900/95 backdrop-blur-xl border-l border-neutral-800 shadow-2xl flex flex-col text-neutral-200 select-none animate-in slide-in-from-right duration-200"
      aria-label="Simulation Customization & Configuration"
    >
      {/* Header */}
      <div className="p-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/70">
        <div>
          <h2 className="text-sm font-bold text-neutral-100 flex items-center gap-2">
            <span>⚙️ Simulation Configuration</span>
          </h2>
          <p className="text-[11px] text-neutral-400 font-mono">
            {process} · {phase}
          </p>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center transition"
          aria-label="Close configuration drawer"
        >
          ✕
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-800 bg-neutral-950/40 text-xs font-mono p-1 gap-1">
        <button
          onClick={() => setActiveTab('SUMMARY')}
          className={`flex-1 py-1.5 px-2 rounded-lg transition font-medium text-center ${
            activeTab === 'SUMMARY'
              ? 'bg-neutral-800 text-cyan-300 font-bold shadow'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Summary
        </button>
        <button
          onClick={() => setActiveTab('SIMULATION')}
          className={`flex-1 py-1.5 px-2 rounded-lg transition font-medium text-center ${
            activeTab === 'SIMULATION'
              ? 'bg-neutral-800 text-cyan-300 font-bold shadow'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Simulation
        </button>
        <button
          onClick={() => setActiveTab('VISUALIZATION')}
          className={`flex-1 py-1.5 px-2 rounded-lg transition font-medium text-center ${
            activeTab === 'VISUALIZATION'
              ? 'bg-neutral-800 text-cyan-300 font-bold shadow'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Visuals ({totalActiveLayers})
        </button>
        <button
          onClick={() => setActiveTab('INSPECTION')}
          className={`flex-1 py-1.5 px-2 rounded-lg transition font-medium text-center ${
            activeTab === 'INSPECTION'
              ? 'bg-neutral-800 text-cyan-300 font-bold shadow'
              : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          Camera
        </button>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-sans">
        
        {/* 1. TAB: ACTIVE CONFIGURATION SUMMARY */}
        {activeTab === 'SUMMARY' && (
          <div className="space-y-3">
            <div className="p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl space-y-2">
              <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                Current Active Configuration
              </span>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px]">Process</span>
                  <span className="font-bold text-cyan-400 font-mono">{process}</span>
                </div>
                <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px]">Phase</span>
                  <span className="font-bold text-amber-300 font-mono">{phase}</span>
                </div>
                <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px]">Playback Speed</span>
                  <span className="font-bold text-neutral-200 font-mono">{playbackSpeed}×</span>
                </div>
                <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px]">Active Scenario</span>
                  <span className={`font-bold font-mono text-[11px] ${activeScenario === 'NONE' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {activeScenario === 'NONE' ? 'Canonical Normal' : activeScenario}
                  </span>
                </div>
                <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px]">Inspection Target</span>
                  <span className="font-bold text-neutral-200 font-mono">
                    {selectedEntityId ? selectedEntityId : 'Whole Cell'}
                  </span>
                </div>
                <div className="bg-neutral-900/80 p-2 rounded-lg border border-neutral-800">
                  <span className="text-neutral-500 block text-[10px]">Active Layers</span>
                  <span className="font-bold text-cyan-300 font-mono">{totalActiveLayers} / {totalLayers}</span>
                </div>
              </div>
            </div>

            {/* Invariant Status */}
            <div className="p-3 bg-neutral-950/70 border border-neutral-800 rounded-xl space-y-2">
              <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                Biological Invariant Gates
              </span>
              <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-neutral-900/80 border border-neutral-800">
                <span className="text-neutral-300">Spindle Assembly Checkpoint (SAC)</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                  spindleAssemblyCheckpoint.satisfied
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                    : 'bg-rose-950 text-rose-300 border border-rose-700/60'
                }`}>
                  {spindleAssemblyCheckpoint.satisfied ? 'SATISFIED' : 'TENSION WAIT'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-neutral-900/80 border border-neutral-800">
                <span className="text-neutral-300">Cohesin Ring Status</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-neutral-800 text-neutral-300 border border-neutral-700">
                  {snapshot.cohesinState}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-neutral-400 leading-relaxed italic">
              Controls in this panel modify either the <strong>Simulation State</strong> (actual biology) or <strong>Visualization</strong> (rendering layers). Playback time and camera angles are preserved independently.
            </p>
          </div>
        )}

        {/* 2. TAB: SIMULATION / BIOLOGICAL PARAMETERS */}
        {activeTab === 'SIMULATION' && (
          <div className="space-y-4">
            {/* Spindle Assembly & Cohesin Parameters */}
            <div className="space-y-2">
              <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                Cell Division Checkpoints
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onPerturbKinetochore}
                  className="p-2.5 rounded-xl bg-amber-950/50 hover:bg-amber-900/70 border border-amber-600/50 text-amber-200 font-medium text-left transition"
                >
                  <span className="block font-bold text-xs">Perturb SAC</span>
                  <span className="text-[10px] text-amber-300/80 block mt-0.5">Unattach kinetochore (hinder anaphase)</span>
                </button>
                <button
                  onClick={onRepairKinetochore}
                  className="p-2.5 rounded-xl bg-emerald-950/50 hover:bg-emerald-900/70 border border-emerald-600/50 text-emerald-200 font-medium text-left transition"
                >
                  <span className="block font-bold text-xs">Repair SAC</span>
                  <span className="text-[10px] text-emerald-300/80 block mt-0.5">Restore bipolar tension & satisfy gate</span>
                </button>
              </div>

              <button
                onClick={onTriggerCohesinCleavage}
                className="w-full p-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/50 text-rose-200 font-bold text-left transition flex items-center justify-between"
              >
                <div>
                  <span className="block text-xs">Advance Transition / Cleave Cohesin</span>
                  <span className="text-[10px] text-rose-300/80 block mt-0.5">Cleave cohesin rings synchronously via Separase</span>
                </div>
                <span className="text-base">⚡</span>
              </button>
            </div>

            {/* Gametogenesis Specialized Triggers */}
            {(process === 'OOGENESIS' || process === 'SPERMATOGENESIS') && (
              <div className="space-y-3 pt-2 border-t border-neutral-800">
                <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                  Reproductive & Endocrine Triggers
                </span>

                {process === 'OOGENESIS' && (
                  <>
                    {onSetDevelopmentalAge && developmentalAgeYears !== undefined && (
                      <div className="bg-neutral-950/80 p-3 rounded-xl border border-neutral-800 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-neutral-300 text-xs font-semibold">Developmental Age</span>
                          <span className="text-rose-400 font-bold font-mono text-xs">{developmentalAgeYears} Years</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={50}
                          step={1}
                          value={developmentalAgeYears}
                          onChange={(e) => onSetDevelopmentalAge(Number(e.target.value))}
                          className="w-full accent-rose-500 cursor-pointer"
                        />
                        <span className="text-[10px] text-neutral-500 block">Dictyate arrest latency in ovarian cortex</span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      {onTriggerLhSurge && (
                        <button
                          onClick={onTriggerLhSurge}
                          className="p-2.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/70 border border-rose-600/50 text-rose-200 font-medium text-left transition"
                        >
                          <span className="block font-bold text-xs">Trigger LH Surge</span>
                          <span className="text-[10px] text-rose-300/80 block mt-0.5">Resume Meiosis I & GVBD</span>
                        </button>
                      )}
                      {onTriggerFertilization && (
                        <button
                          onClick={onTriggerFertilization}
                          className="p-2.5 rounded-xl bg-purple-950/50 hover:bg-purple-900/70 border border-purple-600/50 text-purple-200 font-medium text-left transition"
                        >
                          <span className="block font-bold text-xs">Fertilization</span>
                          <span className="text-[10px] text-purple-300/80 block mt-0.5">PLC-zeta Ca²⁺ waves & PB2</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Failure Scenarios */}
            <div className="space-y-2 pt-2 border-t border-neutral-800">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                  What-If Perturbations
                </span>
                <button
                  onClick={() => setShowAdvancedParams(!showAdvancedParams)}
                  className="text-[10px] text-cyan-400 hover:text-cyan-300"
                >
                  {showAdvancedParams ? 'Hide Details' : 'Show All Scenarios'}
                </button>
              </div>

              {showAdvancedParams && (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {[
                    { id: 'NONE' as FailureScenario, label: 'Canonical Normal (No Defect)' },
                    { id: 'SAC_INHIBITED_NOCODAZOLE' as FailureScenario, label: 'SAC Inhibited (Nocodazole)' },
                    { id: 'NON_DEGRADABLE_SECURIN' as FailureScenario, label: 'Non-Degradable Securin Mutant' },
                    { id: 'PREMATURE_COHESIN_CLEAVAGE' as FailureScenario, label: 'Premature Cohesin Cleavage' },
                    { id: 'RECOMBINATION_DEFICIENT_SPO11' as FailureScenario, label: 'Spo11 Deficiency (Aneuploidy)' },
                    { id: 'SGO1_DEPLETION_PREMATURE_SEPARATION' as FailureScenario, label: 'Sgo1 Depletion' }
                  ].map((scen) => (
                    <button
                      key={scen.id}
                      onClick={() => onSelectScenario(scen.id)}
                      className={`w-full p-2 rounded-lg text-left text-xs transition border flex justify-between items-center ${
                        activeScenario === scen.id
                          ? 'bg-rose-950/80 border-rose-500 text-rose-200 font-bold'
                          : 'bg-neutral-950/60 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                      }`}
                    >
                      <span>{scen.label}</span>
                      {activeScenario === scen.id && <span className="text-rose-400">● Active</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. TAB: VISUALIZATION LAYERS */}
        {activeTab === 'VISUALIZATION' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                3D Presentation Layers ({totalActiveLayers}/{totalLayers})
              </span>
            </div>

            {/* Group 1: Cellular Architecture */}
            <div className="space-y-1 bg-neutral-950/60 p-2.5 rounded-xl border border-neutral-800">
              <span className="text-[10px] font-bold text-neutral-400 block mb-1 uppercase tracking-wider font-mono">
                Cellular Envelope & Cortex
              </span>
              {(['cellCortex', 'nuclearEnvelope', 'contractileRing', 'polarBodies'] as (keyof VisualizationLayerConfig)[]).map((key) => (
                <label key={key} className="flex items-center justify-between cursor-pointer hover:bg-neutral-800/40 p-1.5 rounded-lg">
                  <span className="text-neutral-300 text-xs capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <input
                    type="checkbox"
                    checked={layers[key] ?? false}
                    onChange={() => onToggleLayer(key)}
                    className="accent-cyan-500 w-4 h-4 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>

            {/* Group 2: Spindle Apparatus */}
            <div className="space-y-1 bg-neutral-950/60 p-2.5 rounded-xl border border-neutral-800">
              <span className="text-[10px] font-bold text-neutral-400 block mb-1 uppercase tracking-wider font-mono">
                Spindle Apparatus & Microtubules
              </span>
              {(['spindleApparatus', 'astralMicrotubules', 'interpolarMicrotubules', 'kinetochoreMicrotubules'] as (keyof VisualizationLayerConfig)[]).map((key) => (
                <label key={key} className="flex items-center justify-between cursor-pointer hover:bg-neutral-800/40 p-1.5 rounded-lg">
                  <span className="text-neutral-300 text-xs capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <input
                    type="checkbox"
                    checked={layers[key] ?? false}
                    onChange={() => onToggleLayer(key)}
                    className="accent-cyan-500 w-4 h-4 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>

            {/* Group 3: Chromosomes & Genetics */}
            <div className="space-y-1 bg-neutral-950/60 p-2.5 rounded-xl border border-neutral-800">
              <span className="text-[10px] font-bold text-neutral-400 block mb-1 uppercase tracking-wider font-mono">
                Chromosomes, Kinetochores & Cohesin
              </span>
              {(['chromosomes', 'chromatin', 'kinetochores', 'cohesinRings', 'checkpointSignals', 'bivalents', 'synaptonemalComplex', 'crossovers'] as (keyof VisualizationLayerConfig)[]).map((key) => (
                <label key={key} className="flex items-center justify-between cursor-pointer hover:bg-neutral-800/40 p-1.5 rounded-lg">
                  <span className="text-neutral-300 text-xs capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <input
                    type="checkbox"
                    checked={layers[key] ?? false}
                    onChange={() => onToggleLayer(key)}
                    className="accent-cyan-500 w-4 h-4 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>

            {/* Group 4: Reproductive Niche */}
            <div className="space-y-1 bg-neutral-950/60 p-2.5 rounded-xl border border-neutral-800">
              <span className="text-[10px] font-bold text-neutral-400 block mb-1 uppercase tracking-wider font-mono">
                Reproductive Niche & Gamete Structures
              </span>
              {(['follicleStructure', 'bloodTestisBarrier', 'spermAxoneme', 'calciumWaves'] as (keyof VisualizationLayerConfig)[]).map((key) => (
                <label key={key} className="flex items-center justify-between cursor-pointer hover:bg-neutral-800/40 p-1.5 rounded-lg">
                  <span className="text-neutral-300 text-xs capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <input
                    type="checkbox"
                    checked={layers[key] ?? false}
                    onChange={() => onToggleLayer(key)}
                    className="accent-cyan-500 w-4 h-4 rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* 4. TAB: INSPECTION & CAMERA CONTROLS */}
        {activeTab === 'INSPECTION' && (
          <div className="space-y-3">
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
              Camera Angles & Object Framing
            </span>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => onSelectPresetView('FACE_ON')}
                className="p-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-medium text-center transition"
              >
                <span className="block font-bold text-xs">Face-On</span>
                <span className="text-[9px] text-neutral-400">Metaphase Plate</span>
              </button>
              <button
                onClick={() => onSelectPresetView('EDGE_ON')}
                className="p-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-medium text-center transition"
              >
                <span className="block font-bold text-xs">Edge-On</span>
                <span className="text-[9px] text-neutral-400">Spindle Axis</span>
              </button>
              <button
                onClick={() => onSelectPresetView('RESET')}
                className="p-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-medium text-center transition"
              >
                <span className="block font-bold text-xs">Reset</span>
                <span className="text-[9px] text-neutral-400">Default Angle</span>
              </button>
            </div>

            {selectedEntityId && (
              <div className="p-3 bg-neutral-950/80 border border-neutral-800 rounded-xl space-y-2">
                <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider font-mono block">
                  Selected Object: {selectedEntityId}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={onFocusEntity}
                    className="flex-1 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-200 rounded-lg text-xs font-bold transition"
                  >
                    Focus Camera
                  </button>
                  <button
                    onClick={onToggleIsolation}
                    className={`flex-1 py-1.5 border rounded-lg text-xs font-bold transition ${
                      isIsolated
                        ? 'bg-amber-950 border-amber-600 text-amber-200'
                        : 'bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-neutral-200'
                    }`}
                  >
                    {isIsolated ? 'Exit Isolation' : 'Isolate Object'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
