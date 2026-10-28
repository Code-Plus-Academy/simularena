'use client';

import React from 'react';

export const AcademyBanner: React.FC = () => {
  return (
    <section id="academy" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-border-light dark:border-border-dark">
      <div className="rounded-2xl bg-neutral-900 text-white dark:bg-surface-dark dark:text-neutral-100 p-8 sm:p-12 lg:p-14 border border-neutral-800 dark:border-border-dark relative overflow-hidden shadow-lg">
        {/* Subtle background glow */}
        <div 
          className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" 
          aria-hidden="true" 
        />

        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 dark:bg-surface-subtleDark border border-white/20 dark:border-border-dark text-xs font-mono mb-6">
            <span>INSTITUTIONAL PEDAGOGY</span>
            <span>•</span>
            <span className="text-cyan-300">Code+ Academy & Toppers Academy</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mb-5 leading-tight">
            Engineered by Educators for Students Who Aim to Rank at the Very Top
          </h2>

          <p className="text-sm sm:text-base text-neutral-300 dark:text-neutral-300 leading-relaxed mb-8">
            At Code+ Academy and Kapse Toppers Academy, we reject rote memorization of formulas and static textbook slides. Competitive exams like NEET, JEE, and advanced university programs test whether a student can reason through novel boundary conditions. simulArena gives students the superpower to interact with the underlying physical laws and cellular machinery directly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-neutral-800 dark:border-border-dark text-xs font-mono">
            <div>
              <div className="font-bold text-base text-white mb-1">Concept First</div>
              <div className="text-neutral-400">
                Visualizing magnetic flux and chromosome disjunction builds intuition before algebraic derivation.
              </div>
            </div>

            <div>
              <div className="font-bold text-base text-white mb-1">Exam Tested</div>
              <div className="text-neutral-400">
                Direct alignment with question banks, tricky exceptions, and multi-concept questions in NEET & JEE.
              </div>
            </div>

            <div>
              <div className="font-bold text-base text-white mb-1">Uncompromising Rigor</div>
              <div className="text-neutral-400">
                Formulas, constants, and cellular mechanics match peer-reviewed scientific specifications 1:1.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
