'use client';

import React, { useState } from 'react';
import { useSimulation } from '@/context/SimulationContext';
import { GeneratorConfig } from '@/simulation/types';
import { IconBolt } from '@/components/icons/AppIcons';

interface WhatIfExperimentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Experiment {
  id: string;
  title: string;
  category: string;
  hypothesis: string;
  setupDescription: string;
  configPatch: Partial<GeneratorConfig>;
  expectedOutcome: string;
  physicalInsight: string;
}

const EXPERIMENTS: Experiment[] = [
  {
    id: 'double-speed',
    title: 'Doubling Rotor Speed (RPM)',
    category: 'Kinematics & Induction',
    hypothesis: 'If rotor speed is doubled from 600 RPM to 1200 RPM, what happens to induced EMF and frequency?',
    setupDescription: 'Sets rotor speed to 1200 RPM while keeping magnetic field and coil turns constant.',
    configPatch: { rotorSpeedRPM: 1200 },
    expectedOutcome: 'Both induced EMF (ℰ = N·B·A·ω) and frequency (f = P·n/120) double proportionally. Output power increases 4-fold into a resistive load (P = V²/R)!',
    physicalInsight: 'Conductors cut magnetic flux lines at twice the tangential velocity, doubling the rate of change dΦ/dt.',
  },
  {
    id: 'split-ring-dc',
    title: 'Transforming AC Alternator to DC Dynamo',
    category: 'Commutation',
    hypothesis: 'What occurs when continuous slip rings are replaced with a split-ring commutator?',
    setupDescription: 'Swaps the collector type to split-ring commutator while keeping other parameters intact.',
    configPatch: { collectorType: 'splitRing' },
    expectedOutcome: 'Negative half-cycles are inverted! The output waveform changes from a smooth sinusoidal AC wave to a pulsating unidirectional DC wave.',
    physicalInsight: 'As the coil rotates through the neutral plane (0° and 180°), each commutator half-cylinder slides under the opposite carbon brush, mechanically rectifying the external polarity.',
  },
  {
    id: 'heavy-electrical-load',
    title: 'Applying Heavy Electrical Load (Near Short-Circuit)',
    category: 'Lenz’s Law & Counter-Torque',
    hypothesis: 'What happens to mechanical prime-mover counter-torque when load resistance is dropped to 2 Ω?',
    setupDescription: 'Drops load resistance from standard 50 Ω down to 2 Ω.',
    configPatch: { loadResistance: 2.0 },
    expectedOutcome: 'Massive surge in load current. In accordance with Lenz’s Law, the induced counter-torque surges violently, demanding huge mechanical power from the prime mover to maintain speed!',
    physicalInsight: 'Energy is strictly conserved: high electrical power delivery (or copper heat loss) requires an equal input of mechanical work: τ_counter = P_elec / ω_m.',
  },
  {
    id: 'open-circuit',
    title: 'Open-Circuit Operation (Infinite Load)',
    category: 'No-Load Conditions',
    hypothesis: 'If the load resistance is set very high (500 Ω) or circuit is opened, does induced EMF still exist?',
    setupDescription: 'Increases load resistance to 500 Ω.',
    configPatch: { loadResistance: 500 },
    expectedOutcome: 'Induced EMF remains at full magnitude! Current drops almost to zero, terminal voltage equals open-circuit EMF (Vt ≈ ℰ), and counter-torque vanishes.',
    physicalInsight: 'EMF depends solely on rate of flux cutting (dΦ/dt), NOT on whether current is allowed to flow. Current only flows if an external closed path exists.',
  },
  {
    id: 'grid-synchronous-50hz',
    title: '4-Pole Grid Synchronous 50 Hz Operation',
    category: 'Multi-Pole Generation',
    hypothesis: 'Why do hydro/steam power plants use 4 or more poles instead of spinning faster?',
    setupDescription: 'Configures machine with 4 poles at 1500 RPM.',
    configPatch: { poleCount: 4, rotorSpeedRPM: 1500 },
    expectedOutcome: 'Output electrical frequency reaches exact grid standard 50.0 Hz at a mechanically manageable 1500 RPM!',
    physicalInsight: 'By using P = 4 poles, each mechanical revolution traverses 2 electrical cycles (f = 4 · 1500 / 120 = 50 Hz). This reduces mechanical centrifugal stress and bearing wear.',
  },
  {
    id: 'reverse-rotation',
    title: 'Reversing Rotation Direction',
    category: 'Fleming’s Right-Hand Rule',
    hypothesis: 'If the prime mover rotates counter-clockwise instead of clockwise, how does the current vector respond?',
    setupDescription: 'Reverses rotation direction to counter-clockwise (-1).',
    configPatch: { rotationDirection: -1 },
    expectedOutcome: 'The phase sequence reverses. Conductor motion flips 180°, so the induced EMF and current flow reverse relative to rotor position.',
    physicalInsight: 'Fleming’s Right-Hand Rule: If the thumb (motion) points down instead of up, the middle finger (induced current) reverses 180° along the conductor.',
  },
];

