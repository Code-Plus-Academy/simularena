'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { SimulationProvider, useSimulation } from '@/context/SimulationContext';
import { NavBar } from '@/components/ui/NavBar';
import { ControlPanel } from '@/components/ui/ControlPanel';
import { LiveWaveform } from '@/components/ui/LiveWaveform';
import { FormulaInspector } from '@/components/ui/FormulaInspector';
import { CinematicOverlay } from '@/components/ui/CinematicOverlay';
import { QuizModal } from '@/components/ui/QuizModal';
import { ComponentInspectionCard } from '@/components/ui/ComponentInspectionCard';
import { StepByStepCalculationModal } from '@/components/ui/StepByStepCalculationModal';
import { WhatIfExperimentModal } from '@/components/ui/WhatIfExperimentModal';
import { CompactMetricsBar } from '@/components/ui/CompactMetricsBar';
import { ContextualHint } from '@/components/ui/ContextualHint';
import { FloatingToolbar } from '@/components/ui/FloatingToolbar';
import { SectionNavigator } from '@/components/ui/SectionNavigator';
import { IconSearch, IconPlay, IconCompass, IconSun, IconMoon, IconSettings, IconMaximize } from '@/components/icons/AppIcons';

// Dynamically import Three.js scene with SSR disabled for WebGL support
const GeneratorScene = dynamic(
  () => import('@/components/3d/GeneratorScene').then((mod) => mod.GeneratorScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-canvas-dark text-zinc-400 gap-3">
        <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <span className="font-mono text-xs text-amber-300">Initializing 3D Electromagnetic Scene...</span>
      </div>
    ),
  }
);

