'use client';

/**
 * PRODUCTION INTERACTIVE SIMULATION PLAYER & SCRUBBER (PHASE 7 REDESIGN)
 * 
 * Features:
 * - Proper interactive player behavior (Play / Pause / Step Forward / Step Backward)
 * - Continuous draggable scrubber with click-to-seek and drag-to-seek
 * - Unmistakable Playing vs Paused status indicator
 * - Continuous phase progression track with active state highlighting
 * - Formatted biological time readout (MM:SS) and tick counter
 * - Persistent biological event commentary ticker tied to state transitions
 * - Speed multipliers (0.25x, 0.5x, 1x, 2x, 5x)
 * - Quick trigger for Simulation Customization & Biological Parameters drawer
 */

import React, { useState, useRef } from 'react';
import type { SimulationPhase, CellStateSnapshot } from '../core/types.ts';
import { getActiveMicroEvent } from '../core/presentationState.ts';
import { IconPlay, IconPause, IconReset, IconSettings, IconStepBackward, IconStepForward } from '@/components/icons/AppIcons';

interface TimelineScrubberProps {
  snapshot: CellStateSnapshot;
  isPaused: boolean;
  playbackSpeed: number;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onSeekTick: (tick: number) => void;
  onSeekPhaseProgress?: (phase: SimulationPhase, progress: number) => void;
  onSpeedChange: (speed: number) => void;
  onJumpToPhase: (phase: SimulationPhase) => void;
  onOpenCustomization: () => void;
  onReset: () => void;
}

const MITOSIS_PHASES: { id: SimulationPhase; label: string; short: string }[] = [
  { id: 'INTERPHASE_G2', label: 'Interphase G2', short: 'G2' },
  { id: 'PROPHASE', label: 'Prophase', short: 'Pro' },
  { id: 'PROMETAPHASE', label: 'Prometaphase', short: 'Prometa' },
  { id: 'METAPHASE', label: 'Metaphase', short: 'Meta' },
  { id: 'ANAPHASE_A', label: 'Anaphase A', short: 'Ana A' },
  { id: 'ANAPHASE_B', label: 'Anaphase B', short: 'Ana B' },
  { id: 'TELOPHASE', label: 'Telophase', short: 'Telo' },
  { id: 'CYTOKINESIS', label: 'Cytokinesis', short: 'Cyto' },
  { id: 'DAUGHTER_G1', label: 'Daughter G1', short: 'G1' }
];

const MEIOSIS_PHASES: { id: SimulationPhase; label: string; short: string }[] = [
  { id: 'PREMEIOTIC_G1', label: 'Premeiotic G1', short: 'G1' },
  { id: 'PREMEIOTIC_S', label: 'Premeiotic S', short: 'S' },
  { id: 'LEPTOTENE', label: 'Leptotene', short: 'Lept' },
  { id: 'ZYGOTENE', label: 'Zygotene', short: 'Zygo' },
  { id: 'PACHYTENE', label: 'Pachytene', short: 'Pach' },
  { id: 'DIPLOTENE', label: 'Diplotene', short: 'Dipl' },
  { id: 'DIAKINESIS', label: 'Diakinesis', short: 'Diak' },
  { id: 'METAPHASE_I', label: 'Metaphase I', short: 'Meta I' },
  { id: 'ANAPHASE_I', label: 'Anaphase I', short: 'Ana I' },
  { id: 'TELOPHASE_I_CYTOKINESIS_I', label: 'Telo/Cyto I', short: 'Telo I' },
  { id: 'INTERKINESIS', label: 'Interkinesis', short: 'Interk' },
  { id: 'PROPHASE_II', label: 'Prophase II', short: 'Pro II' },
  { id: 'METAPHASE_II', label: 'Metaphase II', short: 'Meta II' },
  { id: 'ANAPHASE_II', label: 'Anaphase II', short: 'Ana II' },
  { id: 'TELOPHASE_II_CYTOKINESIS_II', label: 'Telo/Cyto II', short: 'Telo II' },
  { id: 'FOUR_HAPLOID_PRODUCTS', label: '4 Gametes', short: 'Gametes' }
];

