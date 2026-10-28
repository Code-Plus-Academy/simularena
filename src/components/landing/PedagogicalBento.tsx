'use client';

import React from 'react';

export const PedagogicalBento: React.FC = () => {
  return (
    <section id="pedagogy" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-border-light dark:border-border-dark">
      {/* Section Header */}
      <div className="max-w-3xl mb-12">
        <div className="text-xs font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1">
          Pedagogical Architecture
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white tracking-tight leading-snug mb-3">
          Built for Deep Conceptual Mastery, Not Surface Animation
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed font-normal">
          Most educational software uses canned video clips or pre-baked 3D animations that disguise scientific principles. simulArena is engineered on four uncompromising architectural pillars:
        </p>
      </div>

      {/* Asymmetrical Bento Box Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {/* Bento 1: Deterministic State Engine (Large 2-col) */}
        <div className="md:col-span-2 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 sm:p-8 flex flex-col justify-between shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-accent-blueMuted text-accent-blue text-[10px] font-mono font-semibold mb-4 border border-accent-blue/20">
              PILLAR 01 • MATHEMATICAL FIDELITY
            </div>
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-3">
              Pure TypeScript State Engines
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-6">
              Our simulations execute independent 60 Hz biological and physical state machines. The 3D viewports are purely observational renderers. If you pause, step backwards by 1 tick, or scrub to an arbitrary millisecond, the physical coordinates, chemical tensions, and checkpoint states evaluate with zero hysteresis.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark font-mono text-[11px] text-neutral-700 dark:text-neutral-300 space-y-1">
            <div className="text-neutral-400 dark:text-neutral-500 font-bold text-[10px] uppercase tracking-wider mb-1">
              State Engine Invariant Guarantee:
            </div>
            <div className="text-accent-blue font-semibold">
              activeTimelineStage === engineStage === eventStage === renderStage
            </div>
            <div className="text-neutral-500 dark:text-neutral-400 text-[10px]">
              Deterministic bi-directional scrubbing across 100% of biological & physical milestones.
            </div>
          </div>
        </div>

        {/* Bento 2: 12-Level Semantic Zoom */}
        <div className="md:col-span-1 lg:col-span-2 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 sm:p-8 flex flex-col justify-between shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-accent-greenMuted text-accent-green text-[10px] font-mono font-semibold mb-4 border border-accent-green/20">
              PILLAR 02 • MULTI-SCALE CONTINUITY
            </div>
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-3">
              12-Level Semantic Zoom Hierarchy
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-6">
              Students frequently struggle to connect microscopic molecular events with anatomical organs. simulArena coordinates smooth camera distances and dynamic geometry from whole human anatomy down to sub-nanometer kinetochore complexes.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
            {['L0 Organism', 'L1 Repro System', 'L2 Gonad', 'L3 Tissue', 'L4 Niche', 'L5 Cell', 'L6 Nucleus', 'L7 Chromosome', 'L8 Chromatid', 'L9 Kinetochore', 'L10 SC Complex', 'L11 Molecular'].map((lvl, i) => (
              <span key={i} className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-canvas-dark text-neutral-700 dark:text-neutral-300 border border-border-light dark:border-border-dark">
                {lvl}
              </span>
            ))}
          </div>
        </div>

        {/* Bento 3: What-If Experimental Labs */}
        <div className="md:col-span-1 lg:col-span-2 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 sm:p-8 flex flex-col justify-between shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-accent-amberMuted text-accent-amber text-[10px] font-mono font-semibold mb-4 border border-accent-amber/20">
              PILLAR 03 • INQUIRY-BASED EXPERIMENTATION
            </div>
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-3">
              &ldquo;What-If&rdquo; Guided Perturbation Labs
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-6">
              True scientific understanding happens when students can break the system. Inject chemical spindle poisons like Nocodazole, inhibit motor proteins like Monastrol, knockout Shugoshin Sgo1, or alter electrical resistance to observe real-time causal failure modes and checkpoint arrests.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
            <span className="font-semibold text-accent-amber">Supported Perturbations: </span>
            <span className="text-neutral-600 dark:text-neutral-400">Nocodazole Arrest • Monastrol Monopolar • Sgo1 Knockout • Non-Disjunction Aneuploidy • Load Impedance Variation</span>
          </div>
        </div>

        {/* Bento 4: Scientific Provenance */}
        <div className="md:col-span-2 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 sm:p-8 flex flex-col justify-between shadow-sm">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-accent-redMuted text-accent-red text-[10px] font-mono font-semibold mb-4 border border-accent-red/20">
              PILLAR 04 • PRIMARY SCIENTIFIC CITATIONS
            </div>
            <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-3">
              Zero Hallucination & Literature Provenance
            </h3>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed mb-6">
              Every molecular interaction, motor velocity, and electrical relationship is cross-referenced with peer-reviewed scientific literature and textbook benchmarks (Alberts, Lodish, Halliday & Resnick). Clicking any structure in the Context-Aware Inspector reveals its biological provenance and formal evidence record.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
            <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark">
              Faraday (1831)
            </span>
            <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark">
              Lenz (1834)
            </span>
            <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark">
              Mitchison & Kirschner (1984)
            </span>
            <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark">
              Nicklas (1997 SAC)
            </span>
            <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark">
              Watanabe (2004 Shugoshin)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