function SimulatorApp() {
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isCalcModalOpen, setIsCalcModalOpen] = useState(false);
  const [isWhatIfModalOpen, setIsWhatIfModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isControlsDrawerOpen, setIsControlsDrawerOpen] = useState(false);
  const [isFocusScopeVisible, setIsFocusScopeVisible] = useState(true);
  const [scopePosition, setScopePosition] = useState<{ x: number; y: number } | null>(null);
  const scopePanelRef = useRef<HTMLDivElement | null>(null);
  const scopeDragRef = useRef<{ isDragging: boolean; startX: number; startY: number; posX: number; posY: number }>({
    isDragging: false,
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
  });

  const handleScopeDragStart = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const panel = scopePanelRef.current;
    const currentLeft = panel ? panel.getBoundingClientRect().left : 0;
    const currentTop = panel ? panel.getBoundingClientRect().top : 0;

    scopeDragRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      posX: scopePosition ? scopePosition.x : currentLeft,
      posY: scopePosition ? scopePosition.y : currentTop,
    };
  };

  const handleScopeDragMove = (e: React.PointerEvent) => {
    if (!scopeDragRef.current.isDragging) return;
    const dx = e.clientX - scopeDragRef.current.startX;
    const dy = e.clientY - scopeDragRef.current.startY;
    const newX = Math.max(8, Math.min(window.innerWidth - 320, scopeDragRef.current.posX + dx));
    const newY = Math.max(50, Math.min(window.innerHeight - 140, scopeDragRef.current.posY + dy));
    setScopePosition({ x: newX, y: newY });
  };

  const handleScopeDragEnd = (e: React.PointerEvent) => {
    if (scopeDragRef.current.isDragging) {
      scopeDragRef.current.isDragging = false;
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  };

  const {
    config,
    state,
    viewMode,
    setViewMode,
    theme,
    toggleTheme,
    startCinematicTour,
    isCinematicActive,
  } = useSimulation();

  const isExpanded = viewMode === 'focus' || viewMode === 'fullscreen';

  // Auto-hide controls when user is idle in fullscreen mode
  const [isControlsVisible, setIsControlsVisible] = useState(true);
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (viewMode !== 'fullscreen') {
      setIsControlsVisible(true);
      return;
    }

    const resetIdleTimer = () => {
      setIsControlsVisible(true);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        setIsControlsVisible(false);
      }, 3500);
    };

    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('touchstart', resetIdleTimer);
    window.addEventListener('keydown', resetIdleTimer);

    resetIdleTimer();

    return () => {
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('touchstart', resetIdleTimer);
      window.removeEventListener('keydown', resetIdleTimer);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [viewMode]);

  // Synchronize browser native fullscreen change
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && viewMode === 'fullscreen') {
        setViewMode('dashboard');
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [viewMode, setViewMode]);

  // Escape key closes drawer in focus mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isControlsDrawerOpen) {
        setIsControlsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isControlsDrawerOpen]);

  return (
    <div className="w-full min-h-screen flex flex-col bg-slate-50 dark:bg-canvas-dark text-slate-900 dark:text-slate-100 transition-colors">
      {/* ========================================================================= */}
      {/* 1. DASHBOARD VIEW MODE (Standard Multi-Panel Engineering Layout)          */}
      {/* ========================================================================= */}
      {!isExpanded && (
        <>
          {/* Navigation Header */}
          <NavBar
            onOpenQuiz={() => setIsQuizOpen(true)}
            onOpenCalcModal={() => setIsCalcModalOpen(true)}
            onOpenWhatIfModal={() => setIsWhatIfModalOpen(true)}
          />

          {/* Main Dashboard Grid */}
          <main className="flex-1 w-full max-w-[1920px] mx-auto p-2 sm:p-4 flex flex-col lg:flex-row gap-4">
            {/* Left Column: 3D Scene Viewport + Oscilloscope + Equations */}
            <div className="flex-1 flex flex-col gap-3 min-w-0">
              {/* 3D Scene Viewport */}
              <div className="relative w-full h-[56vh] sm:h-[62vh] min-h-[420px] bg-slate-900 dark:bg-canvas-dark border border-slate-200 dark:border-border-dark rounded-2xl overflow-hidden shadow-lg">
                {/* 3D WebGL Canvas */}
                <GeneratorScene />

                {/* Cinematic Tour Banner */}
                <CinematicOverlay />

                {/* Stepped Section Pan Navigator */}
                <SectionNavigator />

                {/* Floating Component Inspection Card */}
                <ComponentInspectionCard />

                {/* Sleek Floating Viewport Toolbar */}
                <FloatingToolbar onToggleControlsDrawer={() => setIsControlsDrawerOpen(true)} />

                {/* Focus Viewport Shortcut Pill (Top Right) */}
                <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                  <button
                    onClick={() => setViewMode('focus')}
                    className="px-2.5 py-1 bg-white/90 dark:bg-zinc-950/80 hover:bg-white dark:hover:bg-zinc-900 text-slate-700 dark:text-amber-300 border border-slate-300 dark:border-zinc-700 rounded-xl text-xs font-mono font-medium shadow-md backdrop-blur-sm transition-all flex items-center gap-1"
                    title="Maximize simulation viewport"
                  >
                    <IconSearch className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Focus View</span>
                  </button>

                  {/* Mobile Sidebar Toggle Button */}
                  <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="lg:hidden px-3 py-1 bg-white/90 dark:bg-canvas-dark/90 border border-slate-300 dark:border-border-dark rounded-xl text-xs font-medium text-amber-600 dark:text-amber-300 shadow-md backdrop-blur-sm"
                  >
                    {isSidebarOpen ? 'Hide' : 'Controls'}
                  </button>
                </div>
              </div>

              {/* Compact Telemetry & Real-Time Metrics Bar */}
              <CompactMetricsBar />

              {/* Contextual Educational Guide Hint */}
              <ContextualHint />

              {/* Real-time Oscilloscope */}
              <LiveWaveform />

              {/* Educational Formula Inspector & Angles Breakdown */}
              <FormulaInspector />
            </div>

            {/* Right Aside: Machine Configuration & Engineering Controls */}
            <aside
              className={`w-full lg:w-[380px] xl:w-[420px] flex-shrink-0 flex flex-col gap-4 ${
                isSidebarOpen ? 'block' : 'hidden lg:flex'
              }`}
            >
              <ControlPanel
                onOpenQuiz={() => setIsQuizOpen(true)}
                onOpenCalcModal={() => setIsCalcModalOpen(true)}
                onOpenWhatIfModal={() => setIsWhatIfModalOpen(true)}
              />
            </aside>
          </main>
        </>
      )}

      {/* ========================================================================= */}
      {/* 2. TRUE FULLSCREEN & FOCUS SIMULATION VIEWPORT                             */}
      {/* ========================================================================= */}
      {isExpanded && (
        <div className="fixed inset-0 z-30 w-screen h-screen overflow-hidden select-none bg-slate-950">
          {/* WebGL 3D Canvas occupying the full screen */}
          <div className="w-full h-full relative">
            <GeneratorScene />

            {/* Guided Tour Banner */}
            <CinematicOverlay />

            {/* Component Inspection Card */}
            <ComponentInspectionCard />

            {/* Horizontal Section Pan Navigator (Top Center, below HUD) */}
            <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20">
              <SectionNavigator />
            </div>

            {/* Floating Top HUD Bar (Auto-hides in fullscreen on idle) */}
            <header
              className={`absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-3 pointer-events-auto transition-opacity duration-300 ${
                isControlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              {/* Left: Return to Dashboard & Live Telemetry Badge */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (document.fullscreenElement) {
                      document.exitFullscreen().catch(() => {});
                    }
                    setViewMode('dashboard');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-zinc-950/90 hover:bg-white dark:hover:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-200 font-mono text-xs font-semibold shadow-xl backdrop-blur-md transition-colors flex items-center gap-1.5"
                  title="Return to standard dashboard"
                >
                  <span>◀</span>
                  <span>Dashboard</span>
                </button>

                <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-zinc-950/85 border border-slate-200 dark:border-zinc-800/80 font-mono text-xs shadow-xl backdrop-blur-md">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        state.isGenerating ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400 dark:bg-zinc-600'
                      }`}
                    />
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {state.isGenerating ? 'GENERATING' : 'IDLE'}
                    </span>
                  </div>
                  <span className="text-slate-300 dark:text-zinc-700">|</span>
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                    {state.inducedEMF.toFixed(1)} V
                  </span>
                  <span className="text-slate-300 dark:text-zinc-700">|</span>
                  <span className="text-cyan-600 dark:text-cyan-400 font-semibold">
                    {state.electricalFrequency.toFixed(1)} Hz
                  </span>
                  <span className="text-slate-300 dark:text-zinc-700">|</span>
                  <span className="text-slate-600 dark:text-zinc-400">
                    {config.rotorSpeedRPM} RPM
                  </span>
                </div>
              </div>

              {/* Right: Quick Action Controls & Fullscreen Exit */}
              <div className="flex items-center gap-2">
                {/* Guided Tour Trigger */}
                <button
                  onClick={startCinematicTour}
                  disabled={isCinematicActive}
                  className="px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-zinc-950/90 hover:bg-white dark:hover:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 font-mono text-xs shadow-xl backdrop-blur-md transition-colors flex items-center gap-1.5"
                  title="Play guided tour"
                >
                  <IconPlay className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Tour</span>
                </button>

                {/* Oscilloscope Mini Floating Toggle */}
                <button
                  onClick={() => setIsFocusScopeVisible(!isFocusScopeVisible)}
                  className={`px-2.5 py-1.5 rounded-xl border font-mono text-xs shadow-xl backdrop-blur-md transition-colors flex items-center gap-1.5 ${
                    isFocusScopeVisible
                      ? 'bg-cyan-50 dark:bg-cyan-950/90 border-cyan-500/60 text-cyan-700 dark:text-cyan-300 font-semibold'
                      : 'bg-white/95 dark:bg-zinc-950/90 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400'
                  }`}
                  title="Toggle floating oscilloscope"
                >
                  <IconCompass className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Scope</span>
                </button>

                {/* Theme Toggle */}
                <button
                  onClick={toggleTheme}
                  className="px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-zinc-950/90 hover:bg-white dark:hover:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 font-mono text-xs shadow-xl backdrop-blur-md transition-colors flex items-center justify-center"
                  title={`Toggle ${theme === 'dark' ? 'Light' : 'Dark'} Theme`}
                >
                  {theme === 'dark' ? <IconSun className="w-3.5 h-3.5" /> : <IconMoon className="w-3.5 h-3.5" />}
                </button>

                {/* Settings Drawer Button */}
                <button
                  onClick={() => setIsControlsDrawerOpen(!isControlsDrawerOpen)}
                  className={`px-3 py-1.5 rounded-xl border font-mono text-xs font-semibold shadow-xl backdrop-blur-md transition-colors flex items-center gap-1.5 ${
                    isControlsDrawerOpen
                      ? 'bg-amber-500 text-black border-amber-600 shadow-amber-500/20'
                      : 'bg-white/95 dark:bg-zinc-950/90 hover:bg-white dark:hover:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-800 dark:text-zinc-200'
                  }`}
                  title="Open Generator Configuration Drawer"
                >
                  <IconSettings className="w-3.5 h-3.5" />
                  <span>Controls</span>
                </button>

                {/* Fullscreen / Focus Mode Toggle */}
                {viewMode === 'fullscreen' ? (
                  <button
                    onClick={() => {
                      if (document.fullscreenElement) {
                        document.exitFullscreen().catch(() => {});
                      }
                      setViewMode('focus');
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-zinc-950/90 hover:bg-white dark:hover:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 font-mono text-xs shadow-xl backdrop-blur-md transition-colors flex items-center justify-center"
                    title="Exit Fullscreen (remain in Focus mode)"
                  >
                    <IconMaximize className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      document.documentElement
                        .requestFullscreen()
                        .then(() => setViewMode('fullscreen'))
                        .catch(() => {});
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-zinc-950/90 hover:bg-white dark:hover:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 font-mono text-xs shadow-xl backdrop-blur-md transition-colors flex items-center justify-center"
                    title="Enter True Fullscreen"
                  >
                    <IconMaximize className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </header>

            {/* Bottom Floating Toolbar (Auto-hides in fullscreen on idle) */}
            <div
              className={`transition-opacity duration-300 ${
                isControlsVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
            >
              <FloatingToolbar onToggleControlsDrawer={() => setIsControlsDrawerOpen(true)} />
            </div>

            {/* Floating Draggable Oscilloscope in Focus Mode */}
            {isFocusScopeVisible && (
              <div
                ref={scopePanelRef}
                style={scopePosition ? { left: `${scopePosition.x}px`, top: `${scopePosition.y}px`, position: 'fixed' } : undefined}
                className={`${scopePosition ? '' : 'absolute bottom-3 right-3'} z-30 w-[340px] sm:w-[420px] max-w-[92vw] shadow-2xl backdrop-blur-md transition-opacity duration-300 ${
                  isControlsVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
              >
                <div className="relative bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark rounded-xl overflow-hidden shadow-2xl">
                  {/* Draggable Grip Handle Bar */}
                  <div
                    onPointerDown={handleScopeDragStart}
                    onPointerMove={handleScopeDragMove}
                    onPointerUp={handleScopeDragEnd}
                    className="w-full px-3 py-1 bg-slate-100 dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between text-[10px] font-mono select-none cursor-grab active:cursor-grabbing text-slate-500 dark:text-zinc-400"
                  >
                    <div className="flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 opacity-60" viewBox="0 0 16 16" fill="currentColor">
                        <circle cx="4" cy="5" r="1.2" />
                        <circle cx="4" cy="11" r="1.2" />
                        <circle cx="8" cy="5" r="1.2" />
                        <circle cx="8" cy="11" r="1.2" />
                        <circle cx="12" cy="5" r="1.2" />
                        <circle cx="12" cy="11" r="1.2" />
                      </svg>
                      <span className="font-semibold uppercase tracking-wider text-[9px] text-slate-700 dark:text-zinc-300">
                        Drag to move Mini-Scope
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {scopePosition && (
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setScopePosition(null); }}
                          className="hover:text-amber-500 text-[9px] transition-colors"
                          title="Dock back to bottom-right corner"
                        >
                          Dock
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setIsFocusScopeVisible(false); }}
                        className="w-4 h-4 rounded hover:bg-slate-200 dark:hover:bg-zinc-800 flex items-center justify-center font-bold text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors"
                        title="Close Scope"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <LiveWaveform />
                </div>
              </div>
            )}

            {/* Slide-out Engineering Controls Drawer */}
            {isControlsDrawerOpen && (
              <div className="fixed inset-0 z-50 flex justify-end">
                {/* Backdrop */}
                <div
                  onClick={() => setIsControlsDrawerOpen(false)}
                  className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
                />

                {/* Sliding Drawer Container */}
                <div className="relative w-full max-w-[440px] h-full bg-white dark:bg-zinc-950 border-l border-slate-200 dark:border-zinc-800 shadow-2xl p-4 overflow-y-auto flex flex-col gap-3 animate-in slide-in-from-right duration-200 z-10">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <span className="text-amber-500 text-base">⚙️</span>
                      <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        Generator Engineering Controls
                      </h2>
                    </div>
                    <button
                      onClick={() => setIsControlsDrawerOpen(false)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 font-mono text-xs border border-slate-200 dark:border-zinc-800 transition-colors"
                      title="Close drawer (Esc)"
                    >
                      ✕ Close
                    </button>
                  </div>

                  {/* Render ControlPanel */}
                  <div className="flex-1">
                    <ControlPanel
                      onOpenQuiz={() => {
                        setIsControlsDrawerOpen(false);
                        setIsQuizOpen(true);
                      }}
                      onOpenCalcModal={() => {
                        setIsControlsDrawerOpen(false);
                        setIsCalcModalOpen(true);
                      }}
                      onOpenWhatIfModal={() => {
                        setIsControlsDrawerOpen(false);
                        setIsWhatIfModalOpen(true);
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. MODALS (Quiz, Derivations, What-If Lab)                                */}
      {/* ========================================================================= */}

      {/* 12-Stage Mathematical Derivations Modal */}
      <StepByStepCalculationModal
        isOpen={isCalcModalOpen}
        onClose={() => setIsCalcModalOpen(false)}
      />

      {/* "What-If" Guided Inquiry Experiment Modal */}
      <WhatIfExperimentModal
        isOpen={isWhatIfModalOpen}
        onClose={() => setIsWhatIfModalOpen(false)}
      />

      {/* Interactive Quiz / Self-Test Modal */}
      <QuizModal isOpen={isQuizOpen} onClose={() => setIsQuizOpen(false)} />
    </div>
  );
}

export default function GeneratorPage() {
  return (
    <SimulationProvider>
      <SimulatorApp />
    </SimulationProvider>
  );
}
