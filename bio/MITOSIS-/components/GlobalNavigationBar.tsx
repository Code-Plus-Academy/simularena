'use client';

/**
 * UNIFIED GLOBAL NAVIGATION BAR (SIMULATION ARENA STANDARD)
 * 
 * Features:
 * - Official Simulation Arena logo
 * - Zero emojis (clean SVG icons only)
 * - Process Switching: Mitosis, Meiosis, Oogenesis, Spermatogenesis
 * - Focusgram authentication badge & profile
 * - Quick links between AC Generator, Cell Biology, and Platform Hub
 * - Theme toggle (Sun/Moon SVG icons)
 */

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAppTheme } from '../core/themeContext.tsx';
import { useFocusgramAuth } from '@/context/FocusgramAuthContext';
import type { BiologicalProcess } from '../core/types.ts';
import type { AppExperienceMode } from './BiologyExplorerHome.tsx';
import {
  IconSun,
  IconMoon,
  IconBolt,
  IconMicroscope,
  IconCompass,
  IconShield,
  IconCheck,
  IconMaximize,
  IconLogout,
} from '@/components/icons/AppIcons';

interface GlobalNavigationBarProps {
  currentMode: AppExperienceMode;
  currentProcess: BiologicalProcess;
  onSelectMode: (mode: AppExperienceMode) => void;
  onSelectProcess: (process: BiologicalProcess) => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  onOpenEvidenceDrawer: () => void;
  onOpenHelp: () => void;
  isDebugMode: boolean;
  onToggleDebugMode: () => void;
}

