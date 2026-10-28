'use client';

/**
 * REDESIGNED PRIMARY SIMULATION HUD (PHASE 7 COMPREHENSION & HERO 3D)
 * 
 * Provides an unmistakable visual hierarchy:
 * 1. WHAT AM I LOOKING AT? Process, anatomical scale, and cell type.
 * 2. WHICH PHASE AM I IN? High-contrast phase name and progress bar.
 * 3. IS THE SIMULATION PLAYING? Prominent ● PLAYING vs Ⅱ PAUSED status indicator.
 * 4. WHAT IS HAPPENING RIGHT NOW? Instant one-line biological summary.
 * 5. WHAT CHANGED? Canonical Before -> Now -> Next transition delta.
 * 6. WHAT HAPPENS NEXT? Direct preview of the upcoming biological event.
 * 
 * Preserves 3D canvas dominance (Visual Hero principle) with glassmorphism overlays.
 */

import React, { useState, useEffect } from 'react';
import { 
  MITOSIS_PHASE_METADATA, 
  MEIOSIS_PHASE_METADATA,
  OOGENESIS_PHASE_METADATA,
  SPERMATOGENESIS_PHASE_METADATA,
} from '../core/educationalMetadata.ts';
import { getPhaseDelta } from '../core/biologicalDeltaData.ts';
import { getActiveMicroEvent } from '../core/presentationState.ts';
import type { 
  CellStateSnapshot, 
  FailureScenario,
  BiologicalProcess,
  MitosisPhase,
  MeiosisPhase,
  OogenesisPhase,
  SpermatogenesisPhase
} from '../core/types.ts';

interface MitosisHUDProps {
  snapshot: CellStateSnapshot;
  isPaused: boolean;
  playbackSpeed: number;
  onOpenCustomization: () => void;
  onTogglePlay: () => void;
  onSelectPresetView: (view: 'FACE_ON' | 'EDGE_ON' | 'RESET') => void;
  onSelectScenario: (scenario: FailureScenario) => void;
  onSwitchProcess: (process: BiologicalProcess) => void;
  errorMessage: string | null;
  onClearError: () => void;
}

