'use client';

/**
 * BIOLOGY EXPLORER HOME SCREEN (PHASE 5)
 * 
 * Provides a clean, pedagogical, non-overwhelming gateway into the simulation platform:
 * - Direct pathways into the 4 core biological systems (Mitosis, Meiosis, Oogenesis, Spermatogenesis)
 * - Fast-track into Guided Lessons, Synchronized Comparison Lab, and What-If Lab
 * - Responsive, theme-aware, fluid typography
 */

import React from 'react';
import { useAppTheme } from '../core/themeContext.tsx';
import type { BiologicalProcess } from '../core/types.ts';
import {
  IconMicroscope,
  IconDna,
  IconAtom,
  IconBolt,
  IconCompass,
} from '@/components/icons/AppIcons';

export type AppExperienceMode = 'HOME' | 'EXPLORE' | 'GUIDED_LEARN' | 'COMPARE' | 'WHAT_IF';

interface BiologyExplorerHomeProps {
  onSelectProcess: (process: BiologicalProcess) => void;
  onSelectMode: (mode: AppExperienceMode) => void;
  onStartGuidedLesson: (lessonId: string) => void;
}

export const BiologyExplorerHome: React.FC<BiologyExplorerHomeProps> = ({
  onSelectProcess,
  onSelectMode,
  onStartGuidedLesson
}) => {
  const { theme } = useAppTheme();
  const isDark = theme === 'dark';

  return (
    <div className={`w-full min-h-screen ${isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-slate-50 text-slate-900'} flex flex-col justify-between p-4 sm:p-8 md:p-12 transition-colors duration-300 font-sans`}>
      {/* Top Header */}
      <header className="max-w-6xl w-full mx-auto pt-4 pb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-800/40">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              Interactive 3D Cell Division & Gametogenesis
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/30">
              12 Biological Scales
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            Biology Explorer
          </h1>
          <p className="text-sm sm:text-base text-neutral-400 max-w-2xl mt-2 leading-relaxed">
            Discover how human cells replicate, divide, and generate unique genetic diversity through state-driven, scientifically rigorous 3D simulations.
          </p>
        </div>

        {/* Global Action Badges */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectMode('GUIDED_LEARN')}
            className="px-4 py-2 rounded-xl text-xs font-bold transition bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/30 flex items-center gap-2"
          >
            <IconMicroscope className="w-4 h-4" />
            <span>Start Guided Tour</span>
          </button>
        </div>
      </header>

      {/* Main Pathways Grid */}
      <main className="max-w-6xl w-full mx-auto py-8 space-y-12">
        {/* Section 1: Explore by Process */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-neutral-400">
              Step 1: Choose a Biological System to Explore
            </h2>
            <span className="text-[11px] text-neutral-500">Free 3D Navigation & Inspection</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Card 1: Mitosis */}
            <div
              onClick={() => {
                onSelectProcess('MITOSIS');
                onSelectMode('EXPLORE');
              }}
              className={`group relative rounded-2xl p-6 transition-all duration-300 cursor-pointer border ${
                isDark 
                  ? 'bg-neutral-900/60 hover:bg-neutral-900 border-neutral-800 hover:border-cyan-500/50' 
                  : 'bg-white hover:bg-slate-100/80 border-slate-200 hover:border-cyan-400'
              } shadow-lg hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between`}
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center text-lg font-bold mb-4 border border-cyan-500/30 group-hover:scale-110 transition-transform">
                  <IconDna className="w-5 h-5" />
                </div>
                <div className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider mb-1">
                  Somatic Division
                </div>
                <h3 className="text-lg font-bold mb-2">Mitosis</h3>
                <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                  Explore how 46 duplicated chromosomes align on the metaphase plate and synchronously separate into two identical diploid cells (2n).
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-800/40 flex items-center justify-between text-[11px]">
                <span className="font-mono text-cyan-400/90 font-semibold">2n = 46 chrs</span>
                <span className="text-neutral-500 group-hover:text-neutral-300 transition-colors">Launch 3D →</span>
              </div>
            </div>

            {/* Card 2: Meiosis */}
            <div
              onClick={() => {
                onSelectProcess('MEIOSIS');
                onSelectMode('EXPLORE');
              }}
              className={`group relative rounded-2xl p-6 transition-all duration-300 cursor-pointer border ${
                isDark 
                  ? 'bg-neutral-900/60 hover:bg-neutral-900 border-neutral-800 hover:border-purple-500/50' 
                  : 'bg-white hover:bg-slate-100/80 border-slate-200 hover:border-purple-400'
              } shadow-lg hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between`}
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center text-lg font-bold mb-4 border border-purple-500/30 group-hover:scale-110 transition-transform">
                  <IconAtom className="w-5 h-5" />
                </div>
                <div className="text-[10px] uppercase font-bold text-purple-400 tracking-wider mb-1">
                  Germline Reduction
                </div>
                <h3 className="text-lg font-bold mb-2">Meiosis</h3>
                <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                  Witness 23 homologous bivalents form synaptonemal complexes, cross over at chiasmata, and undergo two divisions to yield four unique haploid gametes (n).
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-800/40 flex items-center justify-between text-[11px]">
                <span className="font-mono text-purple-400/90 font-semibold">2n → n = 23</span>
                <span className="text-neutral-500 group-hover:text-neutral-300 transition-colors">Launch 3D →</span>
              </div>
            </div>

            {/* Card 3: Oogenesis */}
            <div
              onClick={() => {
                onSelectProcess('OOGENESIS');
                onSelectMode('EXPLORE');
              }}
              className={`group relative rounded-2xl p-6 transition-all duration-300 cursor-pointer border ${
                isDark 
                  ? 'bg-neutral-900/60 hover:bg-neutral-900 border-neutral-800 hover:border-rose-500/50' 
                  : 'bg-white hover:bg-slate-100/80 border-slate-200 hover:border-rose-400'
              } shadow-lg hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between`}
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center text-lg font-bold mb-4 border border-rose-500/30 group-hover:scale-110 transition-transform">
                  <IconMicroscope className="w-5 h-5" />
                </div>
                <div className="text-[10px] uppercase font-bold text-rose-400 tracking-wider mb-1">
                  Female Lifespan
                </div>
                <h3 className="text-lg font-bold mb-2">Oogenesis</h3>
                <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                  Navigate from ovarian follicles to 50-year dictyate arrest, acentrosomal cortical spindles, asymmetric polar bodies (PB1/PB2), and 2PN zygote activation.
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-800/40 flex items-center justify-between text-[11px]">
                <span className="font-mono text-rose-400/90 font-semibold">1 Egg + Polar Bodies</span>
                <span className="text-neutral-500 group-hover:text-neutral-300 transition-colors">Launch 3D →</span>
              </div>
            </div>

            {/* Card 4: Spermatogenesis */}
            <div
              onClick={() => {
                onSelectProcess('SPERMATOGENESIS');
                onSelectMode('EXPLORE');
              }}
              className={`group relative rounded-2xl p-6 transition-all duration-300 cursor-pointer border ${
                isDark 
                  ? 'bg-neutral-900/60 hover:bg-neutral-900 border-neutral-800 hover:border-sky-500/50' 
                  : 'bg-white hover:bg-slate-100/80 border-slate-200 hover:border-sky-400'
              } shadow-lg hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between`}
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center text-lg font-bold mb-4 border border-sky-500/30 group-hover:scale-110 transition-transform">
                  <IconBolt className="w-5 h-5" />
                </div>
                <div className="text-[10px] uppercase font-bold text-sky-400 tracking-wider mb-1">
                  Continuous Cycling
                </div>
                <h3 className="text-lg font-bold mb-2">Spermatogenesis</h3>
                <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                  Explore seminiferous tubules, blood-testis barrier immunoprivilege, spermiogenesis metamorphosis, 90% protamination, and dynamic flagellar motility.
                </p>
              </div>

              <div className="pt-3 border-t border-neutral-800/40 flex items-center justify-between text-[11px]">
                <span className="font-mono text-sky-400/90 font-semibold">4 Motile Sperm</span>
                <span className="text-neutral-500 group-hover:text-neutral-300 transition-colors">Launch 3D →</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Educational Experiences & Labs */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-neutral-400">
              Step 2: Interactive Educational Labs & Guided Journeys
            </h2>
            <span className="text-[11px] text-neutral-500">Structured Learning & Scientific Hypothesis Testing</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Guided Learning Card */}
            <div
              onClick={() => onSelectMode('GUIDED_LEARN')}
              className={`rounded-2xl p-6 border transition-all cursor-pointer ${
                isDark 
                  ? 'bg-gradient-to-br from-neutral-900/90 to-purple-950/20 border-neutral-800 hover:border-purple-500/40' 
                  : 'bg-white border-slate-200 hover:border-purple-300'
              } shadow-lg hover:shadow-xl`}
            >
              <div className="flex items-center justify-between mb-3">
                <IconMicroscope className="w-6 h-6 text-purple-400" />
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30">
                  Step-by-Step
                </span>
              </div>
              <h3 className="text-base font-bold mb-1.5">Guided Learning Masterclasses</h3>
              <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                Structured pedagogical lessons with automated camera focusing, step explanations, and interactive checkpoints testing key misconceptions.
              </p>
              <div className="space-y-1.5 text-[11px]">
                <div 
                  onClick={(e) => { e.stopPropagation(); onStartGuidedLesson('lesson-mitosis-core'); }}
                  className="p-2 rounded-lg bg-neutral-950/40 hover:bg-neutral-950/80 border border-neutral-800/80 text-cyan-300 flex items-center justify-between transition"
                >
                  <span>1. Mitosis: Somatic Division Masterclass</span>
                  <span className="text-[10px] text-neutral-500 font-mono">14 Steps</span>
                </div>
                <div 
                  onClick={(e) => { e.stopPropagation(); onStartGuidedLesson('lesson-meiosis-core'); }}
                  className="p-2 rounded-lg bg-neutral-950/40 hover:bg-neutral-950/80 border border-neutral-800/80 text-purple-300 flex items-center justify-between transition"
                >
                  <span>2. Meiosis: Genetic Diversity Masterclass</span>
                  <span className="text-[10px] text-neutral-500 font-mono">15 Steps</span>
                </div>
              </div>
            </div>

            {/* Comparison Lab Card */}
            <div
              onClick={() => onSelectMode('COMPARE')}
              className={`rounded-2xl p-6 border transition-all cursor-pointer ${
                isDark 
                  ? 'bg-gradient-to-br from-neutral-900/90 to-cyan-950/20 border-neutral-800 hover:border-cyan-500/40' 
                  : 'bg-white border-slate-200 hover:border-cyan-300'
              } shadow-lg hover:shadow-xl`}
            >
              <div className="flex items-center justify-between mb-3">
                <IconCompass className="w-6 h-6 text-cyan-400" />
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  Synchronized 3D
                </span>
              </div>
              <h3 className="text-base font-bold mb-1.5">Comparison Laboratory</h3>
              <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                Compare processes side-by-side with synchronized time scrubbers, aligned camera targets, and direct metric readouts:
              </p>
              <ul className="space-y-1 text-[11px] text-neutral-300 list-disc list-inside">
                <li><strong className="text-neutral-100">Mitosis vs. Meiosis I</strong> (Sister vs Homolog bi-orientation)</li>
                <li><strong className="text-neutral-100">Oogenesis vs. Spermatogenesis</strong> (9-Axis Comparative Matrix)</li>
                <li><strong className="text-neutral-100">Two-Step Cohesin Cleavage</strong> (Arm REC8 vs Centromeric REC8)</li>
              </ul>
            </div>

            {/* What-If Lab Card */}
            <div
              onClick={() => onSelectMode('WHAT_IF')}
              className={`rounded-2xl p-6 border transition-all cursor-pointer ${
                isDark 
                  ? 'bg-gradient-to-br from-neutral-900/90 to-amber-950/20 border-neutral-800 hover:border-amber-500/40' 
                  : 'bg-white border-slate-200 hover:border-amber-300'
              } shadow-lg hover:shadow-xl`}
            >
              <div className="flex items-center justify-between mb-3">
                <IconAtom className="w-6 h-6 text-amber-400" />
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  Perturbations
                </span>
              </div>
              <h3 className="text-base font-bold mb-1.5">What-If Experimental Lab</h3>
              <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                Test biological hypotheses in a controlled environment by inducing genetic mutations and molecular failures:
              </p>
              <ul className="space-y-1 text-[11px] text-neutral-300 list-disc list-inside">
                <li>Disable SAC: Unattached kinetochores bypass checkpoint</li>
                <li>Loss of Shugoshin Sgo1: Catastrophic premature sister cleavage</li>
                <li>Disrupt BTB: Autoimmune attack on haploid sperm cells</li>
                <li>Dictyate cohesin decay: Age-related maternal aneuploidy</li>
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto pt-6 border-t border-neutral-800/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
        <div>
          <span>Antigravity Science & Toppers Academy • Canonical Biological State Engine v5.0</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Keyboard: Space (Play/Pause) • ←/→ (Step) • R (Reset)</span>
        </div>
      </footer>
    </div>
  );
};
