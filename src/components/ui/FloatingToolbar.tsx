'use client';

import React, { useState } from 'react';
import { useSimulation } from '@/context/SimulationContext';
import { FocusMode } from '@/simulation/types';
import {
  IconPlay,
  IconPause,
  IconReset,
  IconSettings,
  IconSun,
  IconMoon,
  IconMaximize,
  IconSearch,
} from '@/components/icons/AppIcons';

interface FloatingToolbarProps {
  onToggleControlsDrawer?: () => void;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ onToggleControlsDrawer }) => {
  const {
    config,
    setConfig,
    togglePause,
    resetCameraView,
    isOscilloscopeExpanded,
    setIsOscilloscopeExpanded,
    viewMode,
    setViewMode,
    theme,
    toggleTheme,
  } = useSimulation();

  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleFullscreen = () => {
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

  const focusCycle: FocusMode[] = ['none', 'magnetic', 'emf', 'current', 'torque'];
  const nextFocus = () => {
    const currentIndex = focusCycle.indexOf(config.focusMode);
    const nextIdx = (currentIndex + 1) % focusCycle.length;
    setConfig({ focusMode: focusCycle[nextIdx] });
  };

  if (isCollapsed) {
    return (
      <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1.5 bg-white/90 dark:bg-zinc-950/85 backdrop-blur-md p-1.5 rounded-xl border border-slate-200 dark:border-zinc-800/80 text-[11px] font-mono shadow-xl select-none transition-all">
        {/* Play / Pause Toggle */}
        <button
          onClick={togglePause}
          className={`px-3 py-1 font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm ${
            config.isPaused
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-amber-500 hover:bg-amber-400 text-black'
          }`}
          title="Run or pause rotation"
        >
          {config.isPaused ? (
            <>
              <IconPlay className="w-3.5 h-3.5" />
              <span>Run</span>
            </>
          ) : (
            <>
              <IconPause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </>
          )}
        </button>

        {/* Expand Toolbar */}
        <button
          onClick={() => setIsCollapsed(false)}
          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-zinc-800 transition-colors flex items-center gap-1"
          title="Expand full viewport tools"
        >
          <span>Tools</span>
        </button>
      </div>
    );
  }

  return (
    <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-1.5 bg-white/90 dark:bg-zinc-950/85 backdrop-blur-md p-1.5 rounded-xl border border-slate-200 dark:border-zinc-800/80 text-[11px] font-mono shadow-xl select-none max-w-[calc(100vw-24px)] transition-all">
      {/* Play / Pause Toggle */}
      <button
        onClick={togglePause}
        className={`px-3 py-1 font-semibold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm ${
          config.isPaused
            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
            : 'bg-amber-500 hover:bg-amber-400 text-black'
        }`}
        title="Run or pause rotation"
      >
        {config.isPaused ? (
          <>
            <IconPlay className="w-3.5 h-3.5" />
            <span>Run</span>
          </>
        ) : (
          <>
            <IconPause className="w-3.5 h-3.5" />
            <span>Pause</span>
          </>
        )}
      </button>

      {/* Reset Camera View */}
      <button
        onClick={resetCameraView}
        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-zinc-800 transition-colors flex items-center gap-1"
        title="Reset camera view to default isometric"
      >
        <IconReset className="w-3.5 h-3.5" />
        <span>View</span>
      </button>

      {/* Educational View Toggle (frames internal rotor and expands air gap) */}
      <button
        onClick={() => setConfig({ isEducationalView: !config.isEducationalView })}
        className={`px-2.5 py-1 rounded-lg border transition-colors ${
          config.isEducationalView
            ? 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-500/60 text-emerald-800 dark:text-emerald-300 font-semibold'
            : 'bg-slate-100 dark:bg-zinc-900 border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
        }`}
        title="Educational Air Gap: widens pole gap slightly to frame rotor core and windings"
      >
        Edu Gap
      </button>

      {/* Magnetic Field Line Toggle */}
      <button
        onClick={() => setConfig({ showMagneticField: !config.showMagneticField })}
        className={`px-2.5 py-1 rounded-lg border transition-colors ${
          config.showMagneticField
            ? 'bg-purple-100 dark:bg-purple-950/80 border-purple-500/60 text-purple-800 dark:text-purple-300'
            : 'bg-slate-100 dark:bg-zinc-900 border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
        }`}
        title="Toggle magnetic field streamlines"
      >
        Field
      </button>

      {/* 3D Component Labels Toggle */}
      <button
        onClick={() => setConfig({ showLabels: !config.showLabels })}
        className={`px-2.5 py-1 rounded-lg border transition-colors ${
          config.showLabels && config.labelMode !== 'presentation'
            ? 'bg-amber-100 dark:bg-amber-950/80 border-amber-500/60 text-amber-800 dark:text-amber-300'
            : 'bg-slate-100 dark:bg-zinc-900 border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
        }`}
        title="Toggle 3D component callouts"
      >
        Labels
      </button>

      {/* X-Ray Housing Mode Toggle */}
      <button
        onClick={() => setConfig({ isXRayMode: !config.isXRayMode, showHousing: true })}
        className={`px-2.5 py-1 rounded-lg border transition-colors ${
          config.isXRayMode
            ? 'bg-cyan-100 dark:bg-cyan-950/80 border-cyan-500/60 text-cyan-800 dark:text-cyan-300'
            : 'bg-slate-100 dark:bg-zinc-900 border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
        }`}
        title="Toggle X-Ray acrylic transparent stator housing"
      >
        X-Ray
      </button>

      {/* Concept Focus Mode Cycle */}
      <button
        onClick={nextFocus}
        className={`px-2.5 py-1 rounded-lg border transition-colors ${
          config.focusMode !== 'none'
            ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300 font-semibold'
            : 'bg-slate-100 dark:bg-zinc-900 border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
        }`}
        title="Cycle educational focus modes (Magnetic, EMF, Current, Torque)"
      >
        Focus: {config.focusMode === 'none' ? 'All' : config.focusMode.toUpperCase()}
      </button>

      {/* Oscilloscope Toggle */}
      <button
        onClick={() => setIsOscilloscopeExpanded(!isOscilloscopeExpanded)}
        className={`px-2.5 py-1 rounded-lg border transition-colors ${
          isOscilloscopeExpanded
            ? 'bg-cyan-100 dark:bg-cyan-950/80 border-cyan-500/60 text-cyan-800 dark:text-cyan-300'
            : 'bg-slate-100 dark:bg-zinc-900 border-slate-300 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
        }`}
        title="Toggle expanded multi-trace oscilloscope"
      >
        Scope
      </button>

      {/* View Mode Quick Switcher */}
      {viewMode === 'dashboard' ? (
        <button
          onClick={() => setViewMode('focus')}
          className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 dark:bg-amber-600/20 dark:hover:bg-amber-600/30 text-amber-700 dark:text-amber-300 border border-amber-500/40 transition-colors flex items-center gap-1.5 font-semibold"
          title="Switch to full-viewport Focus Mode"
        >
          <IconSearch className="w-3.5 h-3.5" />
          <span>Focus</span>
        </button>
      ) : (
        <button
          onClick={() => {
            if (document.fullscreenElement) {
              document.exitFullscreen().catch(() => {});
            }
            setViewMode('dashboard');
          }}
          className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 dark:bg-amber-600/20 dark:hover:bg-amber-600/30 text-amber-700 dark:text-amber-300 border border-amber-500/40 transition-colors flex items-center gap-1 font-semibold"
          title="Return to Dashboard view"
        >
          <span>Dashboard</span>
        </button>
      )}

      {/* Quick Controls Drawer Button (Focus / Fullscreen mode) */}
      {(viewMode === 'focus' || viewMode === 'fullscreen') && onToggleControlsDrawer && (
        <button
          onClick={onToggleControlsDrawer}
          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-300 dark:border-zinc-800 transition-colors flex items-center gap-1.5"
          title="Open Engineering Control Panel Drawer"
        >
          <IconSettings className="w-3.5 h-3.5" />
          <span>Controls</span>
        </button>
      )}

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 border border-slate-300 dark:border-zinc-800 transition-colors flex items-center justify-center"
        title={`Toggle ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
      >
        {theme === 'dark' ? <IconSun className="w-3.5 h-3.5" /> : <IconMoon className="w-3.5 h-3.5" />}
      </button>

      {/* Fullscreen Toggle */}
      <button
        onClick={toggleFullscreen}
        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-200 border border-slate-300 dark:border-zinc-800 transition-colors flex items-center justify-center"
        title="Toggle Fullscreen presentation"
      >
        <IconMaximize className="w-3.5 h-3.5" />
      </button>

      {/* Collapse Button */}
      <button
        onClick={() => setIsCollapsed(true)}
        className="px-1.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-slate-500 hover:text-slate-800 dark:text-zinc-500 dark:hover:text-zinc-300 border border-slate-300 dark:border-zinc-800 transition-colors"
        title="Collapse toolbar"
      >
        ▾
      </button>
    </div>
  );
};