export const GlobalNavigationBar: React.FC<GlobalNavigationBarProps> = ({
  currentMode,
  currentProcess,
  onSelectMode,
  onSelectProcess,
  isFocusMode,
  onToggleFocusMode,
  onOpenEvidenceDrawer,
  onOpenHelp,
  isDebugMode,
  onToggleDebugMode
}) => {
  const { theme, toggleTheme } = useAppTheme();
  const isDark = theme === 'dark';
  const { user, logout } = useFocusgramAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // If in Focus Mode, render a minimalist floating pill
  if (isFocusMode) {
    return (
      <nav aria-label="Focus mode navigation" className="absolute top-3 left-1/2 -translate-x-1/2 z-40 bg-neutral-900/90 backdrop-blur-md border border-neutral-800 rounded-full px-4 py-1.5 shadow-2xl flex items-center gap-3 text-xs text-neutral-300">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
        <span className="font-bold text-neutral-100 tracking-wider text-[11px] uppercase">
          Focus Mode: {currentProcess}
        </span>
        <div className="h-3 w-px bg-neutral-700" />
        <button
          onClick={onToggleFocusMode}
          className="text-[11px] font-medium text-cyan-400 hover:text-cyan-300 transition"
        >
          Exit Focus (F)
        </button>
      </nav>
    );
  }

  const PROCESS_COLORS: Record<BiologicalProcess, { border: string; text: string; bg: string }> = {
    MITOSIS: { border: 'border-cyan-500/50', text: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    MEIOSIS: { border: 'border-purple-500/50', text: 'text-purple-400', bg: 'bg-purple-500/10' },
    OOGENESIS: { border: 'border-rose-500/50', text: 'text-rose-400', bg: 'bg-rose-500/10' },
    SPERMATOGENESIS: { border: 'border-sky-500/50', text: 'text-sky-400', bg: 'bg-sky-500/10' }
  };

  return (
    <nav 
      aria-label="Global navigation" 
      className={`w-full ${
        isDark ? 'bg-neutral-950/95 border-neutral-800/80 text-neutral-200' : 'bg-white/95 border-slate-200 text-slate-800'
      } backdrop-blur-md border-b px-3 sm:px-6 py-2.5 flex items-center justify-between z-30 transition-colors select-none`}
    >
      {/* Left: Official Simulation Arena Logo & Route Switchers */}
      <div className="flex items-center gap-3 sm:gap-5">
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

        {/* Global Virtual Lab Switchers (YouTube / Instagram fusion) */}
        <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-neutral-200 dark:border-neutral-800">
          <Link
            href="/"
            className="h-7 px-2.5 rounded-full text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 transition-all"
          >
            <IconCompass className="w-3.5 h-3.5" />
            <span>Hub</span>
          </Link>
          <Link
            href="/generator"
            className="h-7 px-2.5 rounded-full text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 border border-transparent hover:border-amber-500/30 flex items-center gap-1.5 transition-all"
          >
            <IconBolt className="w-3.5 h-3.5" />
            <span>AC Generator</span>
          </Link>
          <span className="h-7 px-2.5 rounded-full text-xs font-semibold bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 flex items-center gap-1.5 shadow-sm">
            <IconMicroscope className="w-3.5 h-3.5 text-cyan-500" />
            <span>Cell Biology</span>
          </span>
        </div>

        {/* Experience Mode Selector Tabs */}
        <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-900 p-0.5 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs">
          <button
            onClick={() => onSelectMode('EXPLORE')}
            className={`px-2.5 py-1 rounded-lg font-medium transition ${
              currentMode === 'EXPLORE'
                ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-bold shadow-sm'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Explore
          </button>
          <button
            onClick={() => onSelectMode('GUIDED_LEARN')}
            className={`px-2.5 py-1 rounded-lg font-medium transition ${
              currentMode === 'GUIDED_LEARN'
                ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300 font-bold border border-purple-500/30 shadow-sm'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Guided Learn
          </button>
          <button
            onClick={() => onSelectMode('COMPARE')}
            className={`px-2.5 py-1 rounded-lg font-medium transition ${
              currentMode === 'COMPARE'
                ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-bold border border-cyan-500/30 shadow-sm'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            Compare
          </button>
          <button
            onClick={() => onSelectMode('WHAT_IF')}
            className={`px-2.5 py-1 rounded-lg font-medium transition ${
              currentMode === 'WHAT_IF'
                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/30 shadow-sm'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            What-If Lab
          </button>
        </div>
      </div>

      {/* Center: Process Switcher (Mitosis, Meiosis, Oogenesis, Spermatogenesis) */}
      {currentMode === 'EXPLORE' && (
        <div className="hidden xl:flex items-center gap-1 bg-neutral-100 dark:bg-neutral-900/80 p-1 rounded-xl border border-neutral-200 dark:border-neutral-800">
          {(['MITOSIS', 'MEIOSIS', 'OOGENESIS', 'SPERMATOGENESIS'] as BiologicalProcess[]).map((p) => {
            const isSelected = currentProcess === p;
            const style = PROCESS_COLORS[p];
            return (
              <button
                key={p}
                onClick={() => onSelectProcess(p)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  isSelected
                    ? `${style.bg} ${style.text} border ${style.border} font-bold`
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 hover:bg-neutral-200/50 dark:hover:bg-neutral-800/50'
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>
      )}

      {/* Right: Quick Utilities & Focusgram Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2 text-xs">
        {/* Fullscreen Focus Mode */}
        <button
          onClick={onToggleFocusMode}
          className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition"
          title="Toggle Fullscreen Focus Mode (F)"
          aria-label="Focus Mode"
        >
          <IconMaximize className="w-4 h-4" />
        </button>

        {/* Evidence Drawer */}
        <button
          onClick={onOpenEvidenceDrawer}
          className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition text-[11px] font-mono flex items-center gap-1"
          title="Open Scientific Literature & Provenance Registry"
        >
          <span>Evidence</span>
        </button>

        {/* Theme Toggle (Clean SVG icons) */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition"
          title={`Switch to ${isDark ? 'Light' : 'Dark'} Theme`}
          aria-label="Toggle Theme"
        >
          {isDark ? <IconSun className="w-4 h-4 text-amber-400" /> : <IconMoon className="w-4 h-4 text-indigo-500" />}
        </button>

        {/* Debug Diagnostics */}
        <button
          onClick={onToggleDebugMode}
          className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
            isDebugMode 
              ? 'bg-rose-500/20 border-rose-500/60 text-rose-600 dark:text-rose-300' 
              : 'border-neutral-200 dark:border-neutral-800 text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 dark:hover:text-neutral-400'
          }`}
          title="Toggle Diagnostics / Debug Overlay"
        >
          DBG
        </button>

        {/* Focusgram Authenticated Profile Pill & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-1.5 pl-1.5 pr-2 sm:pr-2.5 h-7 rounded-full border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 text-xs font-medium transition-all"
            title="Focusgram Account Settings"
          >
            <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center text-[8px] font-bold">
              <IconShield className="w-2.5 h-2.5 text-white" />
            </div>
            <span className="max-w-[80px] sm:max-w-[100px] truncate font-medium text-[11px] hidden xs:inline">
              {user?.name || 'Verified User'}
            </span>
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl shadow-2xl py-2 z-50 text-neutral-800 dark:text-neutral-200 font-sans">
              <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800">
                <div className="flex items-center gap-1.5 font-semibold text-xs text-neutral-900 dark:text-white">
                  <span>{user?.name}</span>
                  <span className="w-3 h-3 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[7px]">
                    <IconCheck className="w-2 h-2" />
                  </span>
                </div>
                <p className="text-[10px] text-neutral-400 truncate mt-0.5">{user?.email}</p>
                <p className="text-[9px] text-neutral-500 font-mono mt-0.5">{user?.institution}</p>
              </div>

              <div className="px-2 pt-1">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                >
                  <IconLogout className="w-3.5 h-3.5" />
                  <span>Sign Out of Simulation Arena</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
