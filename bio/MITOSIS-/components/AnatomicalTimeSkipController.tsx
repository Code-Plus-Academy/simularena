'use client';

/**
 * ANATOMICAL TIME-SKIP & DEVELOPMENTAL AGE CONTROLLER
 * 
 * Interactive timeline controller bridging multi-decade biological dormancy (oogenesis 12-50 yr arrest)
 * and continuous post-pubertal gamete cycling (spermatogenesis 64-day cycle).
 */

import React from 'react';
import type { BiologicalProcess } from '../core/types.ts';

interface AnatomicalTimeSkipControllerProps {
  process: BiologicalProcess;
  developmentalAgeYears?: number;
  onSetDevelopmentalAge: (years: number) => void;
  onTriggerLhSurge?: () => void;
  onTriggerFertilization?: () => void;
  currentPhase: string;
}

export const AnatomicalTimeSkipController: React.FC<AnatomicalTimeSkipControllerProps> = ({
  process,
  developmentalAgeYears = 25,
  onSetDevelopmentalAge,
  onTriggerLhSurge,
  onTriggerFertilization,
  currentPhase
}) => {
  if (process !== 'OOGENESIS' && process !== 'SPERMATOGENESIS') {
    return null;
  }

  const isOogenesis = process === 'OOGENESIS';

  const OOGENESIS_TIMEPOINTS = [
    { age: 0, label: 'Birth', desc: 'Primordial Pool Formed' },
    { age: 12, label: '12 Yrs', desc: 'Menarche / Puberty' },
    { age: 20, label: '20 Yrs', desc: 'Peak Fertility' },
    { age: 30, label: '30 Yrs', desc: 'Slight Cohesin Loss' },
    { age: 40, label: '40 Yrs', desc: 'Elevated Aneuploidy Risk' },
    { age: 48, label: '48 Yrs', desc: 'Perimenopause' }
  ];

  return (
    <div className="bg-neutral-900/90 backdrop-blur-md border border-neutral-800 rounded-2xl p-3.5 shadow-xl max-w-full text-xs text-neutral-200">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          <span className="font-bold text-neutral-100 uppercase tracking-wider text-[11px]">
            {isOogenesis ? 'Oogenesis Human Lifespan Chronology' : 'Spermatogenesis 64-Day Continuous Cycle'}
          </span>
        </div>
        <span className="font-mono text-cyan-400 font-bold bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">
          {isOogenesis ? `${developmentalAgeYears.toFixed(0)} Years Dormant` : 'Active Post-Pubertal'}
        </span>
      </div>

      {isOogenesis ? (
        <div className="space-y-2">
          {/* Developmental Age Slider */}
          <div className="flex items-center space-x-3">
            <span className="text-[10px] text-neutral-400 font-mono">0y</span>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={developmentalAgeYears}
              onChange={(e) => onSetDevelopmentalAge(Number(e.target.value))}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
            <span className="text-[10px] text-neutral-400 font-mono">50y</span>
          </div>

          {/* Quick-Skip Milestone Buttons */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
            {OOGENESIS_TIMEPOINTS.map((tp) => (
              <button
                key={tp.age}
                onClick={() => onSetDevelopmentalAge(tp.age)}
                className={`px-2 py-1 rounded-lg text-center transition border ${
                  Math.abs(developmentalAgeYears - tp.age) < 3
                    ? 'bg-rose-500/20 border-rose-500/60 text-rose-300 font-bold'
                    : 'bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                }`}
              >
                <div className="font-semibold text-[11px]">{tp.label}</div>
                <div className="text-[9px] text-neutral-400 truncate">{tp.desc}</div>
              </button>
            ))}
          </div>

          {/* Interactive Biological Triggers */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-neutral-800/80">
            {onTriggerLhSurge && (
              <button
                onClick={onTriggerLhSurge}
                className="flex-1 min-w-[140px] px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold border border-amber-500/40 text-center transition"
              >
                Trigger LH Surge (GVBD)
              </button>
            )}
            {onTriggerFertilization && (
              <button
                onClick={onTriggerFertilization}
                className="flex-1 min-w-[140px] px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold border border-cyan-500/40 text-center transition"
              >
                Trigger Sperm Entry (PLC-ζ)
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-[11px] text-neutral-300 leading-relaxed">
            Continuous sperm generation from spermatogonial stem cells (As) along the seminiferous epithelium. Each wave spans 64 days across 16-day cycles, producing ~300 million spermatozoa daily in healthy adult males.
          </p>
          <div className="grid grid-cols-4 gap-1.5 pt-1 text-[10px]">
            <div className="bg-neutral-950 p-1.5 rounded border border-neutral-800 text-center">
              <div className="text-neutral-400">Day 0–16</div>
              <div className="text-cyan-400 font-bold">Stem Mitosis</div>
            </div>
            <div className="bg-neutral-950 p-1.5 rounded border border-neutral-800 text-center">
              <div className="text-neutral-400">Day 16–40</div>
              <div className="text-indigo-400 font-bold">Meiosis I & II</div>
            </div>
            <div className="bg-neutral-950 p-1.5 rounded border border-neutral-800 text-center">
              <div className="text-neutral-400">Day 40–64</div>
              <div className="text-emerald-400 font-bold">Spermiogenesis</div>
            </div>
            <div className="bg-neutral-950 p-1.5 rounded border border-neutral-800 text-center">
              <div className="text-neutral-400">Day 64+</div>
              <div className="text-amber-400 font-bold">Epididymis</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
