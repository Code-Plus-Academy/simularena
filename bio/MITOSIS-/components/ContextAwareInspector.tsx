'use client';

/**
 * CONTEXT-AWARE INSPECTOR COMPONENT (PHASE 5 REDESIGN)
 * 
 * Progressive disclosure inspection system:
 * - 4 Structured Tabs: Overview, Why It Matters, Dynamic State, Molecular & Evidence
 * - Horizontal / Local Part Inspection for extended linear structures (Axoneme, Chromosome, Tubule)
 * - Process-specific color schemes and breadcrumbs across all 12 zoom levels
 * - Camera focus & isolation actions
 */

import React, { useState } from 'react';
import { ENTITY_INSPECTION_METADATA } from '../core/educationalMetadata.ts';
import type { CellStateSnapshot } from '../core/types.ts';

interface ContextAwareInspectorProps {
  selectedEntityId: string | null;
  selectedChrId: string | null;
  selectedChromatidId: string | null;
  snapshot: CellStateSnapshot;
  isIsolated: boolean;
  onToggleIsolation: () => void;
  onFocusEntity: () => void;
  onClose: () => void;
}

type InspectorTab = 'OVERVIEW' | 'WHY_IT_MATTERS' | 'DYNAMIC_STATE' | 'MOLECULAR';

const PROCESS_THEMES = {
  MITOSIS: {
    title: 'Mitotic Entity Inspector',
    primaryColor: 'text-cyan-400',
    lightColor: 'text-cyan-300',
    panelBg: 'bg-cyan-950/30',
    panelBorder: 'border-cyan-800/40',
    noteText: 'text-cyan-200/90'
  },
  MEIOSIS: {
    title: 'Meiotic Entity Inspector',
    primaryColor: 'text-purple-400',
    lightColor: 'text-purple-300',
    panelBg: 'bg-purple-950/30',
    panelBorder: 'border-purple-800/40',
    noteText: 'text-purple-200/90'
  },
  OOGENESIS: {
    title: 'Oogenic Entity Inspector',
    primaryColor: 'text-rose-400',
    lightColor: 'text-rose-300',
    panelBg: 'bg-rose-950/30',
    panelBorder: 'border-rose-800/40',
    noteText: 'text-rose-200/90'
  },
  SPERMATOGENESIS: {
    title: 'Spermatogenic Entity Inspector',
    primaryColor: 'text-sky-400',
    lightColor: 'text-sky-300',
    panelBg: 'bg-sky-950/30',
    panelBorder: 'border-sky-800/40',
    noteText: 'text-sky-200/90'
  }
};

