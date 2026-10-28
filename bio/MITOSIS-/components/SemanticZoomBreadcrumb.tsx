'use client';

/**
 * SEMANTIC ZOOM & SCALE INDICATOR (PHASE 5)
 * 
 * Provides interactive multi-scale context spanning all 12 conceptual levels (L0 to L11):
 * - Displays active scale level and physical metric dimensions (e.g. 1.7m down to 2nm)
 * - Clickable breadcrumb allowing learners to navigate between macro-anatomy and molecular machinery
 * - Seamlessly contextualizes camera distance changes
 */

import React from 'react';
import type { BiologicalProcess } from '../core/types.ts';

interface SemanticZoomBreadcrumbProps {
  currentZoomLevel: number; // 0 to 11
  process: BiologicalProcess;
  onSelectZoomLevel: (level: number) => void;
}

interface ScaleDefinition {
  level: number;
  shortLabel: string;
  dimension: string;
  organOogenesis: string;
  organSpermatogenesis: string;
  organMitosisMeiosis: string;
}

const SCALE_LEVELS: ScaleDefinition[] = [
  { level: 0, shortLabel: 'L0 Body', dimension: '~1.7 m', organOogenesis: 'Human Body', organSpermatogenesis: 'Human Body', organMitosisMeiosis: 'Human Organism' },
  { level: 1, shortLabel: 'L1 System', dimension: '~50 cm', organOogenesis: 'HPG Axis', organSpermatogenesis: 'HPG Axis', organMitosisMeiosis: 'Reproductive System' },
  { level: 2, shortLabel: 'L2 Organ', dimension: '~5 cm', organOogenesis: 'Ovary', organSpermatogenesis: 'Testis', organMitosisMeiosis: 'Gonad / Tissue' },
  { level: 3, shortLabel: 'L3 Tissue', dimension: '~500 µm', organOogenesis: 'Ovarian Cortex', organSpermatogenesis: 'Seminiferous Tubules', organMitosisMeiosis: 'Stromal Niche' },
  { level: 4, shortLabel: 'L4 Niche', dimension: '~200 µm', organOogenesis: 'Follicle Mantle', organSpermatogenesis: 'Sertoli BTB Niche', organMitosisMeiosis: 'Cellular Microenvironment' },
  { level: 5, shortLabel: 'L5 Cell', dimension: '~20–120 µm', organOogenesis: 'Primary Oocyte', organSpermatogenesis: 'Spermatocyte', organMitosisMeiosis: 'Dividing Cell' },
  { level: 6, shortLabel: 'L6 Organelle', dimension: '~8 µm', organOogenesis: 'Germinal Vesicle', organSpermatogenesis: 'Acrosome', organMitosisMeiosis: 'Nucleus / Spindle' },
  { level: 7, shortLabel: 'L7 Chromosome', dimension: '~2–5 µm', organOogenesis: 'Bivalents', organSpermatogenesis: 'Bivalents / Toroids', organMitosisMeiosis: 'Metaphase Plate' },
  { level: 8, shortLabel: 'L8 Domain', dimension: '~500 nm', organOogenesis: 'Centromere', organSpermatogenesis: 'Centromere', organMitosisMeiosis: 'Chromosome Arm' },
  { level: 9, shortLabel: 'L9 Complex', dimension: '~100 nm', organOogenesis: 'Kinetochore', organSpermatogenesis: 'BTB Claudin-11', organMitosisMeiosis: 'KMN Network' },
  { level: 10, shortLabel: 'L10 Assembly', dimension: '~50 nm', organOogenesis: 'Synaptonemal / Actin', organSpermatogenesis: '9+2 Axoneme', organMitosisMeiosis: 'Cohesin / Chiasma' },
  { level: 11, shortLabel: 'L11 Molecular', dimension: '~2 nm', organOogenesis: 'PLCζ / Emi2 / Ca²⁺', organSpermatogenesis: 'Protamines PRM1/2', organMitosisMeiosis: 'Separase / REC8' },
];

export const SemanticZoomBreadcrumb: React.FC<SemanticZoomBreadcrumbProps> = ({
  currentZoomLevel,
  process,
  onSelectZoomLevel
}) => {
  const activeLevel = SCALE_LEVELS[currentZoomLevel] || SCALE_LEVELS[5];

  const getContextName = (scale: ScaleDefinition) => {
    if (process === 'OOGENESIS') return scale.organOogenesis;
    if (process === 'SPERMATOGENESIS') return scale.organSpermatogenesis;
    return scale.organMitosisMeiosis;
  };

  return (
    <div className="bg-neutral-900/80 backdrop-blur-md border border-neutral-800 rounded-xl px-3 py-1.5 shadow-xl flex items-center justify-between gap-3 text-xs select-none">
      {/* Current Scale Metric Badge */}
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <span className="font-bold text-neutral-100 text-[11px] uppercase tracking-wider">
          Level {activeLevel.level}: {getContextName(activeLevel)}
        </span>
        <span className="font-mono text-cyan-400 text-[10px] bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">
          {activeLevel.dimension}
        </span>
      </div>

      {/* Mini Breadcrumb Slider / Quick Jump */}
      <div className="hidden sm:flex items-center gap-1 font-mono text-[10px]">
        {SCALE_LEVELS.map((s) => {
          const isSelected = s.level === currentZoomLevel;
          return (
            <button
              key={s.level}
              onClick={() => onSelectZoomLevel(s.level)}
              className={`w-5 h-5 rounded flex items-center justify-center transition ${
                isSelected
                  ? 'bg-cyan-500 text-neutral-950 font-bold shadow'
                  : 'text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800'
              }`}
              title={`Zoom to L${s.level}: ${getContextName(s)} (${s.dimension})`}
            >
              {s.level}
            </button>
          );
        })}
      </div>
    </div>
  );
};
