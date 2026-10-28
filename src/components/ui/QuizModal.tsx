'use client';

import React, { useState } from 'react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_QUESTIONS: Question[] = [
  {
    id: 1,
    question: 'At which coil position is the generated instantaneous EMF at its maximum value?',
    options: [
      'When the plane of the coil is perpendicular to the magnetic field lines (θ = 0°)',
      'When the plane of the coil is parallel to the magnetic field lines (θ = 90° or 270°)',
      'When the magnetic flux passing through the coil is at its maximum',
      'When the rotor stops rotating',
    ],
    correctIndex: 1,
    explanation: 'When the coil is parallel to the field lines (θ = 90° or 270°), the conductors cut across magnetic flux lines at their maximum perpendicular speed, resulting in the highest rate of flux change (dΦ/dt) and peak induced EMF!',
  },
  {
    id: 2,
    question: 'If you double both the number of coil turns (N) and the magnetic field strength (B), what happens to the peak induced voltage?',
    options: [
      'It remains unchanged',
      'It doubles (2x)',
      'It quadruples (4x)',
      'It halves (0.5x)',
    ],
    correctIndex: 2,
    explanation: 'According to Faraday\'s Law, ℰ_peak = N · B · A · ω. Peak EMF is directly proportional to both N and B. Doubling both yields 2 · 2 = 4x output voltage!',
  },
  {
    id: 3,
    question: 'What is the primary function of the slip rings and carbon brushes in an AC generator?',
    options: [
      'To convert AC voltage into DC voltage',
      'To rotate the permanent magnets',
      'To transfer alternating current from the rotating coil to the stationary external circuit without twisting wires',
      'To increase the magnetic field strength',
    ],
    correctIndex: 2,
    explanation: 'Slip rings maintain continuous sliding electrical contact with stationary carbon brushes, allowing alternating current to flow to the external circuit without twisting or snapping the conductor leads.',
  },
  {
    id: 4,
    question: 'According to Fleming\'s Right-Hand Rule, what do the Thumb and Forefinger represent?',
    options: [
      'Thumb = Current, Forefinger = Motion',
      'Thumb = Motion of conductor, Forefinger = Magnetic Field (N to S)',
      'Thumb = Voltage, Forefinger = Resistance',
      'Thumb = Magnetic Field, Forefinger = Current',
    ],
    correctIndex: 1,
    explanation: 'In Fleming\'s Right-Hand Generator Rule: Thumb represents conductor Motion (v), Forefinger represents Magnetic Field (B, North to South), and Middle finger represents Induced Current (EMF).',
  },
];

export const QuizModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  if (!isOpen) return null;

  const q = QUIZ_QUESTIONS[currentIdx];

  const handleSelect = (idx: number) => {
    if (showExplanation) return;
    setSelectedOpt(idx);
    setShowExplanation(true);
    if (idx === q.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOpt(null);
      setShowExplanation(false);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setShowExplanation(false);
    setScore(0);
    setIsFinished(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="bg-surface-dark border border-border-dark rounded-2xl max-w-lg w-full p-6 text-xs text-slate-200 shadow-xl space-y-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border-dark pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-100">
              AC Generator Knowledge Check
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-200 font-mono text-base px-2 py-0.5 rounded hover:bg-zinc-800"
          >
            ✕
          </button>
        </div>

        {!isFinished ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[11px] text-zinc-400 font-mono">
              <span>Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}</span>
              <span>Score: {score}</span>
            </div>

            <div className="text-sm font-medium text-slate-100 leading-snug">
              {q.question}
            </div>

            <div className="space-y-2 pt-1">
              {q.options.map((opt, idx) => {
                let btnStyle = 'bg-canvas-dark border-border-dark text-zinc-300 hover:bg-zinc-800';
                if (showExplanation) {
                  if (idx === q.correctIndex) {
                    btnStyle = 'bg-emerald-950/70 border-emerald-500 text-emerald-200 font-semibold';
                  } else if (idx === selectedOpt) {
                    btnStyle = 'bg-rose-950/70 border-rose-500 text-rose-200';
                  } else {
                    btnStyle = 'opacity-40 border-transparent';
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleSelect(idx)}
                    disabled={showExplanation}
                    className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${btnStyle}`}
                  >
                    <span className="font-mono text-zinc-400 mr-2">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {showExplanation && (
              <div className="p-3 bg-canvas-dark rounded-lg border border-border-dark text-[11px] space-y-1">
                <span className="font-semibold text-amber-300 block">Explanation:</span>
                <p className="text-zinc-300 leading-relaxed">{q.explanation}</p>
              </div>
            )}

            {showExplanation && (
              <div className="flex justify-end pt-2">
                <button
                  onClick={handleNext}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-medium rounded-lg text-xs"
                >
                  {currentIdx + 1 < QUIZ_QUESTIONS.length ? 'Next Question →' : 'View Results'}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-6 text-center space-y-4">
            <div className="text-2xl font-bold text-amber-400">
              Quiz Completed!
            </div>
            <div className="text-base text-zinc-200">
              You scored <span className="font-bold text-amber-300">{score}</span> out of{' '}
              <span className="font-bold">{QUIZ_QUESTIONS.length}</span> (
              {Math.round((score / QUIZ_QUESTIONS.length) * 100)}%)
            </div>
            <p className="text-zinc-400 text-xs max-w-sm mx-auto">
              {score === QUIZ_QUESTIONS.length
                ? 'Outstanding! You have mastered the core electromagnetic principles of the AC generator.'
                : 'Good attempt! Try experimenting with the live simulator controls to explore the principles in detail.'}
            </p>
            <div className="flex justify-center gap-3 pt-3">
              <button
                onClick={handleRestart}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs"
              >
                Retake Quiz
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-medium"
              >
                Back to Simulator
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
