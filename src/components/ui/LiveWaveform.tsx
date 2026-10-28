'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useSimulation } from '@/context/SimulationContext';

interface PhaseExplanation {
  angle: number;
  title: string;
  coilPosition: string;
  fluxState: string;
  rateOfChange: string;
  emfState: string;
  currentDirection: string;
  ruleApplication: string;
}

const PHASE_EXPLANATIONS: Record<number, PhaseExplanation> = {
  0: {
    angle: 0,
    title: '0° — Magnetic Neutral Plane (Zero Generation)',
    coilPosition: 'Plane of coil is perpendicular to magnetic field lines (armature horizontal).',
    fluxState: 'Maximum magnetic flux links the coil (Φ = B · A · cos(0°) = BA).',
    rateOfChange: 'Rate of change of magnetic flux is zero (dΦ/dt = 0).',
    emfState: 'Induced EMF is ZERO (ℰ = 0 V). Bulb is unlit.',
    currentDirection: 'No current flows through external load or coil conductors.',
    ruleApplication: 'Conductors are moving parallel to field lines; no lines of force are cut.',
  },
  90: {
    angle: 90,
    title: '90° — Positive Peak Generation (+ℰmax)',
    coilPosition: 'Plane of coil is parallel to magnetic field lines (armature vertical).',
    fluxState: 'Zero magnetic flux links the coil plane (Φ = B · A · cos(90°) = 0).',
    rateOfChange: 'Rate of change of magnetic flux is at maximum (dΦ/dt = max).',
    emfState: 'Induced EMF is at POSITIVE PEAK (+ℰmax = N·B·A·ω). Maximum bulb brightness.',
    currentDirection: 'Current flows along side AB upwards, CD downwards (A to B to C to D).',
    ruleApplication: 'Fleming’s Right-Hand Rule: Thumb (motion UP), Forefinger (Field N->S), Middle finger points towards viewer.',
  },
  180: {
    angle: 180,
    title: '180° — Reversed Magnetic Neutral Plane (Zero Generation)',
    coilPosition: 'Coil inverted; plane perpendicular to field lines again.',
    fluxState: 'Maximum negative magnetic flux links the coil (Φ = -BA).',
    rateOfChange: 'Rate of change of flux passes through zero (dΦ/dt = 0).',
    emfState: 'Induced EMF is ZERO (ℰ = 0 V). Current drops to zero.',
    currentDirection: 'Momentary standstill of charge carriers in both armature and load.',
    ruleApplication: 'Conductors again travel parallel to flux lines without cutting them.',
  },
  270: {
    angle: 270,
    title: '270° — Negative Peak (AC) / Second Positive Peak (DC Dynamo)',
    coilPosition: 'Coil parallel to field lines with reversed conductor positions.',
    fluxState: 'Zero magnetic flux links the coil plane (Φ = 0).',
    rateOfChange: 'Rate of change of flux is at negative maximum magnitude.',
    emfState: 'AC: Induced EMF is at NEGATIVE PEAK (-ℰmax). DC Dynamo: Commutator flips brushes, producing +ℰmax!',
    currentDirection: 'AC: Reversed external flow (D to C to B to A). DC: Split ring maintains unidirectional output!',
    ruleApplication: 'Conductor CD now moves UP while AB moves DOWN, cutting flux in reverse sense.',
  },
  360: {
    angle: 360,
    title: '360° — 1 Complete Electrical Cycle',
    coilPosition: 'Armature coil returns to initial 0° starting position.',
    fluxState: 'Flux returns to initial positive maximum (+BA).',
    rateOfChange: 'Rate of change is zero (dΦ/dt = 0).',
    emfState: 'Induced EMF completes 1 full sinusoid (AC) or 2 rectified pulses (DC).',
    currentDirection: 'Ready to enter next electrical cycle.',
    ruleApplication: 'For P-pole machine, this represents P/2 electrical cycles per mechanical revolution.',
  },
};