export const MitosisHUD: React.FC<MitosisHUDProps> = ({
  snapshot,
  isPaused,
  playbackSpeed,
  onOpenCustomization,
  onTogglePlay,
  onSelectPresetView,
  onSelectScenario,
  onSwitchProcess,
  errorMessage,
  onClearError
}) => {
  const [isDeltaCardOpen, setIsDeltaCardOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [activeTab, setActiveTab] = useState<'DELTA' | 'MECHANISM' | 'SIGNIFICANCE'>('DELTA');
  const [recentTransitionBanner, setRecentTransitionBanner] = useState<string | null>(null);

  const { metrics, spindleAssemblyCheckpoint, phase, phaseProgress, process, anatomicalContext, recentEvents } = snapshot;

  // Track latest biological event for momentary transition banner
  useEffect(() => {
    if (recentEvents && recentEvents.length > 0) {
      const latest = recentEvents[0];
      setRecentTransitionBanner(latest.name || latest.description);
      const timer = setTimeout(() => {
        setRecentTransitionBanner(null);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [recentEvents]);

  const getCurrentMetadata = () => {
    switch (process) {
      case 'OOGENESIS':
        return OOGENESIS_PHASE_METADATA[phase as OogenesisPhase];
      case 'SPERMATOGENESIS':
        return SPERMATOGENESIS_PHASE_METADATA[phase as SpermatogenesisPhase];
      case 'MEIOSIS':
        return MEIOSIS_PHASE_METADATA[phase as MeiosisPhase];
      default:
        return MITOSIS_PHASE_METADATA[phase as MitosisPhase];
    }
  };

  const currentMetadata = getCurrentMetadata();
  const deltaInfo = getPhaseDelta(process, phase);
  const activeMicroEvent = getActiveMicroEvent(process, phase, phaseProgress);

  // Check if at macro-anatomical scales (L0 to L3)
  const isMacroScale = !!anatomicalContext && (
    anatomicalContext.level === 'L0_HUMAN_BODY' ||
    anatomicalContext.level === 'L1_REPRODUCTIVE_SYSTEM' ||
    anatomicalContext.level === 'L2_ORGAN_OVARY_TESTIS' ||
    anatomicalContext.level === 'L3_TISSUE_CORTEX_TUBULE'
  );

  const getProcessColor = () => {
    switch (process) {
      case 'OOGENESIS': return { badge: 'bg-rose-950/80 text-rose-300 border-rose-600/50', dot: 'bg-rose-400' };
      case 'SPERMATOGENESIS': return { badge: 'bg-sky-950/80 text-sky-300 border-sky-600/50', dot: 'bg-sky-400' };
      case 'MEIOSIS': return { badge: 'bg-purple-950/80 text-purple-300 border-purple-600/50', dot: 'bg-purple-400' };
      default: return { badge: 'bg-cyan-950/80 text-cyan-300 border-cyan-600/50', dot: 'bg-cyan-400' };
    }
  };

  const pColor = getProcessColor();

  return (
    <>
      {/* 1. TOP MASTER HUD STATUS BAR */}
      <header 
        className="w-full bg-neutral-950/85 backdrop-blur-md border-b border-neutral-800/90 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs z-20 font-sans select-none"
        role="region"
        aria-label="Simulation Status HUD"
      >
        {/* Left: What am I looking at? (Process, Phase, Playback State) */}
        <div className="flex items-center gap-3">
          {/* Process Pill */}
          <div className={`px-2 py-0.5 rounded-full border text-[10px] font-bold font-mono tracking-wider flex items-center gap-1.5 ${pColor.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${pColor.dot} animate-pulse`} />
            <span>{process}</span>
          </div>

          {/* Current Phase & Progress */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-neutral-100 text-sm tracking-tight font-sans">
                {deltaInfo.title || phase}
              </span>
              <span className="text-[10px] text-cyan-400 font-mono font-semibold bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-800">
                {(phaseProgress * 100).toFixed(0)}%
              </span>
            </div>
            
            {/* Phase Progress Bar */}
            <div className="w-28 sm:w-36 bg-neutral-800/80 rounded-full h-1 mt-0.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-150"
                style={{ width: `${Math.min(100, Math.max(0, phaseProgress * 100))}%` }}
              />
            </div>
          </div>

          {/* Unmistakable Playback Status Indicator */}
          <button
            onClick={onTogglePlay}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold flex items-center gap-1.5 transition ${
              isPaused
                ? 'bg-amber-950/60 border-amber-600/60 text-amber-300 hover:bg-amber-900/60'
                : 'bg-emerald-950/60 border-emerald-600/60 text-emerald-300 hover:bg-emerald-900/60'
            }`}
            title={isPaused ? 'Click to Resume Playback (Space)' : 'Click to Pause Simulation (Space)'}
            aria-label={isPaused ? 'Simulation paused. Click to play.' : 'Simulation playing. Click to pause.'}
          >
            <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-ping'}`} />
            <span>{isPaused ? 'Ⅱ PAUSED' : `● PLAYING (${playbackSpeed}×)`}</span>
          </button>
        </div>

        {/* Center: Live Biological Summary / What's Happening Headline */}
        <div className="hidden lg:flex items-center gap-2 max-w-md xl:max-w-xl text-neutral-300 bg-neutral-900/80 border border-neutral-800/80 px-3 py-1 rounded-xl">
          <span className="text-cyan-400 font-bold font-mono text-[10px] uppercase tracking-wider shrink-0">
            NOW:
          </span>
          <p className="truncate text-[11px] font-medium leading-tight">
            <span className="text-cyan-300 font-semibold mr-1.5">{activeMicroEvent.title}:</span>
            {activeMicroEvent.currentState}
          </p>
          <button
            onClick={() => setIsDeltaCardOpen(!isDeltaCardOpen)}
            className="text-[10px] text-cyan-400 hover:text-cyan-200 underline font-mono shrink-0 ml-1"
          >
            {isDeltaCardOpen ? 'Hide' : 'Details'}
          </button>
        </div>

        {/* Right: Decoupled Biological Metrics & Settings */}
        <div className="flex items-center gap-2">
          {/* Universal Biological Metrics */}
          {isMacroScale ? (
            <div className="bg-neutral-900/90 border border-neutral-800 rounded-lg px-2.5 py-1 text-center font-mono">
              <span className="block text-[8px] uppercase tracking-wider text-neutral-500 font-semibold font-sans">
                Scale
              </span>
              <span className="text-[11px] font-bold text-cyan-300">
                {anatomicalContext?.level || 'Tissue'}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 font-mono text-center">
              <div className="bg-neutral-900/90 border border-neutral-800 rounded-lg px-2 py-0.5 min-w-[42px]" title="Ploidy state">
                <span className="block text-[8px] text-neutral-500 uppercase font-sans">Ploidy</span>
                <span className="text-[11px] font-bold text-cyan-400">{metrics.ploidy}</span>
              </div>
              <div className="bg-neutral-900/90 border border-neutral-800 rounded-lg px-2 py-0.5 min-w-[50px]" title="Chromosome count">
                <span className="block text-[8px] text-neutral-500 uppercase font-sans">Chr</span>
                <span className="text-[11px] font-bold text-amber-400">{metrics.chromosomeCount}</span>
              </div>
              <div className="bg-neutral-900/90 border border-neutral-800 rounded-lg px-2 py-0.5 min-w-[50px]" title="Chromatid count">
                <span className="block text-[8px] text-neutral-500 uppercase font-sans">Chrt</span>
                <span className="text-[11px] font-bold text-rose-400">{metrics.chromatidCount}</span>
              </div>
              <div className="bg-neutral-900/90 border border-neutral-800 rounded-lg px-2 py-0.5 min-w-[42px]" title="DNA content (C-value)">
                <span className="block text-[8px] text-neutral-500 uppercase font-sans">DNA</span>
                <span className="text-[11px] font-bold text-emerald-400">{metrics.dnaContent}</span>
              </div>
            </div>
          )}

          {/* Spindle Assembly Checkpoint Badge */}
          <div className={`hidden sm:flex px-2 py-1 rounded-lg border font-mono text-[10px] items-center gap-1.5 ${
            spindleAssemblyCheckpoint.satisfied
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-rose-950/70 border-rose-500/50 text-rose-300'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${spindleAssemblyCheckpoint.satisfied ? 'bg-emerald-400' : 'bg-rose-500 animate-ping'}`} />
            <span>SAC: {spindleAssemblyCheckpoint.satisfied ? 'SATISFIED' : 'WAIT'}</span>
          </div>

          {/* Camera Preset Quick Buttons */}
          <div className="hidden md:flex items-center bg-neutral-900 p-0.5 rounded-lg border border-neutral-800 text-[11px] font-mono">
            <button
              onClick={() => onSelectPresetView('FACE_ON')}
              className="px-1.5 py-0.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition"
              title="Face-on Equatorial Plate View"
            >
              Face
            </button>
            <button
              onClick={() => onSelectPresetView('EDGE_ON')}
              className="px-1.5 py-0.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition"
              title="Edge-on Spindle Pole View"
            >
              Edge
            </button>
            <button
              onClick={() => onSelectPresetView('RESET')}
              className="px-1.5 py-0.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition"
              title="Reset Camera Orientation"
            >
              ↺
            </button>
          </div>

          {/* Configuration & Customization Drawer Trigger */}
          <button
            onClick={onOpenCustomization}
            className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-cyan-300 border border-neutral-700 rounded-lg text-xs font-semibold font-mono flex items-center gap-1.5 transition shadow"
            title="Open Simulation Customization & Layers"
          >
            <span>⚙️ Config</span>
          </button>
        </div>
      </header>

      {/* 2. EVENT-DRIVEN MOMENTARY TRANSITION BANNER (Synchronized Highlighting) */}
      {recentTransitionBanner && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="bg-neutral-950/90 backdrop-blur-md border border-cyan-500/70 text-cyan-200 px-4 py-1.5 rounded-full shadow-2xl text-xs font-mono flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-bold tracking-wider text-cyan-300">CHANGE NOW:</span>
            <span className="text-neutral-100 font-sans font-medium">{recentTransitionBanner}</span>
          </div>
        </div>
      )}

      {/* 3. "WHAT CHANGED?" / BIOLOGICAL DELTA OVERLAY CARD */}
      {isDeltaCardOpen && (
        <aside 
          className="absolute top-24 sm:top-28 left-3 sm:left-4 z-20 w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] bg-neutral-950/90 backdrop-blur-md border border-neutral-800/90 rounded-2xl shadow-2xl overflow-hidden text-xs text-neutral-200 font-sans animate-in fade-in duration-150"
          aria-label="Biological Stage Delta & Explanations"
        >
          {/* Card Header */}
          <div className="p-3 border-b border-neutral-800 flex items-center justify-between bg-neutral-900/60">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-cyan-400 font-mono uppercase tracking-wider">
                  Phase Understanding
                </span>
                <span className="text-[9px] bg-neutral-800 text-neutral-400 px-1.5 py-0.2 rounded font-mono">
                  {process}
                </span>
              </div>
              <h3 className="font-extrabold text-neutral-100 text-sm mt-0.5">{deltaInfo.title}</h3>
            </div>
            <button
              onClick={() => setIsDeltaCardOpen(false)}
              className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition"
              aria-label="Collapse Biological Delta Card"
            >
              −
            </button>
          </div>

          {/* Depth Tabs */}
          <div className="flex bg-neutral-950 p-1 border-b border-neutral-800/80 text-[10px] font-mono">
            <button
              onClick={() => setActiveTab('DELTA')}
              className={`flex-1 py-1 rounded-lg transition ${
                activeTab === 'DELTA' ? 'bg-neutral-800 text-cyan-300 font-bold' : 'text-neutral-400'
              }`}
            >
              What Changed?
            </button>
            <button
              onClick={() => setActiveTab('MECHANISM')}
              className={`flex-1 py-1 rounded-lg transition ${
                activeTab === 'MECHANISM' ? 'bg-neutral-800 text-indigo-300 font-bold' : 'text-neutral-400'
              }`}
            >
              Mechanism
            </button>
            <button
              onClick={() => setActiveTab('SIGNIFICANCE')}
              className={`flex-1 py-1 rounded-lg transition ${
                activeTab === 'SIGNIFICANCE' ? 'bg-neutral-800 text-amber-300 font-bold' : 'text-neutral-400'
              }`}
            >
              Significance
            </button>
          </div>

          {/* Content Area */}
          <div className="p-3.5 space-y-3 max-h-96 overflow-y-auto">
            {/* Tab 1: Before -> Now -> Next Delta */}
            {activeTab === 'DELTA' && (
              <div className="space-y-2.5">
                {/* Before */}
                <div className="p-2 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 uppercase font-mono mb-1">
                    <span>⏪ BEFORE:</span>
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-relaxed">
                    {activeMicroEvent.previousState || deltaInfo.before}
                  </p>
                </div>

                {/* Now */}
                <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-800/50">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-cyan-300 uppercase font-mono mb-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>WHAT&apos;S HAPPENING NOW:</span>
                  </div>
                  <p className="text-[11px] text-neutral-100 font-medium leading-relaxed">
                    {activeMicroEvent.currentState || deltaInfo.now}
                  </p>
                  <div className="mt-2 pt-2 border-t border-cyan-800/40 text-[10px] text-cyan-200 space-y-1">
                    <div>
                      <strong className="text-cyan-400 font-mono">KEY CHANGE: </strong>
                      {activeMicroEvent.title || deltaInfo.keyChange}
                    </div>
                    {activeMicroEvent.biologicalCause && (
                      <div>
                        <strong className="text-indigo-400 font-mono">MOLECULAR TRIGGER: </strong>
                        {activeMicroEvent.biologicalCause}
                      </div>
                    )}
                  </div>
                </div>

                {/* Next */}
                <div className="p-2 rounded-xl bg-neutral-900/60 border border-neutral-800/80">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 uppercase font-mono mb-1">
                    <span>WHAT HAPPENS NEXT:</span>
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-relaxed">
                    {activeMicroEvent.nextState || deltaInfo.next}
                  </p>
                </div>
              </div>
            )}

            {/* Tab 2: Molecular Mechanism */}
            {activeTab === 'MECHANISM' && currentMetadata && (
              <div className="space-y-2">
                <p className="text-neutral-300 leading-relaxed text-[11px]">
                  {currentMetadata.description}
                </p>
                <div className="p-2.5 bg-neutral-900/80 border border-neutral-800 rounded-xl space-y-1">
                  <span className="font-bold text-indigo-400 block text-[10px] uppercase tracking-wider font-mono">
                    Molecular Milestone
                  </span>
                  <p className="text-[11px] text-neutral-300 leading-relaxed">
                    {currentMetadata.molecularMilestone}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-neutral-400 block mb-1 text-[10px] uppercase tracking-wider font-mono">
                    Key Structures:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {currentMetadata.keyStructures.map((struct, i) => (
                      <span key={i} className="bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded text-[10px] border border-neutral-700 font-mono">
                        {struct}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Biological Significance */}
            {activeTab === 'SIGNIFICANCE' && currentMetadata && (
              <div className="p-2.5 bg-purple-950/30 border border-purple-800/40 rounded-xl space-y-1.5">
                <span className="font-bold text-purple-300 block text-[10px] uppercase tracking-wider font-mono">
                  Biological &amp; Evolutionary Significance
                </span>
                <p className="text-[11px] text-purple-200 leading-relaxed">
                  {currentMetadata.whyItMatters}
                </p>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* 4. REOPEN DELTA CARD MINI-BUTTON (When collapsed) */}
      {!isDeltaCardOpen && (
        <button
          onClick={() => setIsDeltaCardOpen(true)}
          className="absolute top-24 sm:top-28 left-3 sm:left-4 z-20 bg-neutral-900/90 hover:bg-neutral-800 text-neutral-200 border border-neutral-800 rounded-full px-3 py-1 shadow-lg text-[11px] font-mono flex items-center gap-1.5 transition"
        >
          <span>What Changed?</span>
        </button>
      )}

      {/* 5. ERROR MESSAGE TOAST */}
      {errorMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-rose-950/95 border border-rose-500 text-rose-200 px-4 py-2.5 rounded-xl shadow-2xl text-xs flex items-center gap-3">
          <span>{errorMessage}</span>
          <button onClick={onClearError} className="font-bold text-white hover:text-rose-300">✕</button>
        </div>
      )}
    </>
  );
};
