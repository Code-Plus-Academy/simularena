'use client';

import React, { useState } from 'react';
import { useSimulation } from '@/context/SimulationContext';
import { IconCheck, IconBookmark } from '@/components/icons/AppIcons';

interface StepByStepCalculationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StepByStepCalculationModal: React.FC<StepByStepCalculationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { engine, config } = useSimulation();
  const [activeStep, setActiveStep] = useState<number>(0);
  const [viewAll, setViewAll] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const state = engine.getState();
  const {
    rotorSpeedRPM,
    poleCount,
    coilTurns,
    magnetStrengthB,
    coilLength,
    coilWidth,
    loadResistance,
    wireGaugeMM,
    collectorType,
  } = config;

  const p = poleCount / 2;
  const omegaM = (2 * Math.PI * rotorSpeedRPM) / 60;
  const omegaE = p * omegaM;
  const freq = (poleCount * rotorSpeedRPM) / 120;
  const area = coilLength * coilWidth;
  const phiMax = magnetStrengthB * area;
  const phiInst = phiMax * Math.cos(state.electricalAngle);
  const emfMax = coilTurns * magnetStrengthB * area * omegaE;
  const emfInst = collectorType === 'splitRing' ? Math.abs(state.inducedEMF) : state.inducedEMF;
  const rInt = state.internalResistance;
  const rLoad = loadResistance;
  const iInst = state.current;
  const vtInst = state.terminalVoltage;
  const pElec = state.loadPower;
  const torque = state.counterTorque;

  const steps = [
    {
      num: 1,
      title: 'Mechanical Angular Velocity (ωm)',
      formula: 'ωm = (2π · n) / 60',
      substitution: `(2 · 3.14159 · ${rotorSpeedRPM} RPM) / 60`,
      result: `${omegaM.toFixed(3)} rad/s`,
      explanation: 'The physical angular speed of the rotor shaft driven by the external prime mover (e.g. turbine or engine).',
    },
    {
      num: 2,
      title: 'Pole Pairs & Electrical Angular Velocity (ωe)',
      formula: 'p = P / 2,   ωe = p · ωm',
      substitution: `p = ${poleCount} / 2 = ${p},   ωe = ${p} · ${omegaM.toFixed(2)} rad/s`,
      result: `${omegaE.toFixed(3)} rad/s`,
      explanation: 'Each revolution of the rotor spans p full electrical cycles across the multi-pole salient stator.',
    },
    {
      num: 3,
      title: 'Synchronous Output Frequency (f)',
      formula: 'f = (P · n) / 120',
      substitution: `(${poleCount} · ${rotorSpeedRPM} RPM) / 120`,
      result: `${freq.toFixed(2)} Hz`,
      explanation: 'The fundamental alternating electrical frequency. Standard grid frequencies are 50 Hz (e.g. 4-pole at 1500 RPM) or 60 Hz (e.g. 4-pole at 1800 RPM).',
    },
    {
      num: 4,
      title: 'Armature Coil Area (A)',
      formula: 'A = Length · Width',
      substitution: `${coilLength.toFixed(3)} m · ${coilWidth.toFixed(3)} m`,
      result: `${area.toFixed(4)} m²`,
      explanation: 'The total planar loop area bounded by the active axial conductor sides and end-turns.',
    },
    {
      num: 5,
      title: 'Peak Magnetic Flux Linkage (Φmax)',
      formula: 'Φmax = B · A',
      substitution: `${magnetStrengthB.toFixed(2)} T · ${area.toFixed(4)} m²`,
      result: `${(phiMax * 1000).toFixed(2)} mWb  (${phiMax.toExponential(3)} Wb)`,
      explanation: 'The maximum magnetic flux passing through the loop when its face is perpendicular to magnetic field lines.',
    },
    {
      num: 6,
      title: 'Instantaneous Magnetic Flux Linkage Φ(t)',
      formula: 'Φ(t) = Φmax · cos(θe)',
      substitution: `${(phiMax * 1000).toFixed(2)} mWb · cos(${state.electricalAngleDeg.toFixed(1)}°)`,
      result: `${(phiInst * 1000).toFixed(2)} mWb`,
      explanation: 'As the armature rotates, the projected normal area intercepts a sinusoidal portion of flux lines.',
    },
    {
      num: 7,
      title: 'Peak Induced Electromotive Force (ℰmax)',
      formula: 'ℰmax = N · B · A · ωe',
      substitution: `${coilTurns} · ${magnetStrengthB.toFixed(2)} T · ${area.toFixed(4)} m² · ${omegaE.toFixed(2)} rad/s`,
      result: `${emfMax.toFixed(2)} V`,
      explanation: 'Maximum voltage generated when conductor sides cut magnetic flux at pure right angles (θe = 90° or 270°).',
    },
    {
      num: 8,
      title: 'Instantaneous Induced EMF ℰ(t)',
      formula: collectorType === 'splitRing' ? 'ℰ(t) = |ℰmax · sin(θe)|' : 'ℰ(t) = ℰmax · sin(θe)',
      substitution: `${emfMax.toFixed(1)} V · sin(${state.electricalAngleDeg.toFixed(1)}°) ${collectorType === 'splitRing' ? '[Rectified by Commutator]' : ''}`,
      result: `${emfInst.toFixed(2)} V`,
      explanation: collectorType === 'splitRing'
        ? 'Split-ring commutator mechanically rectifies alternate half-cycles, producing unidirectional pulsating DC.'
        : 'Continuous slip rings transfer raw alternating sinusoidal voltage to the stationary circuit.',
    },
    {
      num: 9,
      title: 'Physical Armature Internal Resistance (rint)',
      formula: 'rint = ρ_Cu · (l_wire / A_wire)',
      substitution: `1.68×10⁻⁸ Ω·m · (${coilTurns} · perimeter) / (π · (${(wireGaugeMM / 2).toFixed(2)} mm)²)`,
      result: `${rInt.toFixed(3)} Ω`,
      explanation: 'Calculated internal copper resistance of the multi-turn windings. Introduces internal resistive voltage drop and heat losses.',
    },
    {
      num: 10,
      title: 'Instantaneous Output Load Current I(t)',
      formula: 'I(t) = (ℰ(t) - V_brush) / (R_load + rint)',
      substitution: `(${emfInst.toFixed(1)} V - 1.2V brush drop) / (${rLoad.toFixed(1)} Ω + ${rInt.toFixed(2)} Ω)`,
      result: `${iInst.toFixed(3)} A`,
      explanation: 'Current flowing through the entire closed electrical loop, governed by Ohm’s Law and brush interface voltage drop.',
    },
    {
      num: 11,
      title: 'Instantaneous Terminal Voltage (Vt)',
      formula: 'Vt(t) = I(t) · R_load = ℰ(t) - I(t) · rint - V_brush',
      substitution: `${iInst.toFixed(2)} A · ${rLoad.toFixed(1)} Ω`,
      result: `${vtInst.toFixed(2)} V`,
      explanation: 'The usable voltage measured directly across the external load terminals (e.g. bulb or grid bench).',
    },
    {
      num: 12,
      title: 'Instantaneous Electrical Power & Lenz Counter-Torque',
      formula: 'P = Vt · I,   τ_counter = P / ωm',
      substitution: `P = ${vtInst.toFixed(1)} V · ${iInst.toFixed(2)} A,   τ = ${pElec.toFixed(1)} W / ${Math.max(0.1, omegaM).toFixed(1)} rad/s`,
      result: `P = ${pElec.toFixed(1)} W,   τ_counter = ${torque.toFixed(3)} N·m`,
      explanation: 'Lenz’s law creates an electromagnetic counter-torque opposing rotor motion. Mechanical work done by the prime mover exactly matches electrical energy delivered plus thermal dissipation!',
    },
  ];

  const handleCopy = () => {
    const text = steps
      .map(
        (s) =>
          `### Step ${s.num}: ${s.title}\nFormula: ${s.formula}\nSubstitution: ${s.substitution}\nResult: ${s.result}\nNotes: ${s.explanation}\n`
      )
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="max-w-4xl w-full max-h-[90vh] bg-surface-dark border border-border-dark rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-canvas-dark border-b border-border-dark flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                12-Stage Mathematical Derivation Laboratory
              </h2>
              <p className="text-xs text-zinc-400">
                Authoritative physical parameters computed live from first electromagnetic principles
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-xs transition-colors flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <IconCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <IconBookmark className="w-3.5 h-3.5" />
                  <span>Copy Formulas</span>
                </>
              )}
            </button>
            <button
              onClick={() => setViewAll(!viewAll)}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-mono text-xs transition-colors"
            >
              {viewAll ? 'Focus Step Mode' : 'View All 12 Stages'}
            </button>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white text-lg font-mono px-2 py-1 rounded hover:bg-zinc-800"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {viewAll ? (
            /* All 12 Stages List */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {steps.map((s) => (
                <div
                  key={s.num}
                  className="p-4 bg-canvas-dark rounded-xl border border-border-dark space-y-2 hover:border-amber-500/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-amber-400">
                      STAGE {s.num < 10 ? `0${s.num}` : s.num}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                      Live
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-white">{s.title}</h4>

                  <div className="p-2 bg-surface-dark rounded border border-border-dark font-mono text-xs text-cyan-300">
                    {s.formula}
                  </div>

                  <div className="text-[11px] font-mono text-zinc-400">
                    <span className="text-zinc-500">Values: </span>
                    {s.substitution}
                  </div>

                  <div className="p-2 bg-amber-950/20 border border-amber-500/30 rounded text-amber-300 font-mono font-bold text-xs">
                    Result = {s.result}
                  </div>

                  <p className="text-[11px] text-zinc-400 leading-relaxed pt-1">
                    {s.explanation}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            /* Single Step Focus View */
            <div className="max-w-2xl mx-auto space-y-6 py-4">
              <div className="flex items-center justify-between">
                <button
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep(activeStep - 1)}
                  className="px-3 py-1.5 rounded bg-zinc-800 disabled:opacity-30 text-xs font-mono text-white"
                >
                  ← Previous Stage
                </button>
                <span className="text-sm font-mono text-amber-400 font-bold">
                  Stage {activeStep + 1} of {steps.length}
                </span>
                <button
                  disabled={activeStep === steps.length - 1}
                  onClick={() => setActiveStep(activeStep + 1)}
                  className="px-3 py-1.5 rounded bg-zinc-800 disabled:opacity-30 text-xs font-mono text-white"
                >
                  Next Stage →
                </button>
              </div>

              <div className="p-6 bg-canvas-dark rounded-2xl border border-amber-500/40 space-y-4 shadow-xl">
                <span className="text-xs font-mono text-amber-400 font-bold">
                  STAGE {steps[activeStep].num < 10 ? `0${steps[activeStep].num}` : steps[activeStep].num}
                </span>
                <h3 className="text-xl font-bold text-white">{steps[activeStep].title}</h3>

                <div className="p-4 bg-surface-dark rounded-xl border border-border-dark font-mono text-base text-cyan-300">
                  {steps[activeStep].formula}
                </div>

                <div className="p-3 bg-zinc-900 rounded-lg font-mono text-xs text-zinc-300">
                  <span className="text-zinc-500 block mb-1">Live Parameter Substitution:</span>
                  {steps[activeStep].substitution}
                </div>

                <div className="p-4 bg-amber-950/30 border border-amber-500/50 rounded-xl text-amber-300 font-mono font-bold text-base">
                  Calculated Result = {steps[activeStep].result}
                </div>

                <div className="p-4 bg-zinc-900/60 rounded-xl border border-zinc-800 text-xs text-zinc-300 leading-relaxed">
                  <span className="font-semibold text-zinc-400 block mb-1 uppercase font-mono text-[10px]">
                    Physical Mechanism:
                  </span>
                  {steps[activeStep].explanation}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-canvas-dark border-t border-border-dark flex items-center justify-between text-xs text-zinc-400">
          <span>Simulation Engine Status: Synchronized with 60 FPS Core</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-colors"
          >
            Close Calculator
          </button>
        </div>
      </div>
    </div>
  );
};