export const LiveWaveform: React.FC = () => {
  const {
    engine,
    config,
    setManualAngle,
    stepManualAngle,
    togglePause,
    isOscilloscopeExpanded,
    setIsOscilloscopeExpanded,
  } = useSimulation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Trace toggles
  const [showEMF, setShowEMF] = useState<boolean>(true);
  const [showTerminalV, setShowTerminalV] = useState<boolean>(false);
  const [showCurrent, setShowCurrent] = useState<boolean>(false);
  const [showFlux, setShowFlux] = useState<boolean>(true);
  const [showPower, setShowPower] = useState<boolean>(false);

  const [displayMode, setDisplayMode] = useState<'cycle' | 'rolling'>('cycle');
  const [selectedPhase, setSelectedPhase] = useState<PhaseExplanation | null>(null);

  const { collectorType, poleCount, isPaused } = config;
  const isDC = collectorType === 'splitRing';

  useEffect(() => {
    let animId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(render);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animId = requestAnimationFrame(render);
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep dark oscilloscope background
      ctx.fillStyle = '#080b11';
      ctx.fillRect(0, 0, width, height);

      const isCompact = height < 100;

      // Oscilloscope Graticule Grid
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#151d2d';
      const numGridX = isCompact ? 8 : 12;
      const numGridY = isCompact ? 4 : 8;
      for (let i = 1; i < numGridX; i++) {
        const x = (width * i) / numGridX;
        ctx.beginPath();
        ctx.setLineDash([2, 4]);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let j = 1; j < numGridY; j++) {
        const y = (height * j) / numGridY;
        ctx.beginPath();
        ctx.setLineDash([2, 4]);
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Center reference zero line
      const centerY = isDC ? height * 0.78 : height / 2;
      ctx.setLineDash([]);
      ctx.strokeStyle = '#2d3b55';
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
      ctx.stroke();

      const state = engine.getState();
      const peakEMF = Math.max(0.1, state.peakEMF);
      const peakFlux = Math.max(1e-5, state.peakFlux);
      const peakCurrent = Math.max(0.01, state.peakCurrent);
      const peakPower = Math.max(0.01, state.terminalVoltagePeak * state.peakCurrent);

      const vScale = ((isDC ? height * 0.65 : height * 0.42) / peakEMF);
      const fluxScale = ((isDC ? height * 0.35 : height * 0.38) / peakFlux);
      const iScale = ((isDC ? height * 0.65 : height * 0.42) / peakCurrent);
      const pScale = ((isDC ? height * 0.65 : height * 0.38) / peakPower);

      if (displayMode === 'cycle') {
        // ================= CYCLE PHASE MODE (0° to 720° - 2 Electrical Cycles) =================
        const totalDeg = 720;
        const currentPhaseDeg = ((state.electricalAngleDeg % 360) + 360) % 360;

        // Angle Division Lines (only in expanded mode)
        if (!isCompact) {
          const keyAngles = [0, 90, 180, 270, 360, 450, 540, 630, 720];
          ctx.font = '10px ui-monospace, SFMono-Regular, monospace';
          ctx.fillStyle = '#64748b';
          ctx.textAlign = 'center';

          keyAngles.forEach((deg) => {
            const x = (deg / totalDeg) * width;
            ctx.strokeStyle = deg % 360 === 0 ? '#334155' : '#1e293b';
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
            ctx.fillText(`${deg}°`, x, height - 6);
          });
        }

        // 1. Magnetic Flux Trace: Phi(theta) = B * A * cos(theta_e) (Lavender #c084fc)
        if (showFlux) {
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = '#c084fc';
          ctx.beginPath();
          for (let px = 0; px <= width; px += 2) {
            const deg = (px / width) * totalDeg;
            const rad = (deg * Math.PI) / 180;
            const fluxVal = peakFlux * Math.cos(rad);
            const y = centerY - fluxVal * fluxScale;
            if (px === 0) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();
        }

        // 2. Instantaneous Electrical Power Trace (Rose #fb7185)
        if (showPower) {
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = '#fb7185';
          ctx.beginPath();
          for (let px = 0; px <= width; px += 2) {
            const deg = (px / width) * totalDeg;
            const rad = (deg * Math.PI) / 180;
            const sinVal = Math.sin(rad);
            const pVal = peakPower * sinVal * sinVal;
            const y = centerY - pVal * pScale;
            if (px === 0) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();
        }

        // 3. Terminal Voltage Trace: Vt (Cyan #38bdf8)
        if (showTerminalV) {
          ctx.lineWidth = 2.0;
          ctx.strokeStyle = '#38bdf8';
          ctx.beginPath();
          for (let px = 0; px <= width; px += 2) {
            const deg = (px / width) * totalDeg;
            const rad = (deg * Math.PI) / 180;
            let rawV = state.terminalVoltagePeak * Math.sin(rad);
            if (isDC) rawV = Math.abs(rawV);
            const y = centerY - rawV * vScale;
            if (px === 0) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();
        }

        // 4. Load Current Trace: I(t) (Emerald #34d399)
        if (showCurrent) {
          ctx.lineWidth = 2.0;
          ctx.strokeStyle = '#34d399';
          ctx.beginPath();
          for (let px = 0; px <= width; px += 2) {
            const deg = (px / width) * totalDeg;
            const rad = (deg * Math.PI) / 180;
            let rawI = peakCurrent * Math.sin(rad);
            if (isDC) rawI = Math.abs(rawI);
            const y = centerY - rawI * iScale;
            if (px === 0) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();
        }

        // 5. Induced EMF Trace: EMF(theta) (Bright Amber/Gold #fbbf24)
        if (showEMF) {
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = '#f59e0b';
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          for (let px = 0; px <= width; px += 2) {
            const deg = (px / width) * totalDeg;
            const rad = (deg * Math.PI) / 180;
            let rawEMF = peakEMF * Math.sin(rad);
            if (isDC) rawEMF = Math.abs(rawEMF);
            const y = centerY - rawEMF * vScale;
            if (px === 0) ctx.moveTo(px, y);
            else ctx.lineTo(px, y);
          }
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // 6. Current Synchronized Rotor Position Marker Dot
        const markerX = (currentPhaseDeg / totalDeg) * width;
        let activeEMF = state.inducedEMF;
        if (isDC) activeEMF = Math.abs(activeEMF);
        const markerY = centerY - activeEMF * vScale;
        const markerX2 = ((currentPhaseDeg + 360) / totalDeg) * width;

        [markerX, markerX2].forEach((mx) => {
          // Vertical guide line
          ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(mx, 0);
          ctx.lineTo(mx, height);
          ctx.stroke();
          ctx.setLineDash([]);

          // Outer glowing pulse ring
          ctx.fillStyle = 'rgba(245, 158, 11, 0.3)';
          ctx.beginPath();
          ctx.arc(mx, markerY, 11, 0, Math.PI * 2);
          ctx.fill();

          // Center solid marker
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(mx, markerY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // Floating dynamic readout tag above marker (expanded mode only)
        if (!isCompact) {
          const tagX = Math.max(68, Math.min(width - 68, markerX));
          const tagY = markerY < 42 ? markerY + 34 : markerY - 24;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(tagX - 58, tagY - 14, 116, 24, 5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 11px ui-monospace, SFMono-Regular, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`θe: ${currentPhaseDeg.toFixed(0)}° | ${activeEMF.toFixed(1)}V`, tagX, tagY + 3);
        }

      } else {
        // ================= ROLLING BUFFER MODE =================
        const history = engine.getWaveformHistory();
        if (history.length > 1) {
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 6;
          ctx.beginPath();

          for (let i = 0; i < history.length; i++) {
            const sample = history[i];
            const x = (i / (history.length - 1)) * width;
            let val = sample.inducedEMF;
            if (isDC) val = Math.abs(val);
            const y = centerY - val * vScale;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [engine, displayMode, showEMF, showTerminalV, showCurrent, showFlux, showPower, isDC]);

  const state = engine.getState();

  const handleSelectPhase = useCallback(
    (deg: number) => {
      setManualAngle(deg);
      setSelectedPhase(PHASE_EXPLANATIONS[deg] || null);
    },
    [setManualAngle]
  );

  // ================= RENDER COMPACT MINI-SCOPE WHEN COLLAPSED =================
  if (!isOscilloscopeExpanded) {
    return (
      <div className="w-full flex flex-col bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark rounded-xl overflow-hidden shadow-sm transition-colors">
        {/* Compact Mini Scope Header */}
        <div className="px-3 py-1.5 bg-slate-50 dark:bg-canvas-dark border-b border-slate-200 dark:border-border-dark flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span className="font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200 text-[11px]">
              Mini-Scope
            </span>
            <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono text-[10px]">
              {isDC ? 'DC Rectified' : 'AC Sinusoid'}
            </span>
            <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] ml-2">
              <span className="text-slate-400 dark:text-zinc-500">ℰ: <strong className="text-amber-600 dark:text-amber-400">{state.inducedEMF.toFixed(1)}V</strong></span>
              <span className="text-slate-400 dark:text-zinc-500">θe: <strong className="text-slate-700 dark:text-zinc-300">{state.electricalAngleDeg.toFixed(0)}°</strong></span>
              <span className="text-slate-400 dark:text-zinc-500">f: <strong className="text-cyan-600 dark:text-cyan-400">{state.electricalFrequency.toFixed(1)}Hz</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => stepManualAngle(-15)}
              className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 rounded font-mono text-[10px] transition-colors"
              title="Step back 15°"
            >
              -15°
            </button>
            <button
              onClick={togglePause}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                isPaused ? 'bg-amber-600 text-white' : 'bg-slate-200 dark:bg-zinc-800 text-slate-800 dark:text-zinc-300'
              }`}
            >
              {isPaused ? '▶' : '⏸'}
            </button>
            <button
              onClick={() => stepManualAngle(15)}
              className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 rounded font-mono text-[10px] transition-colors"
              title="Step forward 15°"
            >
              +15°
            </button>
            <button
              onClick={() => setIsOscilloscopeExpanded(true)}
              className="px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/40 text-[11px] font-medium transition-colors flex items-center gap-1 ml-1"
              title="Expand full multi-trace oscilloscope"
            >
              <span>Expand Scope</span>
              <span>↗</span>
            </button>
          </div>
        </div>

        {/* Compact Waveform Canvas */}
        <div className="w-full h-16 relative bg-[#080b11]">
          <canvas ref={canvasRef} className="w-full h-full block" />
          <div className="absolute top-1 left-2 flex items-center gap-2 text-[9px] font-mono pointer-events-none bg-black/75 px-1.5 py-0.5 rounded text-amber-300 border border-zinc-700/60">
            <span>● ℰ(θ) Induced EMF</span>
          </div>
        </div>
      </div>
    );
  }

  // ================= RENDER EXPANDED MULTI-TRACE OSCILLOSCOPE =================
  return (
    <div className="w-full flex flex-col bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark rounded-xl overflow-hidden shadow-md transition-colors">
      {/* Oscilloscope Header & Real-time Metrics HUD */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-canvas-dark border-b border-slate-200 dark:border-border-dark flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
          <span className="font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            Real-Time Oscilloscope
          </span>
          <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono text-[10px]">
            {isDC ? 'DC Dynamo (Rectified)' : 'AC Alternator (Sinusoidal)'}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 font-mono text-[10px]">
            {displayMode === 'cycle' ? 'Electrical Phase Synchronized' : 'Rolling History'}
          </span>
        </div>

        {/* Live Metrics Grid */}
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
          <div className="bg-slate-100 dark:bg-surface-dark px-2 py-0.5 rounded border border-slate-200 dark:border-border-dark">
            <span className="text-slate-400 dark:text-zinc-500">ℰ(inst): </span>
            <span className="text-amber-600 dark:text-amber-400 font-semibold">{state.inducedEMF.toFixed(1)} V</span>
          </div>
          <div className="bg-slate-100 dark:bg-surface-dark px-2 py-0.5 rounded border border-slate-200 dark:border-border-dark">
            <span className="text-slate-400 dark:text-zinc-500">Vt: </span>
            <span className="text-cyan-600 dark:text-cyan-400 font-semibold">{state.terminalVoltage.toFixed(1)} V</span>
          </div>
          <div className="bg-slate-100 dark:bg-surface-dark px-2 py-0.5 rounded border border-slate-200 dark:border-border-dark">
            <span className="text-slate-400 dark:text-zinc-500">V(RMS): </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{state.rmsVoltage.toFixed(1)} V</span>
          </div>
          <div className="bg-slate-100 dark:bg-surface-dark px-2 py-0.5 rounded border border-slate-200 dark:border-border-dark">
            <span className="text-slate-400 dark:text-zinc-500">Freq: </span>
            <span className="text-sky-600 dark:text-sky-300 font-semibold">{state.electricalFrequency.toFixed(1)} Hz</span>
          </div>
          <div className="bg-slate-100 dark:bg-surface-dark px-2 py-0.5 rounded border border-slate-200 dark:border-border-dark">
            <span className="text-slate-400 dark:text-zinc-500">I(RMS): </span>
            <span className="text-emerald-600 dark:text-emerald-300">{state.rmsCurrent.toFixed(2)} A</span>
          </div>
          <div className="bg-slate-100 dark:bg-surface-dark px-2 py-0.5 rounded border border-slate-200 dark:border-border-dark">
            <span className="text-slate-400 dark:text-zinc-500">P(avg): </span>
            <span className="text-purple-600 dark:text-purple-300">{state.averageLoadPower.toFixed(1)} W</span>
          </div>
        </div>

        {/* Oscilloscope View & Timebase Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDisplayMode(displayMode === 'cycle' ? 'rolling' : 'cycle')}
            className="px-2.5 py-1 rounded bg-slate-200 hover:bg-slate-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-[11px] font-medium transition-colors"
          >
            {displayMode === 'cycle' ? 'Timebase Mode' : 'Phase Mode'}
          </button>
          <button
            onClick={() => setIsOscilloscopeExpanded(false)}
            className="px-2.5 py-1 rounded bg-slate-200 hover:bg-slate-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-amber-600 dark:text-amber-400 border border-amber-500/40 text-[11px] font-medium transition-colors flex items-center gap-1"
            title="Collapse to compact oscilloscope"
          >
            <span>Collapse</span>
            <span>↙</span>
          </button>
        </div>
      </div>

      {/* Interactive Trace Toggle Bar */}
      <div className="px-4 py-1.5 bg-slate-100/90 dark:bg-canvas-dark/90 border-b border-slate-200 dark:border-border-dark/60 flex flex-wrap items-center justify-between gap-2 text-[11px] transition-colors">
        <div className="flex items-center gap-2">
          <span className="text-slate-500 dark:text-zinc-400 font-mono text-[10px] uppercase">Traces:</span>
          <button
            onClick={() => setShowEMF(!showEMF)}
            className={`px-2 py-0.5 rounded transition-all font-mono ${
              showEMF
                ? 'bg-amber-500/20 border border-amber-500/70 text-amber-700 dark:text-amber-300'
                : 'bg-slate-200 dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-zinc-300'
            }`}
          >
            ● ℰ (EMF)
          </button>
          <button
            onClick={() => setShowTerminalV(!showTerminalV)}
            className={`px-2 py-0.5 rounded transition-all font-mono ${
              showTerminalV
                ? 'bg-cyan-500/20 border border-cyan-500/70 text-cyan-700 dark:text-cyan-300'
                : 'bg-slate-200 dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-zinc-300'
            }`}
          >
            ● Vt (Load)
          </button>
          <button
            onClick={() => setShowCurrent(!showCurrent)}
            className={`px-2 py-0.5 rounded transition-all font-mono ${
              showCurrent
                ? 'bg-emerald-500/20 border border-emerald-500/70 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200 dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-zinc-300'
            }`}
          >
            ● I (Current)
          </button>
          <button
            onClick={() => setShowFlux(!showFlux)}
            className={`px-2 py-0.5 rounded transition-all font-mono ${
              showFlux
                ? 'bg-purple-500/20 border border-purple-500/70 text-purple-700 dark:text-purple-300'
                : 'bg-slate-200 dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-zinc-300'
            }`}
          >
            ● Φ (Flux)
          </button>
          <button
            onClick={() => setShowPower(!showPower)}
            className={`px-2 py-0.5 rounded transition-all font-mono ${
              showPower
                ? 'bg-rose-500/20 border border-rose-500/70 text-rose-700 dark:text-rose-300'
                : 'bg-slate-200 dark:bg-zinc-900 border border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-500 hover:text-slate-900 dark:hover:text-zinc-300'
            }`}
          >
            ● P (Power)
          </button>
        </div>

        {/* Step Jog Controls Directly on Scope */}
        <div className="flex items-center gap-1 font-mono">
          <span className="text-zinc-500 text-[10px] mr-1">Jog:</span>
          <button
            onClick={() => stepManualAngle(-15)}
            className="px-1.5 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[10px]"
            title="Step back 15°"
          >
            -15°
          </button>
          <button
            onClick={() => stepManualAngle(-1)}
            className="px-1.5 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[10px]"
            title="Step back 1°"
          >
            -1°
          </button>
          <button
            onClick={togglePause}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
              isPaused ? 'bg-amber-600 text-white' : 'bg-zinc-800 text-zinc-200'
            }`}
          >
            {isPaused ? '▶ Run' : '⏸ Pause'}
          </button>
          <button
            onClick={() => stepManualAngle(1)}
            className="px-1.5 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[10px]"
            title="Step forward 1°"
          >
            +1°
          </button>
          <button
            onClick={() => stepManualAngle(15)}
            className="px-1.5 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[10px]"
            title="Step forward 15°"
          >
            +15°
          </button>
          <button
            onClick={() => setManualAngle(null)}
            className="px-2 py-0.5 bg-zinc-800 hover:bg-zinc-700 text-amber-400 rounded text-[10px] ml-1"
            title="Resume continuous rotation"
          >
            Continuous
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="w-full h-44 relative bg-canvas-dark">
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Legend Overlay */}
        <div className="absolute top-2 left-3 flex items-center gap-3 text-[10px] font-mono pointer-events-none bg-canvas-dark/85 px-2.5 py-1 rounded-md border border-border-dark/60 backdrop-blur-sm">
          {showEMF && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 rounded bg-amber-400" />
              <span className="text-amber-300">ℰ(θ) EMF</span>
            </div>
          )}
          {showTerminalV && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 rounded bg-cyan-400" />
              <span className="text-cyan-300">Vt(θ)</span>
            </div>
          )}
          {showCurrent && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 rounded bg-emerald-400" />
              <span className="text-emerald-300">I(θ)</span>
            </div>
          )}
          {showFlux && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 rounded bg-purple-400" />
              <span className="text-purple-300">Φ(θ)</span>
            </div>
          )}
          {showPower && (
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 rounded bg-rose-400" />
              <span className="text-rose-300">P(θ)</span>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Phase Jump Markers Toolbar */}
      <div className="px-4 py-2 bg-canvas-dark border-t border-border-dark flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-400 font-mono text-[10px] uppercase mr-1">Phase Jumps:</span>
          {[0, 90, 180, 270, 360].map((deg) => (
            <button
              key={deg}
              onClick={() => handleSelectPhase(deg)}
              className={`px-2.5 py-1 rounded font-mono text-[11px] transition-all ${
                selectedPhase?.angle === deg
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60'
              }`}
            >
              {deg}°
            </button>
          ))}
        </div>

        {selectedPhase && (
          <button
            onClick={() => setSelectedPhase(null)}
            className="text-[10px] font-mono text-zinc-400 hover:text-zinc-200 underline"
          >
            Dismiss Callout
          </button>
        )}
      </div>

      {/* Live Phase Educational Explanation Drawer */}
      {selectedPhase && (
        <div className="px-4 py-3 bg-amber-950/20 border-t border-amber-500/40 text-xs animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center justify-between mb-1.5">
            <h4 className="font-semibold text-amber-300 text-sm font-sans flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              {selectedPhase.title}
            </h4>
            <span className="font-mono text-[10px] bg-amber-950/80 border border-amber-600/40 px-2 py-0.5 rounded text-amber-200">
              Electrical Angle θe = {selectedPhase.angle}°
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-zinc-300 text-[11px]">
            <div className="bg-canvas-dark/60 p-2 rounded border border-border-dark">
              <span className="text-zinc-400 font-semibold block">Coil Geometry:</span>
              <p className="mt-0.5">{selectedPhase.coilPosition}</p>
            </div>
            <div className="bg-canvas-dark/60 p-2 rounded border border-border-dark">
              <span className="text-purple-300 font-semibold block">Magnetic Flux linkage:</span>
              <p className="mt-0.5">{selectedPhase.fluxState}</p>
            </div>
            <div className="bg-canvas-dark/60 p-2 rounded border border-border-dark">
              <span className="text-amber-300 font-semibold block">Rate of Change (dΦ/dt) &amp; EMF:</span>
              <p className="mt-0.5">{selectedPhase.rateOfChange} &bull; {selectedPhase.emfState}</p>
            </div>
            <div className="bg-canvas-dark/60 p-2 rounded border border-border-dark">
              <span className="text-cyan-300 font-semibold block">Rule &amp; Current Flow:</span>
              <p className="mt-0.5">{selectedPhase.currentDirection}</p>
              <p className="mt-1 text-[10px] text-zinc-400 italic">{selectedPhase.ruleApplication}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