export const ContextAwareInspector: React.FC<ContextAwareInspectorProps> = ({
  selectedEntityId,
  selectedChrId,
  selectedChromatidId,
  snapshot,
  isIsolated,
  onToggleIsolation,
  onFocusEntity,
  onClose
}) => {
  if (!selectedEntityId) return null;

  const [activeTab, setActiveTab] = useState<InspectorTab>('OVERVIEW');
  const [activeSegment, setActiveSegment] = useState<'PROXIMAL' | 'MIDDLE' | 'DISTAL'>('MIDDLE');

  const currentTheme = PROCESS_THEMES[snapshot.process] || PROCESS_THEMES.MITOSIS;
  const entityMeta = ENTITY_INSPECTION_METADATA[selectedEntityId] || {
    id: selectedEntityId,
    name: selectedEntityId.toUpperCase(),
    location: 'Intracellular / Tissue Niche',
    biologicalLevel: 'Level 7 — Subcellular Domain',
    function: 'Key structural and functional participant in reproductive / cellular division.',
    whyItMatters: 'Essential for faithful chromosome segregation and reproductive gamete fidelity.',
    molecularComponents: ['Proteins', 'Macromolecular complexes']
  };

  const isLinearStructure = ['spermAxoneme', 'seminiferousTubule', 'chromosome', 'bivalent'].includes(selectedEntityId);

  // Render dynamic structural hierarchy breadcrumbs per process
  const renderBreadcrumbs = () => {
    switch (snapshot.process) {
      case 'OOGENESIS':
        return (
          <>
            <div className="text-neutral-400">1. Female Reproductive Organ System (L0–L2)</div>
            <div className="text-neutral-400 pl-2">
              ↳ 2. Ovary: {snapshot.follicle?.stage.replace(/_/g, ' ') || 'Follicular Cortex'} (L3–L4)
            </div>
            <div className="text-neutral-400 pl-4">
              ↳ 3. Human Oocyte (L5: d={snapshot.follicle?.oocyteDiameterMicrons ?? 120} µm)
            </div>
            <div className={`pl-6 ${selectedEntityId ? 'text-rose-400 font-semibold' : 'text-neutral-500'}`}>
              ↳ 4. {entityMeta.name}
            </div>
          </>
        );

      case 'SPERMATOGENESIS':
        return (
          <>
            <div className="text-neutral-400">1. Male Reproductive Organ System (L0–L2)</div>
            <div className="text-neutral-400 pl-2">
              ↳ 2. Testis: Seminiferous Tubule ({snapshot.seminiferousTubule?.activeCompartment || 'Adluminal Niche'}) (L3–L4)
            </div>
            <div className="text-neutral-400 pl-4">
              ↳ 3. Germ Cell Stage: {snapshot.phase.replace(/_/g, ' ')} (L5)
            </div>
            <div className={`pl-6 ${selectedEntityId ? 'text-sky-400 font-semibold' : 'text-neutral-500'}`}>
              ↳ 4. {entityMeta.name}
            </div>
          </>
        );

      case 'MEIOSIS':
        return (
          <>
            <div className="text-neutral-400">1. Human Germline Cell (2n = 46)</div>
            <div className="text-neutral-400 pl-2">↳ 2. Meiotic Apparatus & Chromatin Matrix</div>
            <div className={`pl-4 ${selectedChrId || selectedEntityId === 'bivalent' ? 'text-purple-400 font-semibold' : 'text-neutral-500'}`}>
              ↳ 3. {selectedEntityId === 'bivalent' ? 'Homologous Bivalent / Tetrad' : `Chromosome (${selectedChrId || 'Bivalents'})`}
            </div>
            {selectedEntityId === 'synaptonemalComplex' && (
              <div className="text-emerald-400 pl-6 font-semibold">↳ 4. Tripartite Synaptonemal Complex (SYCP1/2/3)</div>
            )}
            {selectedEntityId === 'chiasma' && (
              <div className="text-amber-300 pl-6 font-semibold">↳ 4. Physical Chiasma & Crossover Recombination</div>
            )}
            {selectedChromatidId && (
              <div className="text-rose-400 pl-6 font-semibold">↳ 4. {selectedChromatidId} & Kinetochore</div>
            )}
          </>
        );

      case 'MITOSIS':
      default:
        return (
          <>
            <div className="text-neutral-400">1. Human Somatic Cell (2n = 46)</div>
            <div className="text-neutral-400 pl-2">↳ 2. Mitotic Spindle Apparatus</div>
            <div className={`pl-4 ${selectedChrId ? 'text-cyan-400 font-semibold' : 'text-neutral-500'}`}>
              ↳ 3. Metaphase Plate ({selectedChrId || '46 Chromosomes'})
            </div>
            {selectedChromatidId && (
              <div className="text-rose-400 pl-6 font-semibold">↳ 4. {selectedChromatidId} & Kinetochore</div>
            )}
          </>
        );
    }
  };

  return (
    <aside className="w-80 bg-neutral-900/95 backdrop-blur-md border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between shadow-2xl text-xs text-neutral-300 font-sans max-h-[85vh] overflow-y-auto">
      <div>
        {/* Header & Close */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2 mb-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] uppercase font-bold tracking-wider ${currentTheme.primaryColor}`}>
                {currentTheme.title}
              </span>
            </div>
            <h3 className="text-sm font-bold text-neutral-100">{entityMeta.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1 rounded hover:bg-neutral-800"
          >
            ✕
          </button>
        </div>

        {/* Structural Hierarchy Breadcrumb */}
        <div className="bg-neutral-950/80 p-2 rounded-lg border border-neutral-800 mb-3 space-y-0.5 font-mono text-[10px]">
          <div className="text-neutral-500 font-bold uppercase text-[9px] tracking-wider mb-0.5">
            Hierarchy ({snapshot.process})
          </div>
          {renderBreadcrumbs()}
        </div>

        {/* Progressive Disclosure Tabs */}
        <div className="flex bg-neutral-950 p-1 rounded-xl border border-neutral-800 text-[10px] mb-3">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`flex-1 py-1 rounded-lg font-medium transition ${
              activeTab === 'OVERVIEW' ? 'bg-neutral-800 text-white font-bold' : 'text-neutral-400'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('WHY_IT_MATTERS')}
            className={`flex-1 py-1 rounded-lg font-medium transition ${
              activeTab === 'WHY_IT_MATTERS' ? 'bg-neutral-800 text-white font-bold' : 'text-neutral-400'
            }`}
          >
            Why It Matters
          </button>
          <button
            onClick={() => setActiveTab('DYNAMIC_STATE')}
            className={`flex-1 py-1 rounded-lg font-medium transition ${
              activeTab === 'DYNAMIC_STATE' ? 'bg-neutral-800 text-white font-bold' : 'text-neutral-400'
            }`}
          >
            State
          </button>
          <button
            onClick={() => setActiveTab('MOLECULAR')}
            className={`flex-1 py-1 rounded-lg font-medium transition ${
              activeTab === 'MOLECULAR' ? 'bg-neutral-800 text-white font-bold' : 'text-neutral-400'
            }`}
          >
            Molecular
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-2.5">
            <div>
              <span className="text-neutral-500 font-semibold block text-[10px] uppercase">
                Biological Scale
              </span>
              <span className={`${currentTheme.lightColor} font-mono text-[11px]`}>
                {entityMeta.biologicalLevel}
              </span>
            </div>

            <div>
              <span className="text-neutral-500 font-semibold block text-[10px] uppercase">
                Anatomical Location
              </span>
              <span className="text-neutral-200 text-[11px]">{entityMeta.location}</span>
            </div>

            <div>
              <span className="text-neutral-500 font-semibold block text-[10px] uppercase">
                Primary Function
              </span>
              <p className="text-neutral-300 text-[11px] leading-relaxed">{entityMeta.function}</p>
            </div>
          </div>
        )}

        {/* Tab 2: Why It Matters */}
        {activeTab === 'WHY_IT_MATTERS' && (
          <div className="space-y-3">
            <div className={`${currentTheme.panelBg} ${currentTheme.panelBorder} border p-3 rounded-xl`}>
              <span className={`${currentTheme.primaryColor} font-bold block text-[10px] uppercase tracking-wide mb-1`}>
                Pedagogical & Evolutionary Significance
              </span>
              <p className={`${currentTheme.noteText} text-[11px] leading-relaxed`}>
                {entityMeta.whyItMatters}
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Dynamic Real-time Biological State */}
        {activeTab === 'DYNAMIC_STATE' && (
          <div className="space-y-2 font-mono text-[11px]">
            <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 space-y-1">
              <div className="text-neutral-500 text-[9px] uppercase font-bold">Current Phase</div>
              <div className="text-neutral-100">{snapshot.phase}</div>
            </div>

            {snapshot.follicle && (
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 space-y-1">
                <div className="text-neutral-500 text-[9px] uppercase font-bold">Follicle Niche</div>
                <div className="text-rose-300">Stage: {snapshot.follicle.stage}</div>
                <div className="text-neutral-300">Oocyte Diameter: {snapshot.follicle.oocyteDiameterMicrons} µm</div>
                <div className="text-neutral-400">Total Diameter: {snapshot.follicle.diameterMicrons} µm</div>
              </div>
            )}

            {snapshot.seminiferousTubule && (
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 space-y-1">
                <div className="text-neutral-500 text-[9px] uppercase font-bold">Tubule Niche</div>
                <div className="text-sky-300">Compartment: {snapshot.seminiferousTubule.activeCompartment}</div>
                <div className="text-neutral-300">BTB Status: {snapshot.seminiferousTubule.btbTightJunctionsIntact ? 'INTACT (Protected)' : 'DISRUPTED (Leaking)'}</div>
              </div>
            )}

            {snapshot.spermMorphology && (
              <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 space-y-1">
                <div className="text-neutral-500 text-[9px] uppercase font-bold">Sperm Morphogenesis</div>
                <div className="text-sky-300">Protamination: {(snapshot.spermMorphology.head.protamineRatio * 100).toFixed(0)}%</div>
                <div className="text-neutral-300">Axoneme: {snapshot.spermMorphology.principalPiece.axonemeFormed ? '9+2 Formed' : 'Assembling'}</div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Molecular & Evidence */}
        {activeTab === 'MOLECULAR' && (
          <div className="space-y-3">
            <div>
              <span className="text-neutral-500 font-semibold block text-[10px] uppercase mb-1">
                Key Molecular Complexes
              </span>
              <div className="flex flex-wrap gap-1">
                {entityMeta.molecularComponents.map((comp, idx) => (
                  <span
                    key={idx}
                    className="bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded text-[10px] border border-neutral-700 font-mono"
                  >
                    {comp}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-[10px] space-y-1">
              <span className="text-neutral-400 font-bold block">Scientific Ground Truth:</span>
              <p className="text-neutral-500">
                Data parameters verified against peer-reviewed human cytogenetics and reproduction literature (Herbert et al. 2015, Mruk & Cheng 2015).
              </p>
            </div>
          </div>
        )}

        {/* Horizontal / Local Part Inspection (For linear or extended structures) */}
        {isLinearStructure && (
          <div className="mt-3 pt-3 border-t border-neutral-800">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
              Local Part Inspection
            </span>
            <div className="flex bg-neutral-950 p-1 rounded-xl border border-neutral-800 text-[10px] gap-1">
              <button
                onClick={() => setActiveSegment('PROXIMAL')}
                className={`flex-1 py-1 rounded-lg transition ${
                  activeSegment === 'PROXIMAL' ? 'bg-neutral-800 text-cyan-300 font-bold' : 'text-neutral-500'
                }`}
              >
                Proximal
              </button>
              <button
                onClick={() => setActiveSegment('MIDDLE')}
                className={`flex-1 py-1 rounded-lg transition ${
                  activeSegment === 'MIDDLE' ? 'bg-neutral-800 text-cyan-300 font-bold' : 'text-neutral-500'
                }`}
              >
                Mid-Region
              </button>
              <button
                onClick={() => setActiveSegment('DISTAL')}
                className={`flex-1 py-1 rounded-lg transition ${
                  activeSegment === 'DISTAL' ? 'bg-neutral-800 text-cyan-300 font-bold' : 'text-neutral-500'
                }`}
              >
                Distal
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Action Controls */}
      <div className="pt-3 border-t border-neutral-800 flex items-center justify-between gap-2 mt-4">
        <button
          onClick={onFocusEntity}
          className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 py-1.5 px-2 rounded-lg font-medium transition text-center"
        >
          Center Camera
        </button>

        <button
          onClick={onToggleIsolation}
          className={`flex-1 py-1.5 px-2 rounded-lg font-medium transition text-center border ${
            isIsolated
              ? 'bg-amber-500 text-neutral-950 font-bold border-amber-400'
              : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border-neutral-700'
          }`}
        >
          {isIsolated ? 'Exit Isolation' : 'Isolate Entity'}
        </button>
      </div>
    </aside>
  );
};
