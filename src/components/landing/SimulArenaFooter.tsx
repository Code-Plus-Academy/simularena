'use client';

import React from 'react';
import Link from 'next/link';

export const SimulArenaFooter: React.FC = () => {
  return (
    <footer className="w-full border-t border-border-light dark:border-border-dark bg-surface-light dark:bg-canvas-dark text-neutral-600 dark:text-neutral-400 text-xs">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand & Identity */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 flex items-center justify-center font-mono font-bold text-xs">
                sA
              </div>
              <span className="font-bold text-sm tracking-tight text-neutral-900 dark:text-white">
                simulArena
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              Interactive 3D virtual STEM laboratories engineered for conceptual mastery. By Code+ Academy & Toppers Academy.
            </p>
            <div className="pt-2">
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-neutral-100 dark:bg-surface-dark border border-border-light dark:border-border-dark text-neutral-600 dark:text-neutral-300">
                Next.js 15 • Three.js WebGL2
              </span>
            </div>
          </div>

          {/* Col 2: Live 3D Simulations */}
          <div>
            <div className="font-mono font-bold uppercase text-[10px] tracking-wider text-neutral-900 dark:text-white mb-3">
              Live Virtual Labs
            </div>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/biology" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Cell Division & Chromosomes (3D)
                </Link>
              </li>
              <li>
                <Link href="/biology" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Human Oogenesis & Dictyate Arrest (3D)
                </Link>
              </li>
              <li>
                <Link href="/biology" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Human Spermatogenesis & BTB (3D)
                </Link>
              </li>
              <li>
                <Link href="/generator" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  3D AC Generator & Faraday Lab
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Disciplines */}
          <div>
            <div className="font-mono font-bold uppercase text-[10px] tracking-wider text-neutral-900 dark:text-white mb-3">
              Curriculum Disciplines
            </div>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#disciplines" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Cellular & Molecular Biology
                </a>
              </li>
              <li>
                <a href="#disciplines" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Reproductive Physiology & Genetics
                </a>
              </li>
              <li>
                <a href="#disciplines" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Electromagnetism & Wave Dynamics
                </a>
              </li>
              <li>
                <a href="#disciplines" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
                  Physical Chemistry & Kinetics
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Platform Shortcuts */}
          <div>
            <div className="font-mono font-bold uppercase text-[10px] tracking-wider text-neutral-900 dark:text-white mb-3">
              Simulator Key Shortcuts
            </div>
            <div className="space-y-1.5 font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
              <div className="flex items-center justify-between">
                <span>Play / Pause</span>
                <kbd className="px-1.5 py-0.5 rounded border border-border-light dark:border-border-dark bg-neutral-100 dark:bg-surface-dark">Space</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Step Forward / Back</span>
                <kbd className="px-1.5 py-0.5 rounded border border-border-light dark:border-border-dark bg-neutral-100 dark:bg-surface-dark">← / →</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Focus / Fullscreen</span>
                <kbd className="px-1.5 py-0.5 rounded border border-border-light dark:border-border-dark bg-neutral-100 dark:bg-surface-dark">KeyF</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Theme Toggle</span>
                <kbd className="px-1.5 py-0.5 rounded border border-border-light dark:border-border-dark bg-neutral-100 dark:bg-surface-dark">KeyT</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Reset Simulation</span>
                <kbd className="px-1.5 py-0.5 rounded border border-border-light dark:border-border-dark bg-neutral-100 dark:bg-surface-dark">KeyR</kbd>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Academy Attribution */}
        <div className="pt-8 border-t border-border-light dark:border-border-dark flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500 dark:text-neutral-400">
          <div>
            © {new Date().getFullYear()} simulArena • Code+ Academy & Kapse Toppers Academy. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <a href="#catalog" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
              Simulation Catalog
            </a>
            <span>•</span>
            <a href="#pedagogy" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
              Pedagogy
            </a>
            <span>•</span>
            <a href="#academy" className="hover:text-neutral-950 dark:hover:text-white transition-colors">
              About
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
