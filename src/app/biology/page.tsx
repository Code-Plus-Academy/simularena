'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { ThemeProvider } from '@bio/core/themeContext';

const MitosisVerticalSliceView = dynamic(
  () => import('@bio/components/MitosisVerticalSliceView').then((mod) => mod.MitosisVerticalSliceView),
  {
    ssr: false,
    loading: () => (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-neutral-950 text-neutral-400 gap-3 font-mono text-xs">
        <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-cyan-400 font-semibold tracking-wider">INITIALIZING 3D CELLULAR DIVISION SIMULATOR...</span>
        <span className="text-neutral-500 text-[10px]">Loading Chromosome Genome, Spindle, & Niche Meshes</span>
      </div>
    ),
  }
);

export default function BiologySimulatorPage() {
  return (
    <ThemeProvider>
      <div className="w-screen h-screen overflow-hidden bg-neutral-950 text-neutral-100 flex flex-col">
        <MitosisVerticalSliceView />
      </div>
    </ThemeProvider>
  );
}