export const WhatIfExperimentModal: React.FC<WhatIfExperimentModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { setConfig } = useSimulation();
  const [activeExperimentId, setActiveExperimentId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApply = (exp: Experiment) => {
    setConfig(exp.configPatch);
    setActiveExperimentId(exp.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="max-w-4xl w-full max-h-[90vh] bg-surface-dark border border-border-dark rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-canvas-dark border-b border-border-dark flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-cyan-400" />
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                &ldquo;What-If&rdquo; Guided Inquiry Laboratory
              </h2>
              <p className="text-xs text-zinc-400">
                Test physical hypotheses, observe real-time electromagnetic responses, and verify fundamental principles
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-lg font-mono px-2 py-1 rounded hover:bg-zinc-800"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXPERIMENTS.map((exp) => {
              const isActive = activeExperimentId === exp.id;
              return (
                <div
                  key={exp.id}
                  className={`p-5 rounded-xl border transition-all duration-200 flex flex-col justify-between space-y-3 ${
                    isActive
                      ? 'bg-cyan-950/20 border-cyan-500/60 shadow-lg'
                      : 'bg-canvas-dark border-border-dark hover:border-zinc-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                        {exp.category}
                      </span>
                      {isActive && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/50 text-cyan-300 font-semibold">
                          Active in Simulation
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-white">{exp.title}</h3>

                    <div className="p-2.5 bg-surface-dark rounded-lg border border-border-dark text-xs text-amber-200">
                      <span className="font-semibold block text-[10px] text-zinc-400 uppercase font-mono mb-0.5">
                        Scientific Hypothesis:
                      </span>
                      {exp.hypothesis}
                    </div>

                    <div className="text-[11px] text-zinc-300 leading-relaxed">
                      <span className="font-semibold text-zinc-400 block text-[10px] uppercase font-mono mb-0.5">
                        Expected Electromagnetic Response:
                      </span>
                      {exp.expectedOutcome}
                    </div>

                    <div className="text-[10px] text-zinc-400 italic bg-zinc-900/60 p-2 rounded border border-zinc-800 flex items-start gap-1.5">
                      <IconBolt className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>{exp.physicalInsight}</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => handleApply(exp)}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold font-mono transition-colors flex items-center justify-center gap-1.5 shadow-sm ${
                        isActive
                          ? 'bg-cyan-500 text-black hover:bg-cyan-400'
                          : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                      }`}
                    >
                      {isActive ? '✓ Applied (Simulating)' : '⚡ Apply Setup to Generator'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-canvas-dark border-t border-border-dark flex items-center justify-between text-xs text-zinc-400">
          <span>Click any card to immediately configure the 3D model and observe the response live.</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs transition-colors"
          >
            Close Lab
          </button>
        </div>
      </div>
    </div>
  );
};
