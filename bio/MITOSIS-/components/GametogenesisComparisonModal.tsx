'use client';

/**
 * 9-AXIS GAMETOGENESIS COMPARISON MODAL
 * 
 * Side-by-side comparative analysis of Human Oogenesis vs Spermatogenesis across:
 * 1. Developmental Timing & Initiation
 * 2. Gamete Output & Symmetry
 * 3. Arrest Points & Duration
 * 4. Centrosome / Centriole Inheritance
 * 5. Meiotic Spindle Assembly & Positioning
 * 6. Cytoplasmic Allocation & Organelle Fate
 * 7. Epigenetic Remodeling & Protamination
 * 8. Stem Cell Population & Replenishment
 * 9. Aneuploidy Vulnerability & Primary Mechanism
 */

import React from 'react';
import { OOGENESIS_VS_SPERMATOGENESIS_COMPARISON } from '../core/educationalMetadata.ts';

interface GametogenesisComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GametogenesisComparisonModal: React.FC<GametogenesisComparisonModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-neutral-950/80 backdrop-blur-md">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-neutral-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-xl">⚖️</span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                Human Gametogenesis: 9-Axis Biological Comparison
              </h2>
              <p className="text-xs text-neutral-400">
                Fundamental evolutionary and cytological divergences between Human Oogenesis (Egg) and Spermatogenesis (Sperm)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition"
            aria-label="Close Comparison Modal"
          >
            ✕
          </button>
        </div>

        {/* Comparison Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OOGENESIS_VS_SPERMATOGENESIS_COMPARISON.map((axis, idx) => (
              <div
                key={axis.axis}
                className="bg-neutral-950/70 border border-neutral-800/80 rounded-xl p-4 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 text-[11px] font-bold flex items-center justify-center border border-cyan-500/30">
                      {idx + 1}
                    </span>
                    <h3 className="font-bold text-xs sm:text-sm text-neutral-100 tracking-wide">
                      {axis.axis}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {/* Oogenesis Side */}
                    <div className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-900/30 space-y-1">
                      <div className="font-bold text-rose-400 flex items-center space-x-1">
                        <span>♀ Oogenesis (Egg)</span>
                      </div>
                      <p className="text-[11px] text-neutral-300 leading-relaxed">
                        {axis.oogenesis}
                      </p>
                    </div>

                    {/* Spermatogenesis Side */}
                    <div className="p-2.5 rounded-lg bg-blue-950/20 border border-blue-900/30 space-y-1">
                      <div className="font-bold text-blue-400 flex items-center space-x-1">
                        <span>♂ Spermatogenesis (Sperm)</span>
                      </div>
                      <p className="text-[11px] text-neutral-300 leading-relaxed">
                        {axis.spermatogenesis}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Biological Significance Footer */}
                <div className="pt-2 border-t border-neutral-800/60 text-[11px] text-neutral-400">
                  <span className="text-cyan-400 font-semibold mr-1">Biological Rationale:</span>
                  {axis.significance}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400">
          <span>Authoritative 9-Axis Biological Comparison Matrix</span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