const OOGENESIS_PHASES: { id: SimulationPhase; label: string; short: string }[] = [
  { id: 'OOGONIA_EXPANSION', label: 'Oogonia Expansion', short: 'Oogonia' },
  { id: 'DICTYATE_ARREST', label: 'Dictyate Arrest (GV)', short: 'Dictyate' },
  { id: 'FOLLICULAR_RECRUITMENT', label: 'Follicular Growth', short: 'Follicle' },
  { id: 'LH_SURGE_RESUMPTION', label: 'LH Surge', short: 'LH Surge' },
  { id: 'GERMINAL_VESICLE_BREAKDOWN', label: 'GVBD', short: 'GVBD' },
  { id: 'METAPHASE_I_ACENTROSOMAL', label: 'Meta I (Acentrosomal)', short: 'Meta I' },
  { id: 'FIRST_POLAR_BODY_EXTRUSION', label: 'PB1 Extrusion', short: 'PB1' },
  { id: 'METAPHASE_II_ARREST', label: 'MII Arrest (CSF)', short: 'MII Arrest' },
  { id: 'FERTILIZATION_ACTIVATION', label: 'Fertilization Activation', short: 'Fertilize' },
  { id: 'SECOND_POLAR_BODY_EXTRUSION', label: 'PB2 Extrusion', short: 'PB2' },
  { id: 'PRONUCLEAR_STAGE_2PN', label: 'Pronuclear Stage (2PN)', short: '2PN' }
];

