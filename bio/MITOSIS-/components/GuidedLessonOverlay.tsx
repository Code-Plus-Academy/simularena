'use client';

/**
 * GUIDED LESSON OVERLAY COMPONENT (PHASE 5)
 * 
 * Interactive pedagogical tour guide anchored in the 3D viewport:
 * - Step-by-step biological explanations (Basic, Advanced, Why It Matters)
 * - Auto-transitions 3D simulation phase and focuses target camera views
 * - Interactive checkpoint questions with instant feedback
 * - Progress indicator and lesson navigation
 */

import React, { useState, useEffect } from 'react';
import { useAppTheme } from '../core/themeContext.tsx';
import type { GuidedLesson, LessonStep } from '../core/lessonData.ts';
import { IconSearch, IconCheck } from '@/components/icons/AppIcons';

interface GuidedLessonOverlayProps {
  lesson: GuidedLesson;
  currentStepIndex: number;
  onGoToStep: (stepIndex: number) => void;
  onCloseLesson: () => void;
  onFocusTarget: (targetEntityId?: string) => void;
}

export const GuidedLessonOverlay: React.FC<GuidedLessonOverlayProps> = ({
  lesson,
  currentStepIndex,
  onGoToStep,
  onCloseLesson,
  onFocusTarget
}) => {
  const { theme } = useAppTheme();
  const isDark = theme === 'dark';

  const step: LessonStep = lesson.steps[currentStepIndex] || lesson.steps[0];
  const totalSteps = lesson.steps.length;
  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  // Checkpoint question state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);

  // Reset question state when step changes
  useEffect(() => {
    setSelectedOption(null);
    setHasSubmitted(false);
  }, [currentStepIndex]);

  const handleSelectOption = (index: number) => {
    if (hasSubmitted) return;
    setSelectedOption(index);
    setHasSubmitted(true);
  };

  const isQuestionAnsweredCorrectly = 
    step.question && selectedOption !== null && selectedOption === step.question.correctIndex;

  return (
    <div className="absolute top-16 right-4 sm:right-6 bottom-24 z-30 max-w-md w-full pointer-events-none flex flex-col justify-end">
      <div className={`pointer-events-auto w-full ${
        isDark ? 'bg-neutral-900/95 border-neutral-800 text-neutral-200' : 'bg-white/95 border-slate-200 text-slate-800'
      } backdrop-blur-md border rounded-2xl p-5 shadow-2xl flex flex-col max-h-[80vh] overflow-y-auto font-sans transition-all`}>
        
        {/* Top Header */}
        <div className="flex items-start justify-between border-b border-neutral-800/40 pb-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30">
                Guided Lesson
              </span>
              <span className="text-[10px] font-mono text-neutral-400">
                Step {step.stepNumber} of {totalSteps}
              </span>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-neutral-100">{step.title}</h2>
          </div>
          <button
            onClick={onCloseLesson}
            className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition"
            title="Exit Lesson"
          >
            ✕
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-neutral-800/60 rounded-full h-1.5 mb-4 overflow-hidden">
          <div
            className="bg-gradient-to-r from-purple-500 to-cyan-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Explanation Sections */}
        <div className="space-y-3 mb-4 text-xs leading-relaxed">
          {/* Basic Explanation */}
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-1">
              What Is Happening
            </span>
            <p className="text-neutral-200">{step.explanation.basic}</p>
          </div>

          {/* Advanced Biological Mechanism */}
          <div className="p-3 rounded-xl bg-neutral-950/40 border border-neutral-800/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block mb-1">
              Molecular Mechanism
            </span>
            <p className="text-neutral-300 text-[11px]">{step.explanation.advanced}</p>
          </div>

          {/* Why It Matters */}
          <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-800/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 block mb-1">
              Why This Matters
            </span>
            <p className="text-purple-200/90 text-[11px]">{step.explanation.whyItMatters}</p>
          </div>

          {/* Interaction Prompt (if any) */}
          {step.interactionPrompt && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-[11px] flex items-center gap-2">
              <IconSearch className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{step.interactionPrompt}</span>
            </div>
          )}
        </div>

        {/* Checkpoint Question (if present on this step) */}
        {step.question && (
          <div className="p-3.5 rounded-xl bg-neutral-950/80 border border-neutral-800 mb-4 space-y-2">
            <div className="flex items-center gap-1.5 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
              <span>Checkpoint Question</span>
            </div>
            <p className="font-semibold text-xs text-neutral-100">{step.question.prompt}</p>

            <div className="space-y-1.5 pt-1">
              {step.question.options.map((opt, idx) => {
                let btnStyle = 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700';
                if (hasSubmitted) {
                  if (idx === step.question?.correctIndex) {
                    btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-bold';
                  } else if (idx === selectedOption) {
                    btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-300 line-through';
                  } else {
                    btnStyle = 'bg-neutral-900/40 border-neutral-800/40 text-neutral-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={hasSubmitted}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-2 rounded-lg text-xs border transition flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {hasSubmitted && idx === step.question?.correctIndex && (
                      <span className="text-emerald-400 font-bold">✓</span>
                    )}
                    {hasSubmitted && idx === selectedOption && idx !== step.question?.correctIndex && (
                      <span className="text-rose-400 font-bold">✕</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Answer Feedback */}
            {hasSubmitted && (
              <div className={`p-2.5 rounded-lg text-[11px] leading-relaxed border mt-2 ${
                isQuestionAnsweredCorrectly
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-800/60 text-rose-200'
              }`}>
                <div className="font-bold mb-0.5 flex items-center gap-1.5">
                  {isQuestionAnsweredCorrectly ? (
                    <>
                      <IconCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Correct Understanding!</span>
                    </>
                  ) : (
                    <span>Review Concept</span>
                  )}
                </div>
                <div>{step.question.explanation}</div>
              </div>
            )}
          </div>
        )}

        {/* Navigation & Action Footer */}
        <div className="pt-3 border-t border-neutral-800/40 flex items-center justify-between gap-2">
          <button
            disabled={currentStepIndex === 0}
            onClick={() => onGoToStep(currentStepIndex - 1)}
            className="px-3 py-1.5 rounded-xl border border-neutral-800 hover:bg-neutral-800 disabled:opacity-40 disabled:hover:bg-transparent text-xs text-neutral-300 transition"
          >
            ← Previous
          </button>

          {step.targetEntityId && (
            <button
              onClick={() => onFocusTarget(step.targetEntityId)}
              className="px-2.5 py-1.5 rounded-xl bg-neutral-800/80 hover:bg-neutral-700 text-neutral-200 text-xs transition border border-neutral-700"
              title="Align Camera Directly on Target Entity"
            >
              Focus 3D
            </button>
          )}

          {currentStepIndex < totalSteps - 1 ? (
            <button
              onClick={() => onGoToStep(currentStepIndex + 1)}
              className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition shadow-md shadow-purple-900/30"
            >
              Next Step →
            </button>
          ) : (
            <button
              onClick={onCloseLesson}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md shadow-emerald-900/30"
            >
              ✓ Complete Tour
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
