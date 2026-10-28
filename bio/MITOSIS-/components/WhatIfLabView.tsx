'use client';

/**
 * WHAT-IF EXPERIMENTAL LABORATORY VIEW (PHASE 5)
 * 
 * Provides an engaging scientific simulation lab for perturbing cellular division:
 * - Clear hazard/amber "Controlled Experimental Environment" banner
 * - Scenarios grouped by process (Mitosis, Meiosis, Oogenesis, Spermatogenesis)
 * - Hypothesis formulation, molecular perturbation trigger, observation in 3D, and scientific debrief
 */

import React, { useState } from 'react';
import { useAppTheme } from '../core/themeContext.tsx';
import { WHAT_IF_SCENARIOS, type WhatIfScenarioInfo } from '../core/whatIfScenarios.ts';
import type { BiologicalProcess, FailureScenario } from '../core/types.ts';
import { IconAtom, IconBolt } from '@/components/icons/AppIcons';

interface WhatIfLabViewProps {
  onApplyScenario: (scenario: FailureScenario, process: BiologicalProcess) => void;
  onResetScenario: () => void;
  activeScenarioKey: FailureScenario | null;
  onClose: () => void;
}

export const WhatIfLabView: React.FC<WhatIfLabViewProps> = ({
  onApplyScenario,
  onResetScenario,
  activeScenarioKey,
  onClose
}) => {
  const { theme } = useAppTheme();
  const isDark = theme === 'dark';

  const [filterProcess, setFilterProcess] = useState<BiologicalProcess | 'ALL'>('ALL');
  const [selectedScenario, setSelectedScenario] = useState<WhatIfScenarioInfo>(WHAT_IF_SCENARIOS[0]);

  const filteredScenarios = filterProcess === 'ALL'
    ? WHAT_IF_SCENARIOS
    : WHAT_IF_SCENARIOS.filter((s) => s.process === filterProcess);

  const isCurrentActive = activeScenarioKey === selectedScenario.scenarioKey;

  const handleLaunchExperiment = () => {
    onApplyScenario(selectedScenario.scenarioKey, selectedScenario.process);
    onClose();
  };

  return (
    <div className={`fixed inset-0 z-40 ${isDark ? 'bg-neutral-950/95 text-neutral-100' : 'bg-slate-50/98 text-slate-900'} backdrop-blur-md flex flex-col p-4 sm:p-6 md:p-8 font-sans overflow-y-auto select-none`}>
      {/* Controlled Environment Warning Banner */}
      <div className="max-w-6xl w-full mx-auto mb-4 p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="text-xl animate-pulse">⚠️</span>
          <div>
            <span className="font-extrabold tracking-wide uppercase text-[11px] block">
              Controlled Experimental Environment — Perturbation Mode
            </span>
            <span className="text-amber-300/80 text-[11px]">
              You are testing molecular mutations and cell cycle checkpoints. These failure states represent pathological deviations from normal biology.
            </span>
          </div>
        </div>
        {activeScenarioKey && (
          <button
            onClick={onResetScenario}
            className="px-3 py-1.5 rounded-xl bg-amber-500 text-neutral-950 font-bold hover:bg-amber-400 transition shadow"
          >
            Reset to Baseline
          </button>
        )}
      </div>

      {/* Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
            <IconAtom className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                Scientific Hypothesis Testing
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black">What-If Experimental Laboratory</h1>
          </div>
        </div>

        {/* Process Filter & Close */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-xs">
            {(['ALL', 'MITOSIS', 'MEIOSIS', 'OOGENESIS', 'SPERMATOGENESIS'] as const).map((proc) => (
              <button
                key={proc}
                onClick={() => setFilterProcess(proc)}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  filterProcess === proc
                    ? 'bg-amber-500 text-neutral-950 font-bold shadow'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {proc}
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 hover:text-white transition"
            title="Close What-If Lab"
          >
            ✕
          </button>
        </div>
      </header>

      {/* Main Grid: Scenario List on Left, Detailed Protocol on Right */}
      <main className="max-w-6xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Scenario Selector Cards */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[70vh] overflow-y-auto pr-1">
          {filteredScenarios.map((scen) => {
            const isSelected = selectedScenario.id === scen.id;
            const isActive = activeScenarioKey === scen.scenarioKey;

            return (
              <div
                key={scen.id}
                onClick={() => setSelectedScenario(scen)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-950/30 border-amber-500/80 shadow-lg'
                    : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-neutral-950 text-neutral-400 border border-neutral-800">
                    {scen.process}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-neutral-950 animate-pulse">
                        RUNNING
                      </span>
                    )}
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      scen.severity === 'CATASTROPHIC'
                        ? 'bg-rose-950 text-rose-400 border border-rose-800'
                        : 'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}>
                      {scen.severity}
                    </span>
                  </div>
                </div>

                <h3 className="font-bold text-xs sm:text-sm text-neutral-100 mb-1">{scen.title}</h3>
                <p className="text-[11px] text-neutral-400 line-clamp-2">{scen.hypothesis}</p>
              </div>
            );
          })}
        </div>

        {/* Right: Detailed Experimental Protocol */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-neutral-900/90 border border-neutral-800 flex flex-col justify-between shadow-2xl">
          <div className="space-y-4">
            {/* Protocol Header */}
            <div className="border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-1">
                <span>Target: {selectedScenario.affectedMolecule}</span>
                <span>•</span>
                <span>Baseline: {selectedScenario.baselinePhase}</span>
              </div>
              <h2 className="text-lg font-black text-neutral-100">{selectedScenario.title}</h2>
              <p className="text-xs text-neutral-400">{selectedScenario.subtitle}</p>
            </div>

            {/* Scientific Hypothesis */}
            <div className="p-3.5 rounded-2xl bg-neutral-950/70 border border-neutral-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-1">
                Scientific Hypothesis
              </span>
              <p className="text-xs text-neutral-200 leading-relaxed">{selectedScenario.hypothesis}</p>
            </div>

            {/* Molecular Perturbation */}
            <div className="p-3.5 rounded-2xl bg-neutral-950/70 border border-neutral-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                Molecular Perturbation
              </span>
              <p className="text-xs text-neutral-300 leading-relaxed">{selectedScenario.perturbationDescription}</p>
            </div>

            {/* Observed Consequence in 3D */}
            <div className="p-3.5 rounded-2xl bg-neutral-950/70 border border-neutral-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 block mb-1">
                Observed Phenotype in 3D Simulation
              </span>
              <p className="text-xs text-neutral-300 leading-relaxed">{selectedScenario.observedConsequence}</p>
            </div>

            {/* Clinical & Biological Significance */}
            <div className="p-3.5 rounded-2xl bg-purple-950/30 border border-purple-800/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 block mb-1">
                Human Pathology &amp; Clinical Significance
              </span>
              <p className="text-xs text-purple-200 leading-relaxed">{selectedScenario.clinicalRelevance}</p>
            </div>
          </div>

          {/* Action Trigger */}
          <div className="pt-4 border-t border-neutral-800 flex items-center justify-between gap-3 mt-4">
            <span className="text-xs text-neutral-500">
              Clicking will load {selectedScenario.process} at {selectedScenario.baselinePhase} with perturbation active.
            </span>

            <button
              onClick={handleLaunchExperiment}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition shadow-lg shadow-amber-900/30 flex items-center gap-2"
            >
              <IconBolt className="w-3.5 h-3.5" />
              <span>{isCurrentActive ? 'Resume Active Experiment' : 'Inject Perturbation in 3D'}</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
