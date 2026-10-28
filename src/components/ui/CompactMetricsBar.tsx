'use client';

import React from 'react';
import { useSimulation } from '@/context/SimulationContext';

export const CompactMetricsBar: React.FC = () => {
  const { state, config } = useSimulation();

  return (
    <div className="w-full bg-white/95 dark:bg-zinc-950/90 border border-slate-200 dark:border-zinc-800/80 rounded-xl px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm backdrop-blur-md select-none font-mono transition-colors">
      {/* Primary Status */}
      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full ${
            state.isGenerating ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400 dark:bg-zinc-600'
          }`}
        />
        <span className="font-sans font-semibold text-slate-800 dark:text-zinc-200 text-xs tracking-tight">
          {state.isGenerating ? 'Active Generation' : 'Standstill'}
        </span>
        <span className="text-slate-300 dark:text-zinc-600">|</span>
        <span className="text-slate-500 dark:text-zinc-400 text-[11px]">
          {config.collectorType === 'slipRing' ? 'AC Sinusoid' : 'Pulsating DC'}
        </span>
      </div>

      {/* Numerical Metrics */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[11px]">
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 dark:text-zinc-500">SPEED:</span>
          <span className="text-slate-700 dark:text-zinc-200 font-semibold">{config.rotorSpeedRPM} RPM</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 dark:text-zinc-500">FREQ:</span>
          <span className="text-cyan-600 dark:text-cyan-400 font-semibold">{state.electricalFrequency.toFixed(1)} Hz</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 dark:text-zinc-500">V(peak):</span>
          <span className="text-amber-600 dark:text-amber-400 font-semibold">{state.peakEMF.toFixed(1)} V</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 dark:text-zinc-500">V(RMS):</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{state.rmsVoltage.toFixed(1)} V</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 dark:text-zinc-500">I(RMS):</span>
          <span className="text-sky-600 dark:text-sky-300 font-semibold">{state.rmsCurrent.toFixed(2)} A</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-400 dark:text-zinc-500">POWER:</span>
          <span className="text-purple-600 dark:text-purple-300 font-semibold">{state.averageLoadPower.toFixed(1)} W</span>
        </div>
      </div>
    </div>
  );
};
