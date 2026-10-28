'use client';

import React from 'react';
import { useSimulation } from '@/context/SimulationContext';

export const CinematicOverlay: React.FC = () => {
  const { isCinematicActive, cinematicStep, cinematicMessage, stopCinematicTour } = useSimulation();

  if (!isCinematicActive || !cinematicMessage) return null;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 max-w-xl w-full px-4 pointer-events-auto">
      <div className="bg-canvas-dark/95 border border-amber-500/60 rounded-xl p-4 shadow-2xl backdrop-blur-md text-xs text-slate-100 flex items-start justify-between gap-3 animate-fade-in">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span className="font-mono text-amber-300 font-bold uppercase text-[10px] tracking-wider">
              Educational Guided Sequence • Step {cinematicStep} of 5
            </span>
          </div>
          <p className="text-zinc-200 text-xs leading-relaxed font-sans">
            {cinematicMessage}
          </p>
        </div>

        <button
          onClick={stopCinematicTour}
          className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[11px] font-medium transition-colors shrink-0"
        >
          Exit Tour ✕
        </button>
      </div>
    </div>
  );
};
