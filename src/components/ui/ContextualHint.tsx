'use client';

import React, { useState } from 'react';
import { useSimulation } from '@/context/SimulationContext';
import { IconBolt } from '@/components/icons/AppIcons';

export const ContextualHint: React.FC = () => {
  const { config, state } = useSimulation();
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="text-[10px] text-zinc-500 hover:text-amber-400 font-mono transition-colors self-start px-2 py-0.5 rounded bg-zinc-900/60 border border-zinc-800 flex items-center gap-1"
      >
        <IconBolt className="w-3 h-3 text-amber-500" />
        <span>Show Guide Hint</span>
      </button>
    );
  }

  // Determine contextual educational message
  let hint = 'The armature coil rotates through the magnetic field. Changing magnetic flux induces electromotive force (EMF).';

  if (config.focusMode === 'magnetic') {
    hint = 'Magnetic Field Focus: Blue & Red pole shoes channel magnetic flux B directly across the rotor core.';
  } else if (config.focusMode === 'emf') {
    hint = 'EMF Focus: Voltage peaks when conductor sides cut flux at 90° right angles (θ = 90° & 270°).';
  } else if (config.focusMode === 'current') {
    hint = 'Current Flow Focus: Sliding carbon brushes collect charge carriers and route them to the external load.';
  } else if (config.focusMode === 'torque') {
    hint = 'Lenz’s Counter-Torque: Delivering electrical energy produces a magnetic counter-torque opposing the drive.';
  } else if (config.collectorType === 'splitRing') {
    hint = 'DC Commutator: Insulated split rings swap brush contact polarity every half-cycle, rectifying AC into pulsating DC.';
  } else if (config.isPaused) {
    hint = 'Paused: Use the manual angle scrubber or jump between 0°, 90°, 180°, 270° to inspect flux cutting at key phases.';
  } else if (config.rotorSpeedRPM === 0) {
    hint = 'Generator Stopped: Increase RPM to begin cutting magnetic flux and start electricity generation.';
  }

  return (
    <div className="w-full bg-white/90 dark:bg-zinc-950/70 border border-slate-200 dark:border-zinc-800/60 rounded-lg px-3 py-1.5 flex items-center justify-between gap-3 text-xs text-slate-700 dark:text-zinc-300 backdrop-blur-sm animate-in fade-in duration-150 transition-colors">
      <div className="flex items-center gap-2 min-w-0">
        <IconBolt className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        <p className="text-[11px] leading-snug truncate sm:whitespace-normal font-sans">
          {hint}
        </p>
      </div>

      <button
        onClick={() => setIsVisible(false)}
        className="text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300 text-xs px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-800 shrink-0 font-mono transition-colors"
        title="Hide guide tip"
      >
        ✕
      </button>
    </div>
  );
};
