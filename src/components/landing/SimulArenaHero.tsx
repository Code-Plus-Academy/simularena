'use client';

import React from 'react';
import Link from 'next/link';
import { IconBolt, IconMicroscope, IconCheck } from '@/components/icons/AppIcons';

export const SimulArenaHero: React.FC = () => {
  return (
    <section className="relative w-full pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden border-b border-border-light dark:border-border-dark bg-canvas-light dark:bg-canvas-dark">
      {/* Subtle radial ambient background light */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-[480px] pointer-events-none opacity-40 dark:opacity-20 blur-3xl rounded-full bg-gradient-to-tr from-cyan-500/10 via-rose-500/5 to-amber-500/10" 
        aria-hidden="true"
      />

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        {/* Instagram/YouTube-Style Creator Platform Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-neutral-800 dark:text-neutral-200 text-xs font-mono mb-6 tracking-wide shadow-xs">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold">simulArena</span>
          <span className="text-neutral-400">•</span>
          <span className="text-neutral-600 dark:text-neutral-400">By Code+ Academy &amp; Toppers Academy</span>
          <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-blue-500 text-white text-[9px] font-bold">
            <IconCheck className="w-2.5 h-2.5" />
          </span>
        </div>

        {/* Adaptive Clamp Main Title */}
        <h1 className="w-full max-w-5xl text-[clamp(2.2rem,5.5vw,4.5rem)] font-extrabold text-neutral-900 dark:text-white tracking-tight leading-[1.06] mb-5">
          Interactive 3D STEM Laboratories for{' '}
          <span className="bg-gradient-to-r from-amber-500 via-rose-500 to-cyan-500 bg-clip-text text-transparent">
            Deep Scientific Mastery
          </span>
        </h1>

        {/* Narrative Description */}
        <p className="w-full max-w-3xl text-sm sm:text-base md:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal mb-8">
          Moving beyond passive textbook diagrams. <strong>simulArena</strong> by Code+ Academy pairs deterministic mathematical physics and cellular state engines with real-time 60 FPS WebGL choreography, multi-scale semantic zoom, and interactive &ldquo;What-If&rdquo; hypothesis experimentation.
        </p>

        {/* Primary Call to Action Controls (YouTube & Instagram Action Buttons) */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 w-full max-w-md sm:max-w-none mb-12">
          {/* AC Generator Lab CTA */}
          <Link
            href="/generator"
            className="w-full sm:w-auto h-12 px-6 rounded-full bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 font-bold text-xs tracking-wide transition-all shadow-md flex items-center justify-center gap-2 group"
          >
            <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center">
              <IconBolt className="w-3.5 h-3.5" />
            </span>
            <span>Launch AC Generator 3D Lab</span>
            <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>

          {/* Biology Lab CTA */}
          <Link
            href="/biology"
            className="w-full sm:w-auto h-12 px-6 rounded-full bg-surface-light dark:bg-surface-subtleDark hover:bg-neutral-100 dark:hover:bg-surface-dark border border-border-light dark:border-border-dark text-neutral-900 dark:text-neutral-100 font-semibold text-xs tracking-wide transition-colors flex items-center justify-center gap-2 shadow-xs"
          >
            <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-500 flex items-center justify-center">
              <IconMicroscope className="w-3.5 h-3.5" />
            </span>
            <span>Launch Cell Biology Arena</span>
            <span>→</span>
          </Link>

          {/* Browse Catalog CTA */}
          <a
            href="#catalog"
            className="w-full sm:w-auto h-12 px-5 rounded-full border border-dashed border-border-light dark:border-border-dark hover:border-neutral-400 dark:hover:border-neutral-600 text-neutral-600 dark:text-neutral-400 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Browse All Simulations</span>
            <span className="text-[10px]">↓</span>
          </a>
        </div>

        {/* Live Architecture Metrics Ticker */}
        <div className="w-full max-w-5xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-left">
          <div className="p-4 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-xs">
            <div className="font-mono text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mb-0.5">
              4 Pathways
            </div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              Mitosis, Meiosis, Oogenesis &amp; Spermatogenesis
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-xs">
            <div className="font-mono text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mb-0.5">
              46 &amp; 23
            </div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              Individual Chromatids &amp; Synapsed Bivalents
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-xs">
            <div className="font-mono text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mb-0.5">
              12 Scales
            </div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              L0 Organism to L11 Molecular Kinetochores
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-xs">
            <div className="font-mono text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mb-0.5">
              60 FPS
            </div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              Deterministic RK4 &amp; Kinetic Solvers
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-xs col-span-2 sm:col-span-1">
            <div className="font-mono text-xl sm:text-2xl font-bold text-cyan-600 dark:text-cyan-400 mb-0.5">
              Zero Guesswork
            </div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
              Peer-Reviewed Physics &amp; Cell Biology Provenance
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
