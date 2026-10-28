'use client';

/**
 * EVIDENCE PROVENANCE & SCIENTIFIC REGISTRY DRAWER
 * 
 * Provides transparent scientific accountability:
 * - Claim confidence tagging (CONFIRMED | STRONGLY_SUPPORTED | ACTIVE_RESEARCH_AREA | SIMPLIFIED_MODEL)
 * - Species derivation disclosure (HUMAN_DIRECT | MOUSE_DERIVED | OTHER_MODEL_ORGANISM)
 * - Peer-reviewed citations with DOIs / PubMed primary literature
 */

import React, { useState } from 'react';
import { EVIDENCE_PROVENANCE_REGISTRY } from '../core/educationalMetadata.ts';
import type { EvidenceConfidence, SpeciesDerivation, EvidenceProvenanceRecord } from '../core/types.ts';
import { IconBookmark } from '@/components/icons/AppIcons';

interface EvidenceProvenanceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EvidenceProvenanceDrawer: React.FC<EvidenceProvenanceDrawerProps> = ({
  isOpen,
  onClose
}) => {
  const [filterConfidence, setFilterConfidence] = useState<string>('ALL');
  const [filterSpecies, setFilterSpecies] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  if (!isOpen) return null;

  const filteredRecords = Object.values(EVIDENCE_PROVENANCE_REGISTRY).filter((rec: EvidenceProvenanceRecord) => {
    if (filterConfidence !== 'ALL' && rec.confidence !== filterConfidence) return false;
    if (filterSpecies !== 'ALL' && rec.species !== filterSpecies) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        rec.topic.toLowerCase().includes(q) ||
        rec.description.toLowerCase().includes(q) ||
        rec.citation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getConfidenceBadge = (confidence: EvidenceConfidence) => {
    switch (confidence) {
      case 'CONFIRMED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">CONFIRMED</span>;
      case 'STRONGLY_SUPPORTED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">STRONGLY SUPPORTED</span>;
      case 'ACTIVE_RESEARCH_AREA':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">ACTIVE RESEARCH</span>;
      case 'SIMPLIFIED_MODEL':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">SIMPLIFIED MODEL</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-800 text-neutral-400">UNKNOWN</span>;
    }
  };

  const getSpeciesBadge = (species: SpeciesDerivation) => {
    switch (species) {
      case 'HUMAN_DIRECT':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">HUMAN DIRECT</span>;
      case 'MOUSE_DERIVED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">MOUSE MODEL</span>;
      case 'OTHER_MODEL_ORGANISM':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30">OTHER MODEL</span>;
      case 'GENERALIZED_EUKARYOTIC':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-800 text-neutral-300 border border-neutral-700">GENERAL EUKARYOTIC</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-neutral-950/80 backdrop-blur-md">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-neutral-200">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <IconBookmark className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                Scientific Evidence Provenance Registry
              </h2>
              <p className="text-xs text-neutral-400">
                Transparent attribution of human clinical data, model organism extrapolation, and peer-reviewed literature
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition"
            aria-label="Close Evidence Drawer"
          >
            ✕
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 bg-neutral-950/50 border-b border-neutral-800/80 flex flex-wrap items-center gap-3 text-xs">
          <input
            type="text"
            placeholder="Search claims, topics, or authors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 min-w-[200px] bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-1.5 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-cyan-500"
          />

          <select
            value={filterConfidence}
            onChange={(e) => setFilterConfidence(e.target.value)}
            className="bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-1.5 text-xs text-neutral-300 focus:outline-none"
          >
            <option value="ALL">All Confidence Levels</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="STRONGLY_SUPPORTED">Strongly Supported</option>
            <option value="ACTIVE_RESEARCH_AREA">Active Research Area</option>
            <option value="SIMPLIFIED_MODEL">Simplified Model</option>
          </select>

          <select
            value={filterSpecies}
            onChange={(e) => setFilterSpecies(e.target.value)}
            className="bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-1.5 text-xs text-neutral-300 focus:outline-none"
          >
            <option value="ALL">All Organisms</option>
            <option value="HUMAN_DIRECT">Human Direct</option>
            <option value="MOUSE_DERIVED">Mouse Derived</option>
            <option value="OTHER_MODEL_ORGANISM">Other Model Organism</option>
            <option value="GENERALIZED_EUKARYOTIC">Generalized Eukaryotic</option>
          </select>
        </div>

        {/* Records List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 divide-y divide-neutral-800/50">
          {filteredRecords.length === 0 ? (
            <div className="py-12 text-center text-neutral-500 text-sm">
              No matching evidence records found.
            </div>
          ) : (
            filteredRecords.map((record) => (
              <div key={record.claimId} className="pt-3 first:pt-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-cyan-300">
                    {record.topic}
                  </h3>
                  <div className="flex items-center space-x-2">
                    {getSpeciesBadge(record.species)}
                    {getConfidenceBadge(record.confidence)}
                  </div>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed">
                  {record.description}
                </p>

                <div className="text-[11px] font-mono text-neutral-400 bg-neutral-950/70 p-2 rounded-lg border border-neutral-800">
                  <span className="text-neutral-500 font-bold mr-1.5">Citation:</span>
                  {record.citation}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400">
          <span>Displaying {filteredRecords.length} authoritative scientific records</span>
          <span className="text-neutral-500">Source: Antigravity Canonical Biology Spec</span>
        </div>
      </div>
    </div>
  );
};
