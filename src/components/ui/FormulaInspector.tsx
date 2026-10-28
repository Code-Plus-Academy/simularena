'use client';

import React, { useState } from 'react';
import { useSimulation } from '@/context/SimulationContext';

export const FormulaInspector: React.FC = () => {
  const { state, config } = useSimulation();
  const [activeTab, setActiveTab] = useState<'equation' | 'angles' | 'fleming'>('equation');

  const sinTheta = Math.sin(state.rotorAngle);
  const cosTheta = Math.cos(state.rotorAngle);

  return (
    <div className="w-full bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark rounded-xl p-4 shadow-sm text-xs transition-colors">
      {/* Header with Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-border-dark pb-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            Educational Physics Inspector
          </span>
          <span className="px-1.5 py-0.5 rounded bg-amber-500/10 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-mono text-[10px] border border-amber-500/40 dark:border-amber-700/40">
            Faraday-Lenz Law
          </span>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-canvas-dark p-0.5 rounded-lg border border-slate-200 dark:border-border-dark">
          <button
            onClick={() => setActiveTab('equation')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
              activeTab === 'equation'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm font-semibold'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            Live Formula
          </button>
          <button
            onClick={() => setActiveTab('angles')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
              activeTab === 'angles'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm font-semibold'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            Key Angles
          </button>
          <button
            onClick={() => setActiveTab('fleming')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
              activeTab === 'fleming'
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm font-semibold'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
            }`}
          >
            Fleming's Rule
          </button>
        </div>
      </div>

      {/* Tab 1: Live Interactive Equation */}
      {activeTab === 'equation' && (
        <div className="space-y-3 font-mono">
          <div className="p-3 bg-slate-50 dark:bg-canvas-dark rounded-lg border border-slate-200 dark:border-border-dark">
            <div className="text-slate-500 dark:text-zinc-400 text-[11px] mb-1">Faraday's Law of Induction:</div>
            <div className="text-sm font-bold text-amber-600 dark:text-amber-400">
              ℰ(t) = -N · (dΦ/dt) = N · B · A · ω · sin(θ)
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
            <div className="p-2 bg-slate-50 dark:bg-canvas-dark rounded border border-slate-200 dark:border-border-dark">
              <div className="text-slate-400 dark:text-zinc-500 text-[10px]">Turns (N)</div>
              <div className="text-amber-600 dark:text-amber-300 font-bold text-xs">{config.coilTurns}</div>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-canvas-dark rounded border border-slate-200 dark:border-border-dark">
              <div className="text-slate-400 dark:text-zinc-500 text-[10px]">Flux Density (B)</div>
              <div className="text-cyan-600 dark:text-cyan-300 font-bold text-xs">{config.magnetStrengthB.toFixed(2)} T</div>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-canvas-dark rounded border border-slate-200 dark:border-border-dark">
              <div className="text-slate-400 dark:text-zinc-500 text-[10px]">Coil Area (A)</div>
              <div className="text-emerald-600 dark:text-emerald-300 font-bold text-xs">{state.coilArea.toFixed(3)} m²</div>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-canvas-dark rounded border border-slate-200 dark:border-border-dark">
              <div className="text-slate-400 dark:text-zinc-500 text-[10px]">Angular Vel (ω)</div>
              <div className="text-purple-600 dark:text-purple-300 font-bold text-xs">{Math.abs(state.angularVelocity).toFixed(1)} rad/s</div>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-canvas-dark rounded border border-slate-200 dark:border-border-dark">
              <div className="text-slate-400 dark:text-zinc-500 text-[10px]">sin(θ) at {state.rotorAngleDeg.toFixed(0)}°</div>
              <div className="text-rose-600 dark:text-rose-300 font-bold text-xs">{sinTheta.toFixed(3)}</div>
            </div>
          </div>

          <div className="p-2.5 bg-slate-50 dark:bg-canvas-dark rounded border border-slate-200 dark:border-border-dark flex items-center justify-between text-xs">
            <div className="text-slate-600 dark:text-zinc-400">
              Calculated Instantaneous Induced EMF:
            </div>
            <div className="text-base font-bold text-amber-600 dark:text-amber-400">
              {state.inducedEMF.toFixed(2)} V
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Key Angles Explanation */}
      {activeTab === 'angles' && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[11px]">
          <div className={`p-2.5 rounded border transition-colors ${
            Math.abs(state.rotorAngleDeg - 0) < 15 || Math.abs(state.rotorAngleDeg - 360) < 15
              ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500/60'
              : 'bg-slate-50 dark:bg-canvas-dark border-slate-200 dark:border-border-dark'
          }`}>
            <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">θ = 0° (Vertical)</div>
            <p className="text-slate-600 dark:text-zinc-400 text-[10px] leading-relaxed">
              Coil is perpendicular to field. Maximum flux passes through (Φ = Φ_max), but rate of cutting is zero (dΦ/dt = 0).
              <span className="block mt-1 font-mono text-amber-600 dark:text-amber-300 font-semibold">EMF = 0 V</span>
            </p>
          </div>

          <div className={`p-2.5 rounded border transition-colors ${
            Math.abs(state.rotorAngleDeg - 90) < 15
              ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500/60'
              : 'bg-slate-50 dark:bg-canvas-dark border-slate-200 dark:border-border-dark'
          }`}>
            <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">θ = 90° (Horizontal)</div>
            <p className="text-slate-600 dark:text-zinc-400 text-[10px] leading-relaxed">
              Coil is parallel to field. Flux passing through is 0, but conductors cut flux lines at maximum velocity.
              <span className="block mt-1 font-mono text-amber-600 dark:text-amber-300 font-semibold">EMF = +Peak V</span>
            </p>
          </div>

          <div className={`p-2.5 rounded border transition-colors ${
            Math.abs(state.rotorAngleDeg - 180) < 15
              ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500/60'
              : 'bg-slate-50 dark:bg-canvas-dark border-slate-200 dark:border-border-dark'
          }`}>
            <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">θ = 180° (Vertical Rev)</div>
            <p className="text-slate-600 dark:text-zinc-400 text-[10px] leading-relaxed">
              Coil is perpendicular in reverse. Flux through area is -Φ_max, but momentary rate of change is 0.
              <span className="block mt-1 font-mono text-amber-600 dark:text-amber-300 font-semibold">EMF = 0 V</span>
            </p>
          </div>

          <div className={`p-2.5 rounded border transition-colors ${
            Math.abs(state.rotorAngleDeg - 270) < 15
              ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-500/60'
              : 'bg-slate-50 dark:bg-canvas-dark border-slate-200 dark:border-border-dark'
          }`}>
            <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">θ = 270° (Horizontal Rev)</div>
            <p className="text-slate-600 dark:text-zinc-400 text-[10px] leading-relaxed">
              Conductors cut flux in opposite relative directions. Maximum reverse induced voltage.
              <span className="block mt-1 font-mono text-amber-600 dark:text-amber-300 font-semibold">EMF = -Peak V</span>
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Fleming's Right-Hand Rule */}
      {activeTab === 'fleming' && (
        <div className="p-3 bg-slate-50 dark:bg-canvas-dark rounded-lg border border-slate-200 dark:border-border-dark space-y-2 text-[11px] text-slate-700 dark:text-zinc-300">
          <div className="font-semibold text-slate-800 dark:text-slate-200">
            Fleming's Right-Hand Generator Rule:
          </div>
          <p className="text-slate-600 dark:text-zinc-400 text-[10px] leading-relaxed">
            Hold out the thumb, forefinger, and second finger of your right hand perpendicular to each other:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 font-mono text-[10px]">
            <div className="p-2 bg-white dark:bg-surface-dark rounded border border-amber-500/40">
              <span className="text-amber-600 dark:text-amber-400 font-bold block mb-1">1. THUMB</span>
              Direction of conductor Motion (v)
            </div>
            <div className="p-2 bg-white dark:bg-surface-dark rounded border border-cyan-500/40">
              <span className="text-cyan-600 dark:text-cyan-400 font-bold block mb-1">2. FOREFINGER</span>
              Direction of Magnetic Field (N → S)
            </div>
            <div className="p-2 bg-white dark:bg-surface-dark rounded border border-purple-500/40">
              <span className="text-purple-600 dark:text-purple-400 font-bold block mb-1">3. MIDDLE FINGER</span>
              Direction of Induced Current (EMF)
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
