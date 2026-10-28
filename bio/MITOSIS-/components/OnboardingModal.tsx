'use client';

/**
 * ONBOARDING & INTERACTION GUIDE MODAL (PHASE 5)
 * 
 * Concise, non-intrusive guide introducing only the essential interactions
 * learners need to explore the 3D biological environment.
 */

import React, { useState } from 'react';
import {
  IconCompass,
  IconReset,
  IconSearch,
  IconMicroscope,
  IconPlay,
} from '@/components/icons/AppIcons';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  if (!isOpen) return null;

  const handleDismiss = () => {
    if (dontShowAgain && typeof window !== 'undefined') {
      localStorage.setItem('bio_explorer_onboarded', 'true');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-neutral-100 font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-4 border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2">
            <IconCompass className="w-5 h-5 text-amber-400" />
            <h2 className="text-base sm:text-lg font-bold">How to Navigate Biology Explorer</h2>
          </div>
          <button
            onClick={handleDismiss}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800"
          >
            ✕
          </button>
        </div>

        {/* Interaction Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-xs">
          <div className="p-3 rounded-2xl bg-neutral-950/60 border border-neutral-800/60 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <IconReset className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-neutral-200">Rotate View</div>
              <div className="text-neutral-400 text-[11px] mt-0.5">Click & drag with left mouse button</div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-neutral-950/60 border border-neutral-800/60 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <IconSearch className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-neutral-200">Continuous Zoom</div>
              <div className="text-neutral-400 text-[11px] mt-0.5">Scroll mouse wheel or pinch to zoom from L0 to L11</div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-neutral-950/60 border border-neutral-800/60 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <IconMicroscope className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-neutral-200">Inspect Any Entity</div>
              <div className="text-neutral-400 text-[11px] mt-0.5">Click chromosomes, bivalents, spindles, or cells</div>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-neutral-950/60 border border-neutral-800/60 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <IconPlay className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-neutral-200">Biological Time</div>
              <div className="text-neutral-400 text-[11px] mt-0.5">Scrub bottom timeline forward/backward deterministically</div>
            </div>
          </div>
        </div>

        {/* Keyboard Shortcuts */}
        <div className="p-3.5 rounded-2xl bg-neutral-950/80 border border-neutral-800 mb-6 text-[11px]">
          <span className="font-bold uppercase tracking-wider text-neutral-400 block mb-2 text-[10px]">
            Keyboard Shortcuts
          </span>
          <div className="grid grid-cols-2 gap-2 font-mono text-neutral-300">
            <div><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-cyan-400 border border-neutral-700">Space</kbd> Play / Pause</div>
            <div><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-cyan-400 border border-neutral-700">← / →</kbd> Step 1 Tick</div>
            <div><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-cyan-400 border border-neutral-700">R</kbd> Reset Simulation</div>
            <div><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-cyan-400 border border-neutral-700">F</kbd> Focus Fullscreen</div>
            <div><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-cyan-400 border border-neutral-700">T</kbd> Toggle Dark/Light</div>
            <div><kbd className="bg-neutral-800 px-1.5 py-0.5 rounded text-cyan-400 border border-neutral-700">Esc</kbd> Close Panels</div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2">
          <label className="flex items-center gap-2 text-xs text-neutral-400 cursor-pointer">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded border-neutral-700 bg-neutral-800 text-cyan-500 focus:ring-0"
            />
            <span>Don't show this again</span>
          </label>

          <button
            onClick={handleDismiss}
            className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-bold text-xs transition shadow-lg shadow-cyan-900/30"
          >
            Got It, Let's Explore!
          </button>
        </div>
      </div>
    </div>
  );
};
