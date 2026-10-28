'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSimulation } from '@/context/SimulationContext';
import { useFocusgramAuth } from '@/context/FocusgramAuthContext';
import {
  IconSun,
  IconMoon,
  IconCompass,
  IconBolt,
  IconMicroscope,
  IconMaximize,
  IconReset,
  IconShield,
  IconCheck,
  IconLogout,
} from '@/components/icons/AppIcons';
import { FocusgramAccountDrawer } from '@/components/navigation/FocusgramAccountDrawer';

interface NavBarProps {
  onOpenQuiz: () => void;
  onOpenCalcModal: () => void;
  onOpenWhatIfModal: () => void;
}

export const NavBar: React.FC<NavBarProps> = ({
  onOpenQuiz,
  onOpenCalcModal,
  onOpenWhatIfModal,
}) => {
  const {
    startCinematicTour,
    isCinematicActive,
    resetSimulation,
    state,
    config,
    exportCSV,
    togglePresentationMode,
    isPresentationMode,
    setUiMode,
    viewMode,
    setViewMode,
    theme,
    toggleTheme,
    isCustomConfig,
    customConfigName,
  } = useSimulation();

  const { user, logout } = useFocusgramAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .then(() => setViewMode('fullscreen'))
        .catch(() => setViewMode('focus'));
    } else {
      document
        .exitFullscreen()
        .then(() => setViewMode('dashboard'))
        .catch(() => setViewMode('dashboard'));
    }
  };

  const handleCaptureScreenshot = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `AC_Generator_3D_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <header className="w-full bg-white/95 dark:bg-canvas-dark/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs select-none shadow-sm transition-colors">
      {/* Left: Official Simulation Arena Logo & Machine Specs */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-cyan-500 rounded-lg p-0.5 transition-transform group-hover:scale-[1.02]"
          title="Return to Simulation Arena Platform Hub"
        >
          <div className="relative h-10 sm:h-12 w-48 sm:w-64 md:w-72 flex items-center">
            <Image
              src="/images/simulation_arena_logo.png"
              alt="Simulation Arena Logo"
              fill
              priority
              className="object-contain object-left"
              sizes="(max-width: 640px) 192px, 288px"
            />
          </div>
        </Link>

        {/* Global Virtual Lab Switchers */}
        <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-neutral-200 dark:border-neutral-800">
          <Link
            href="/"
            className="h-7 px-2.5 rounded-full text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 transition-all"
          >
            <IconCompass className="w-3.5 h-3.5" />
            <span>Hub</span>
          </Link>
          <span className="h-7 px-2.5 rounded-full text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 flex items-center gap-1.5 shadow-sm">
            <IconBolt className="w-3.5 h-3.5 text-amber-500" />
            <span>AC Generator</span>
          </span>
          <Link
            href="/biology"
            className="h-7 px-2.5 rounded-full text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10 border border-transparent hover:border-cyan-500/30 flex items-center gap-1.5 transition-all"
          >
            <IconMicroscope className="w-3.5 h-3.5" />
            <span>Cell Biology</span>
          </Link>
        </div>

        <div className="hidden xl:block">
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-xs text-slate-900 dark:text-slate-100 tracking-tight">
              3D AC Generator Lab
            </h1>
            {isCustomConfig ? (
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 dark:bg-cyan-950/60 border border-cyan-500/50 text-cyan-700 dark:text-cyan-300 text-[10px] font-mono flex items-center gap-1.5 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                <span>Custom Lab: <strong>{customConfigName}</strong></span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 dark:bg-emerald-950/60 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono flex items-center gap-1.5 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Preset: <strong>{customConfigName}</strong></span>
              </span>
            )}
            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-mono text-[10px] border border-slate-200 dark:border-zinc-700">
              {config.poleCount}-Pole • {config.collectorType === 'slipRing' ? 'AC Slip Rings' : 'DC Commutator'}
            </span>
          </div>
        </div>
      </div>

      {/* Clustered Quick Action Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Cluster 1: Workspace & UI Complexity */}
        <div className="flex items-center gap-1">
          {/* View Mode Segmented Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-0.5 text-[11px] font-mono">
            <button
              onClick={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen().catch(() => {});
                }
                setViewMode('dashboard');
              }}
              className={`h-7 px-2.5 rounded-md transition-all ${
                viewMode === 'dashboard'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen().catch(() => {});
                }
                setViewMode('focus');
              }}
              className={`h-7 px-2.5 rounded-md transition-all ${
                viewMode === 'focus'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
            >
              Focus
            </button>
            <button
              onClick={handleToggleFullscreen}
              className={`h-7 px-2 rounded-md transition-all flex items-center justify-center ${
                viewMode === 'fullscreen'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
              title="Toggle Fullscreen"
            >
              <IconMaximize className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* UI Complexity Switcher */}
          <div className="hidden sm:flex items-center bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-lg p-0.5 text-[11px] font-mono">
            <button
              onClick={() => setUiMode('simple')}
              className={`h-7 px-2.5 rounded-md transition-all ${
                config.uiMode === 'simple'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
            >
              Simple
            </button>
            <button
              onClick={() => setUiMode('advanced')}
              className={`h-7 px-2.5 rounded-md transition-all ${
                config.uiMode === 'advanced'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
            >
              Advanced
            </button>
          </div>
        </div>

        {/* Cluster 2: Learning & Laboratory Tools */}
        <div className="flex items-center gap-1">
          <button
            onClick={onOpenCalcModal}
            className="h-7 px-2 bg-amber-500/10 hover:bg-amber-500/20 dark:bg-amber-600/20 dark:hover:bg-amber-600/30 border border-amber-500/40 text-amber-700 dark:text-amber-300 font-medium rounded-lg text-xs transition-colors shadow-sm"
          >
            12-Stage Calc
          </button>

          <button
            onClick={onOpenWhatIfModal}
            className="h-7 px-2 bg-cyan-500/10 hover:bg-cyan-500/20 dark:bg-cyan-950/60 dark:hover:bg-cyan-900/60 border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 font-medium rounded-lg text-xs transition-colors shadow-sm"
          >
            What-If Lab
          </button>

          <button
            onClick={startCinematicTour}
            disabled={isCinematicActive}
            className="hidden sm:block h-7 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 disabled:opacity-50 text-slate-700 dark:text-zinc-200 border border-slate-300 dark:border-neutral-700 font-medium rounded-lg text-xs transition-colors"
          >
            {isCinematicActive ? 'Tour Active' : 'Guided Tour'}
          </button>

          <button
            onClick={onOpenQuiz}
            className="h-7 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 border border-slate-300 dark:border-neutral-700 font-medium rounded-lg text-xs transition-colors"
          >
            Quiz
          </button>
        </div>

        {/* Cluster 3: Utilities */}
        <div className="flex items-center gap-1">
          <button
            onClick={togglePresentationMode}
            className={`h-7 px-2 rounded-lg text-xs border transition-colors ${
              isPresentationMode
                ? 'bg-purple-100 dark:bg-purple-950 border-purple-500 text-purple-700 dark:text-purple-200'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-neutral-700'
            }`}
            title="Clean Presentation Mode"
          >
            Clean
          </button>

          <button
            onClick={exportCSV}
            className="h-7 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 border border-slate-300 dark:border-neutral-700 rounded-lg text-xs transition-colors font-mono"
            title="Export CSV"
          >
            CSV
          </button>

          <button
            onClick={handleCaptureScreenshot}
            className="h-7 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 border border-slate-300 dark:border-neutral-700 rounded-lg text-xs transition-colors"
            title="Capture Screenshot"
          >
            Snap
          </button>

          <button
            onClick={resetSimulation}
            className="h-7 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 border border-slate-300 dark:border-neutral-700 rounded-lg text-xs transition-colors flex items-center justify-center"
            title="Reset Simulation"
          >
            <IconReset className="w-3.5 h-3.5" />
          </button>

          {/* Theme Switch */}
          <button
            onClick={toggleTheme}
            className="w-7 h-7 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-neutral-600 dark:text-neutral-300 flex items-center justify-center transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`}
          >
            {theme === 'dark' ? <IconSun className="w-3.5 h-3.5 text-amber-400" /> : <IconMoon className="w-3.5 h-3.5 text-indigo-500" />}
          </button>
        </div>

        {/* Focusgram Authenticated User Pill & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-1.5 pl-1.5 pr-2 sm:pr-2.5 h-7 rounded-full border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 text-xs font-medium transition-all"
            title="Focusgram Account Settings"
          >
            <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center text-[8px] font-bold">
              <IconShield className="w-2.5 h-2.5 text-white" />
            </div>
            <span className="max-w-[75px] sm:max-w-[95px] truncate font-medium text-[11px] hidden xs:inline">
              {user?.name || 'Verified User'}
            </span>
          </button>

          {/* FocusGram Account Drawer */}
          <FocusgramAccountDrawer
            isOpen={isUserMenuOpen}
            onClose={() => setIsUserMenuOpen(false)}
            user={user}
          />
        </div>

        {/* Telemetry Badge */}
        <div className="hidden 2xl:flex items-center gap-2 bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 px-2 py-0.5 rounded-lg text-[10px] font-mono">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              state.isGenerating ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
            }`}
          />
          <span>{state.electricalFrequency.toFixed(1)} Hz</span>
          <span>•</span>
          <span className="text-amber-500">{config.rotorSpeedRPM} RPM</span>
        </div>
      </div>
    </header>
  );
};
