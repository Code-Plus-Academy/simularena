'use client';

import React from 'react';
import { useSimulation } from '@/context/SimulationContext';

interface SectionItem {
  id: string;
  label: string;
  sublabel: string;
}

const COIL_SECTIONS: SectionItem[] = [
  { id: 'coil-front', label: 'Section 1', sublabel: 'Front End-Turn' },
  { id: 'coil-active', label: 'Section 2', sublabel: 'Active Core (B-Cut)' },
  { id: 'coil-rear', label: 'Section 3', sublabel: 'Rear End-Turn' },
  { id: 'coil-leads', label: 'Section 4', sublabel: 'Collector Leads' },
];

const ROTOR_SECTIONS: SectionItem[] = [
  { id: 'rotor-pulley', label: 'Drive Pulley', sublabel: 'Z = +2.05m' },
  { id: 'rotor-front-bearing', label: 'Front Bearing', sublabel: 'Pedestal 1' },
  { id: 'rotor-core', label: 'Armature Core', sublabel: 'Silicon Laminations' },
  { id: 'rotor-collector', label: 'Slip Rings', sublabel: 'Commutator Plane' },
  { id: 'rotor-rear-bearing', label: 'Rear Bearing', sublabel: 'Pedestal 2' },
];

export const SectionNavigator: React.FC = () => {
  const { config, setActiveSection, resetCameraView, focusComponent } = useSimulation();
  const { inspectedComponent, activeSection, cameraPreset } = config;

  // Only render when an elongated component is actively selected or inspected
  const isCoil =
    inspectedComponent === 'coil' ||
    cameraPreset === 'coilCloseUp' ||
    (activeSection !== null && activeSection.startsWith('coil-'));
  const isRotor =
    inspectedComponent === 'rotor' ||
    inspectedComponent === 'shaft' ||
    cameraPreset === 'rotorCloseUp' ||
    cameraPreset === 'driveCloseUp' ||
    (activeSection !== null && activeSection.startsWith('rotor-'));

  if (!isCoil && !isRotor) return null;

  const sections = isCoil ? COIL_SECTIONS : ROTOR_SECTIONS;
  const currentIdx = sections.findIndex((s) => s.id === activeSection);
  const activeIdx = currentIdx >= 0 ? currentIdx : 0;

  const handlePrev = () => {
    const nextIdx = Math.max(0, activeIdx - 1);
    setActiveSection(sections[nextIdx].id);
  };

  const handleNext = () => {
    const nextIdx = Math.min(sections.length - 1, activeIdx + 1);
    setActiveSection(sections[nextIdx].id);
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1 bg-white/95 dark:bg-surface-dark/95 border border-slate-200 dark:border-zinc-700/80 rounded-2xl p-2 px-3 shadow-2xl backdrop-blur-md select-none max-w-[92vw] animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex items-center justify-between w-full gap-3 text-[10px] font-mono text-slate-500 dark:text-zinc-400 border-b border-slate-200 dark:border-border-dark pb-1">
        <span className="font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
          {isCoil ? 'Armature Coil Axial Inspection' : 'Rotor & Drive Train Axial Inspection'}
        </span>
        <button
          onClick={resetCameraView}
          className="text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white transition-colors flex items-center gap-1 text-[10px]"
          title="Return to whole generator view"
        >
          <span>↺ Whole Machine</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 pt-1">
        <button
          onClick={handlePrev}
          disabled={activeIdx === 0}
          className="p-1 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-transparent text-slate-700 dark:text-zinc-300 font-mono text-xs transition-colors"
          title="Pan to previous section"
        >
          ◀
        </button>

        <div className="flex items-center gap-1 overflow-x-auto py-0.5">
          {sections.map((sec, idx) => {
            const isSecActive = sec.id === activeSection || (activeSection === null && idx === 0);
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`px-2.5 py-1 rounded-xl text-left font-mono transition-all flex flex-col items-center ${
                  isSecActive
                    ? 'bg-amber-500/20 border border-amber-500 text-amber-700 dark:text-amber-300 font-bold shadow-sm'
                    : 'bg-slate-100/80 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:border-slate-300 dark:hover:border-zinc-700'
                }`}
              >
                <span className="text-[11px] leading-tight whitespace-nowrap">{sec.label}</span>
                <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-normal leading-tight whitespace-nowrap">
                  {sec.sublabel}
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={handleNext}
          disabled={activeIdx === sections.length - 1}
          className="p-1 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-transparent text-slate-700 dark:text-zinc-300 font-mono text-xs transition-colors"
          title="Pan to next section"
        >
          ▶
        </button>
      </div>
    </div>
  );
};