const SPERMATOGENESIS_PHASES: { id: SimulationPhase; label: string; short: string }[] = [
  { id: 'SPERMATOGONIA_STEM_A', label: 'Stem Spermatogonia', short: 'Stem As' },
  { id: 'SPERMATOGONIA_COMMITTED_B', label: 'Committed Type B', short: 'Type B' },
  { id: 'PRIMARY_SPERMATOCYTE_PRELEPTOTENE', label: 'Preleptotene', short: 'Prelept' },
  { id: 'PRIMARY_SPERMATOCYTE_PROPHASE_I', label: 'Prophase I (XY)', short: 'Pro I' },
  { id: 'MEIOSIS_I_SPERMATOCYTE', label: 'Meiosis I Division', short: 'Mei I' },
  { id: 'SECONDARY_SPERMATOCYTE', label: 'Sec Spermatocytes', short: 'Sec Sp' },
  { id: 'MEIOSIS_II_SPERMATOCYTE', label: 'Meiosis II Division', short: 'Mei II' },
  { id: 'ROUND_SPERMATID', label: 'Round Spermatid', short: 'Spermatid' },
  { id: 'SPERMIOGENESIS_ELONGATION', label: 'Spermiogenesis Elongation', short: 'Elong' },
  { id: 'PROTAMINATION_TRANSITION', label: 'Protamination', short: 'Protamine' },
  { id: 'SPERMATOZOON_RELEASE', label: 'Spermatozoon Release', short: 'Sperm' }
];

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  snapshot,
  isPaused,
  playbackSpeed,
  onTogglePlay,
  onStepForward,
  onStepBackward,
  onSeekTick,
  onSeekPhaseProgress,
  onSpeedChange,
  onJumpToPhase,
  onOpenCustomization,
  onReset
}) => {
  const [showEventLog, setShowEventLog] = useState<boolean>(false);
  const scrubberRef = useRef<HTMLInputElement | null>(null);

  const { process, phase, phaseProgress, biologicalTimeSeconds, tick, recentEvents } = snapshot;

  const phasesList = 
    process === 'OOGENESIS' ? OOGENESIS_PHASES :
    process === 'SPERMATOGENESIS' ? SPERMATOGENESIS_PHASES :
    process === 'MEIOSIS' ? MEIOSIS_PHASES :
    MITOSIS_PHASES;

  const currentPhaseIndex = phasesList.findIndex((p) => p.id === phase);
  const totalPhases = phasesList.length;

  // Format biological time into MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Compute overall process progress across all phases
  const overallProgress = totalPhases > 0 
    ? ((Math.max(0, currentPhaseIndex) + Math.min(1, Math.max(0, phaseProgress))) / totalPhases) * 100 
    : 0;

  // Handle continuous dragging or clicking on the scrubber bar
  const handleScrubberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetPercent = parseFloat(e.target.value); // 0 to 100
    // Estimate target phase and within-phase progress from percentage
    const targetPhaseExact = (targetPercent / 100) * totalPhases;
    const targetPhaseIdx = Math.min(totalPhases - 1, Math.floor(targetPhaseExact));
    const targetPhase = phasesList[targetPhaseIdx];
    const targetPhaseProgress = Math.max(0.0, Math.min(1.0, targetPhaseExact - targetPhaseIdx));

    if (targetPhase) {
      if (onSeekPhaseProgress) {
        onSeekPhaseProgress(targetPhase.id, targetPhaseProgress);
      } else if (targetPhase.id !== phase) {
        onJumpToPhase(targetPhase.id);
      } else {
        // Seek within current phase keyframes
        const targetTick = Math.max(0, Math.floor(tick + (targetPercent - overallProgress) * 10));
        onSeekTick(targetTick);
      }
    }
  };

  const getProcessAccent = () => {
    switch (process) {
      case 'OOGENESIS': return { active: 'bg-rose-500 text-white shadow-rose-900/50', border: 'border-rose-400' };
      case 'SPERMATOGENESIS': return { active: 'bg-sky-500 text-white shadow-sky-900/50', border: 'border-sky-400' };
      case 'MEIOSIS': return { active: 'bg-purple-500 text-white shadow-purple-900/50', border: 'border-purple-400' };
      default: return { active: 'bg-cyan-500 text-neutral-950 font-bold shadow-cyan-900/50', border: 'border-cyan-300' };
    }
  };

  const accent = getProcessAccent();
  const latestEvent = recentEvents && recentEvents.length > 0 ? recentEvents[0] : null;

  return (
    <footer 
      className="absolute bottom-0 left-0 right-0 z-30 bg-neutral-950/90 backdrop-blur-xl border-t border-neutral-800/90 p-2 sm:p-3 flex flex-col gap-2 text-xs text-neutral-200 select-none shadow-2xl"
      role="region"
      aria-label="Simulation Playback Controller & Timeline"
    >
      {/* 1. TOP ROW: PHASE PROGRESSION TRACK */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-thin">
        {phasesList.map((item, idx) => {
          const isActive = phase === item.id;
          const isCompleted = currentPhaseIndex > idx;

          return (
            <button
              key={item.id}
              onClick={() => onJumpToPhase(item.id)}
              className={`flex-1 min-w-[65px] sm:min-w-[75px] py-1 px-1.5 rounded-lg text-center font-medium transition text-[11px] border relative ${
                isActive
                  ? `${accent.active} border-2 ${accent.border} shadow-lg scale-[1.02]`
                  : isCompleted
                  ? 'bg-neutral-900/90 hover:bg-neutral-800 text-neutral-300 border-neutral-700/60'
                  : 'bg-neutral-950/60 hover:bg-neutral-900 text-neutral-500 hover:text-neutral-300 border-neutral-800/70'
              }`}
              title={`Jump to ${item.label}`}
              aria-label={`Phase ${idx + 1} of ${totalPhases}: ${item.label}`}
            >
              <div className="truncate font-sans font-semibold">{item.short}</div>
              {isActive && (
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white shadow animate-ping" />
              )}
            </button>
          );
        })}
      </div>

      {/* 2. MIDDLE ROW: CONTINUOUS DRAGGABLE SCRUBBER BAR */}
      <div className="flex items-center gap-3 px-1">
        {/* Scrubber Input */}
        <div className="flex-1 relative flex items-center">
          <input
            ref={scrubberRef}
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={overallProgress}
            onChange={handleScrubberChange}
            className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            aria-label="Scrub simulation timeline"
          />
        </div>

        {/* Time & Tick Readout */}
        <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-400 shrink-0">
          <span className="text-cyan-300 font-bold">{formatTime(biologicalTimeSeconds)}</span>
          <span className="text-neutral-600">|</span>
          <span className="text-neutral-500">Tick {tick}</span>
        </div>
      </div>

      {/* 3. BOTTOM ROW: PLAYER TRANSPORT, COMMENTARY & CONTROLS */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-neutral-800/80">
        
        {/* Left: Transport Buttons (Step Back, Play/Pause, Step Forward, Speed) */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          {/* Step Backward */}
          <button
            onClick={onStepBackward}
            className="w-8 h-8 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 flex items-center justify-center transition active:scale-95 font-mono text-xs"
            title="Step Backward (Rewind)"
            aria-label="Step Backward"
          >
            <IconStepBackward className="w-3.5 h-3.5" />
          </button>

          {/* Main Play / Pause Button with Clear Label */}
          <button
            onClick={onTogglePlay}
            className={`h-8 px-3.5 rounded-lg font-bold font-mono text-xs flex items-center gap-1.5 transition active:scale-95 shadow ${
              isPaused
                ? 'bg-cyan-500 hover:bg-cyan-400 text-neutral-950'
                : 'bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700'
            }`}
            title={isPaused ? 'Play Simulation (Space)' : 'Pause Simulation (Space)'}
            aria-label={isPaused ? 'Play' : 'Pause'}
          >
            {isPaused ? (
              <>
                <IconPlay className="w-3.5 h-3.5" />
                <span>PLAY</span>
              </>
            ) : (
              <>
                <IconPause className="w-3.5 h-3.5" />
                <span>PAUSE</span>
              </>
            )}
          </button>

          {/* Step Forward */}
          <button
            onClick={onStepForward}
            className="w-8 h-8 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 flex items-center justify-center transition active:scale-95 font-mono text-xs"
            title="Step Forward (Frame-by-frame)"
            aria-label="Step Forward"
          >
            <IconStepForward className="w-3.5 h-3.5" />
          </button>

          {/* Speed Multiplier Pills */}
          <div className="flex items-center bg-neutral-900 p-0.5 rounded-lg border border-neutral-800 ml-1">
            {[0.5, 1, 1.5, 2, 5].map((speed) => (
              <button
                key={speed}
                onClick={() => onSpeedChange(speed)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition ${
                  playbackSpeed === speed
                    ? 'bg-neutral-800 text-cyan-300 font-bold'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
                title={`Set playback speed to ${speed}x`}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>

        {/* Center: Persistent Biological Event & Commentary Ticker */}
        <div className="flex-1 max-w-md xl:max-w-lg hidden md:flex items-center justify-center">
          <div 
            onClick={() => setShowEventLog(!showEventLog)}
            className="w-full bg-neutral-900/80 hover:bg-neutral-900 border border-neutral-800/80 px-3 py-1 rounded-xl flex items-center justify-between text-neutral-300 cursor-pointer transition text-[11px] truncate"
            title="Click to view full event history log"
          >
            {(() => {
              const activeMicroEvent = getActiveMicroEvent(process, phase, phaseProgress);
              return (
                <div className="flex items-center gap-2 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
                  <span className="font-mono text-cyan-400 font-semibold text-[10px] shrink-0">
                    {formatTime(biologicalTimeSeconds)}
                  </span>
                  <span className="truncate text-neutral-200 font-sans">
                    <span className="text-cyan-300 font-semibold mr-1.5">{activeMicroEvent.title}:</span>
                    {activeMicroEvent.commentary}
                  </span>
                </div>
              );
            })()}
            <span className="text-[10px] text-neutral-500 font-mono shrink-0 ml-2">Log</span>
          </div>
        </div>

        {/* Right: Biological Controls & Reset */}
        <div className="flex items-center space-x-2">
          {/* Open Dedicated Customization & Bio Controls Drawer */}
          <button
            onClick={onOpenCustomization}
            className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-cyan-300 border border-neutral-700 font-medium font-mono text-[11px] transition flex items-center gap-1.5 shadow"
            title="Configure biological parameters, checkpoints, and visualization layers"
          >
            <IconSettings className="w-3.5 h-3.5" />
            <span>Bio Controls</span>
          </button>

          {/* Reset Simulation State */}
          <button
            onClick={onReset}
            className="px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 border border-neutral-800 text-[11px] transition font-mono flex items-center gap-1"
            title="Reset Simulation to Initial State (R)"
          >
            <IconReset className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 4. EXPANDABLE EVENT HISTORY LOG POPUP */}
      {showEventLog && recentEvents && recentEvents.length > 0 && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-40 w-full max-w-lg bg-neutral-950/95 backdrop-blur-xl border border-neutral-800 rounded-2xl p-3 shadow-2xl space-y-2 text-xs font-mono max-h-60 overflow-y-auto">
          <div className="flex justify-between items-center border-b border-neutral-800 pb-1.5 text-neutral-400 text-[11px]">
            <span className="font-bold text-neutral-200 font-sans">Chronological Biological Event Feed</span>
            <button onClick={() => setShowEventLog(false)} className="text-neutral-500 hover:text-white">✕</button>
          </div>
          <div className="space-y-1.5">
            {recentEvents.map((evt) => (
              <div key={evt.id} className="p-1.5 rounded bg-neutral-900/60 border border-neutral-800/60 flex items-start gap-2 text-[10px]">
                <span className="text-cyan-400 font-bold shrink-0">{formatTime(evt.simTimeSeconds)}</span>
                <span className="bg-neutral-800 text-amber-300 px-1 rounded text-[9px] shrink-0">{evt.phase}</span>
                <span className="text-neutral-200 flex-1">{evt.name || evt.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </footer>
  );
};
