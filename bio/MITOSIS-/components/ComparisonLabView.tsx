'use client';

/**
 * SYNCHRONIZED COMPARISON LABORATORY VIEW (PHASE 5)
 * 
 * Provides interactive side-by-side comparison between fundamental biological divisions:
 * 1. Mitosis vs. Meiosis (Equational vs Reductional, Bi-orientation vs Co-orientation, Monovalent vs Bivalent)
 * 2. Oogenesis vs. Spermatogenesis (Asymmetric vs Symmetric, Dictyate arrest vs 64d cycle, 1 Egg vs 4 Sperm)
 * 
 * Synchronizes stage progression, structural difference spotlights, and real-time biological metrics.
 */

import React, { useState } from 'react';
import { useAppTheme } from '../core/themeContext.tsx';
import { OOGENESIS_VS_SPERMATOGENESIS_COMPARISON } from '../core/educationalMetadata.ts';
import type { BiologicalProcess } from '../core/types.ts';

interface ComparisonLabViewProps {
  onSwitchProcess: (process: BiologicalProcess) => void;
  onClose: () => void;
}

type ComparisonMode = 'MITOSIS_VS_MEIOSIS' | 'OOGENESIS_VS_SPERMATOGENESIS';

interface SyncedStageComparison {
  stageName: string;
  mitosisPhase: string;
  meiosisPhase: string;
  mitosisMetrics: { n: string; chr: number; chrt: number; dna: string };
  meiosisMetrics: { n: string; chr: number; chrt: number; dna: string };
  keyStructuralDifference: string;
  molecularMechanism: string;
}

const SYNCED_MITOSIS_MEIOSIS_STAGES: SyncedStageComparison[] = [
  {
    stageName: '1. Alignment at the Equator',
    mitosisPhase: 'METAPHASE',
    meiosisPhase: 'METAPHASE_I',
    mitosisMetrics: { n: '2n', chr: 46, chrt: 92, dna: '4C' },
    meiosisMetrics: { n: '2n', chr: 46, chrt: 92, dna: '4C' },
    keyStructuralDifference: 'Mitosis aligns 46 independent monovalents; Meiosis I aligns 23 homologous bivalents linked by chiasmata.',
    molecularMechanism: 'Mitosis: Amphotelic bi-orientation of sister kinetochores. Meiosis I: Monopolar co-orientation of sister kinetochores facing the same pole.'
  },
  {
    stageName: '2. Segregation Execution',
    mitosisPhase: 'ANAPHASE',
    meiosisPhase: 'ANAPHASE_I',
    mitosisMetrics: { n: '2n', chr: 46, chrt: 92, dna: '4C' },
    meiosisMetrics: { n: '2n', chr: 46, chrt: 92, dna: '4C' },
    keyStructuralDifference: 'WHAT SEPARATES? In Mitosis, SISTER CHROMATIDS separate. In Meiosis I, HOMOLOGOUS CHROMOSOMES separate (sisters stay together)!',
    molecularMechanism: 'Mitosis cleaves all cohesin via separase. Meiosis I cleaves ONLY arm REC8; centromeric REC8 is shielded by Shugoshin-1 (Sgo1).'
  },
  {
    stageName: '3. Division Intermission',
    mitosisPhase: 'TELOPHASE',
    meiosisPhase: 'INTERKINESIS',
    mitosisMetrics: { n: '2n', chr: 46, chrt: 46, dna: '2C' },
    meiosisMetrics: { n: 'n', chr: 23, chrt: 46, dna: '2C' },
    keyStructuralDifference: 'Mitosis daughter enters G1 ready for normal S-phase. Meiosis enters Interkinesis with a STRICT REPLICATION LOCK (Zero DNA synthesis).',
    molecularMechanism: 'Absence of Cdt1/Cdc6 prevents pre-RC assembly, ensuring equational division II completes genetic reduction.'
  },
  {
    stageName: '4. Final Genomic Products',
    mitosisPhase: 'DAUGHTER_CELLS',
    meiosisPhase: 'FOUR_HAPLOID_PRODUCTS',
    mitosisMetrics: { n: '2n', chr: 46, chrt: 46, dna: '2C' },
    meiosisMetrics: { n: 'n', chr: 23, chrt: 23, dna: '1C' },
    keyStructuralDifference: 'Mitosis yields TWO genetically identical diploid cells. Meiosis yields FOUR genetically unique haploid gametes.',
    molecularMechanism: 'Independent assortment (2^23 combinations) combined with homologous crossing-over in Prophase I generates infinite diversity.'
  }
];

export const ComparisonLabView: React.FC<ComparisonLabViewProps> = ({
  onSwitchProcess,
  onClose
}) => {
  const { theme } = useAppTheme();
  const isDark = theme === 'dark';

  const [activeMode, setActiveMode] = useState<ComparisonMode>('MITOSIS_VS_MEIOSIS');
  const [selectedStageIdx, setSelectedStageIdx] = useState<number>(0);

  const currentStage = SYNCED_MITOSIS_MEIOSIS_STAGES[selectedStageIdx];

  return (
    <div className={`fixed inset-0 z-40 ${isDark ? 'bg-neutral-950/95 text-neutral-100' : 'bg-slate-50/98 text-slate-900'} backdrop-blur-md flex flex-col p-4 sm:p-6 md:p-8 font-sans overflow-y-auto select-none`}>
      {/* Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center text-xl font-bold">
            ⚖️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                Synchronized Comparative Lab
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black">Biological Division Comparison</h1>
          </div>
        </div>

        {/* Comparison Selector Tabs & Close */}
        <div className="flex items-center gap-3">
          <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-800 text-xs">
            <button
              onClick={() => setActiveMode('MITOSIS_VS_MEIOSIS')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeMode === 'MITOSIS_VS_MEIOSIS'
                  ? 'bg-cyan-500 text-neutral-950 shadow'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Mitosis vs. Meiosis
            </button>
            <button
              onClick={() => setActiveMode('OOGENESIS_VS_SPERMATOGENESIS')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                activeMode === 'OOGENESIS_VS_SPERMATOGENESIS'
                  ? 'bg-purple-500 text-neutral-950 shadow'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Oogenesis vs. Spermatogenesis
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 hover:text-white transition"
            title="Close Comparison Lab"
          >
            ✕
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl w-full mx-auto flex-1 flex flex-col justify-between space-y-6">
        {activeMode === 'MITOSIS_VS_MEIOSIS' ? (
          <div className="space-y-6">
            {/* Stage Selector Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SYNCED_MITOSIS_MEIOSIS_STAGES.map((stg, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedStageIdx(idx)}
                  className={`p-3 rounded-2xl border text-left transition ${
                    idx === selectedStageIdx
                      ? 'bg-cyan-950/40 border-cyan-500/80 text-cyan-200 shadow-lg'
                      : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                  }`}
                >
                  <div className="text-[10px] font-mono text-cyan-400 font-bold mb-1">Stage {idx + 1}</div>
                  <div className="font-bold text-xs truncate">{stg.stageName.replace(/^\d+\.\s*/, '')}</div>
                </button>
              ))}
            </div>

            {/* Side-by-Side Comparison Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Mitosis */}
              <div className="p-6 rounded-3xl bg-neutral-900/80 border border-cyan-500/30 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-cyan-400" />
                      <h2 className="text-lg font-extrabold text-cyan-300">Somatic Mitosis</h2>
                    </div>
                    <span className="font-mono text-xs text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-800/40 font-bold">
                      {currentStage.mitosisPhase}
                    </span>
                  </div>

                  {/* Metrics Badge */}
                  <div className="grid grid-cols-4 gap-2 mb-4 font-mono text-center text-xs">
                    <div className="bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                      <div className="text-[10px] text-neutral-500">Ploidy</div>
                      <div className="text-cyan-300 font-bold">{currentStage.mitosisMetrics.n}</div>
                    </div>
                    <div className="bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                      <div className="text-[10px] text-neutral-500">Chrs</div>
                      <div className="text-cyan-300 font-bold">{currentStage.mitosisMetrics.chr}</div>
                    </div>
                    <div className="bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                      <div className="text-[10px] text-neutral-500">Chrts</div>
                      <div className="text-cyan-300 font-bold">{currentStage.mitosisMetrics.chrt}</div>
                    </div>
                    <div className="bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                      <div className="text-[10px] text-neutral-500">DNA</div>
                      <div className="text-cyan-300 font-bold">{currentStage.mitosisMetrics.dna}</div>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                    Individual replicated chromosomes align independently along the equatorial plate. Each chromosome has two sister kinetochores bi-orienting to opposite spindle poles.
                  </p>
                </div>

                <button
                  onClick={() => {
                    onSwitchProcess('MITOSIS');
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold text-xs border border-cyan-500/40 transition text-center"
                >
                  Explore Mitosis in 3D →
                </button>
              </div>

              {/* Right Column: Meiosis I */}
              <div className="p-6 rounded-3xl bg-neutral-900/80 border border-purple-500/30 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-purple-400" />
                      <h2 className="text-lg font-extrabold text-purple-300">Germline Meiosis I</h2>
                    </div>
                    <span className="font-mono text-xs text-purple-400 bg-purple-950/80 px-2.5 py-1 rounded-lg border border-purple-800/40 font-bold">
                      {currentStage.meiosisPhase}
                    </span>
                  </div>

                  {/* Metrics Badge */}
                  <div className="grid grid-cols-4 gap-2 mb-4 font-mono text-center text-xs">
                    <div className="bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                      <div className="text-[10px] text-neutral-500">Ploidy</div>
                      <div className="text-purple-300 font-bold">{currentStage.meiosisMetrics.n}</div>
                    </div>
                    <div className="bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                      <div className="text-[10px] text-neutral-500">Chrs</div>
                      <div className="text-purple-300 font-bold">{currentStage.meiosisMetrics.chr}</div>
                    </div>
                    <div className="bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                      <div className="text-[10px] text-neutral-500">Chrts</div>
                      <div className="text-purple-300 font-bold">{currentStage.meiosisMetrics.chrt}</div>
                    </div>
                    <div className="bg-neutral-950 p-2 rounded-xl border border-neutral-800">
                      <div className="text-[10px] text-neutral-500">DNA</div>
                      <div className="text-purple-300 font-bold">{currentStage.meiosisMetrics.dna}</div>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                    Homologous chromosomes pair together into 23 bivalents held by chiasmata. Sister kinetochores co-orient toward the same pole (syntelic attachment), allowing whole homologs to be segregated.
                  </p>
                </div>

                <button
                  onClick={() => {
                    onSwitchProcess('MEIOSIS');
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 font-bold text-xs border border-purple-500/40 transition text-center"
                >
                  Explore Meiosis in 3D →
                </button>
              </div>
            </div>

            {/* Spotlight Difference Banner */}
            <div className="p-4 sm:p-5 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <span>⚡ Crucial Structural & Functional Difference</span>
              </div>
              <p className="text-sm font-semibold text-neutral-100">
                {currentStage.keyStructuralDifference}
              </p>
              <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800/80 text-xs text-neutral-300 font-mono">
                <span className="text-neutral-500 font-bold">Mechanism: </span>
                {currentStage.molecularMechanism}
              </div>
            </div>
          </div>
        ) : (
          /* Oogenesis vs Spermatogenesis 9-Axis Matrix View */
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-800/40 text-xs text-purple-200">
              <span className="font-bold">Authoritative Comparative Ground Truth: </span>
              Female and male gametogenesis execute identical fundamental meiotic biochemistry (reduction from 2n to n), but are deployed inside entirely different anatomical niches with radically diverging temporal, structural, and reproductive resource strategies.
            </div>

            <div className="overflow-x-auto rounded-2xl border border-neutral-800 shadow-xl">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead>
                  <tr className="bg-neutral-900 border-b border-neutral-800 text-[11px] uppercase tracking-wider text-neutral-400">
                    <th className="p-3.5 w-1/4">Comparison Axis</th>
                    <th className="p-3.5 w-3/8 text-rose-400">Human Female Oogenesis</th>
                    <th className="p-3.5 w-3/8 text-sky-400">Human Male Spermatogenesis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60 bg-neutral-950/60">
                  {OOGENESIS_VS_SPERMATOGENESIS_COMPARISON.map((row, idx) => (
                    <tr key={idx} className="hover:bg-neutral-900/40 transition">
                      <td className="p-3.5 font-bold text-neutral-200 align-top">
                        {row.axis}
                        <div className="text-[10px] text-neutral-500 font-normal mt-1 leading-relaxed">
                          {row.significance}
                        </div>
                      </td>
                      <td className="p-3.5 text-neutral-300 align-top leading-relaxed border-l border-neutral-800/60 bg-rose-950/5">
                        {row.oogenesis}
                      </td>
                      <td className="p-3.5 text-neutral-300 align-top leading-relaxed border-l border-neutral-800/60 bg-sky-950/5">
                        {row.spermatogenesis}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
