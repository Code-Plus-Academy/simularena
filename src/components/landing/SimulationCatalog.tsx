'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SIMULATION_CATALOG, type SimulationItem, type SubjectCategory } from './simulationData';
import { IconSearch, IconHeart, IconBookmark, IconConstruction } from '../icons/AppIcons';

interface SimulationCatalogProps {
  activeCategory: SubjectCategory;
  searchQuery: string;
  selectedDifficulty: string;
}

export const SimulationCatalog: React.FC<SimulationCatalogProps> = ({
  activeCategory,
  searchQuery,
  selectedDifficulty,
}) => {
  // Local interaction state for Instagram-style like & save buttons
  const [likedSims, setLikedSims] = useState<Record<string, boolean>>({});
  const [savedSims, setSavedSims] = useState<Record<string, boolean>>({});
  const [activeModalSim, setActiveModalSim] = useState<SimulationItem | null>(null);

  const toggleLike = (id: string) => {
    setLikedSims(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSave = (id: string) => {
    setSavedSims(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Filter simulations based on category, search, and difficulty
  const filteredSimulations = SIMULATION_CATALOG.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.highlights.some((h) => h.toLowerCase().includes(searchQuery.toLowerCase())) ||
      item.targetExams.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = selectedDifficulty === 'ALL' || item.difficulty === selectedDifficulty;

    return matchesCategory && matchesSearch && matchesDifficulty;
  });

  return (
    <section id="catalog" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {filteredSimulations.length === 0 ? (
        <div className="w-full py-20 text-center rounded-2xl border border-dashed border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark">
          <div className="flex justify-center mb-3 text-neutral-400">
            <IconSearch className="w-8 h-8" />
          </div>
          <div className="font-mono text-sm font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
            No simulations match your current filters.
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Try adjusting your search query, difficulty tier, or selecting &ldquo;All Disciplines&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          {filteredSimulations.map((sim: SimulationItem) => {
            const isLiked = !!likedSims[sim.id];
            const isSaved = !!savedSims[sim.id];

            return (
              <article
                key={sim.id}
                id={sim.id}
                className="group flex flex-col justify-between rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 hover:border-neutral-400 dark:hover:border-neutral-600"
              >
                <div>
                  {/* YouTube/Instagram Style Video/Simulation Preview Thumbnail Box */}
                  <div className="relative w-full aspect-video sm:h-56 bg-neutral-900 overflow-hidden select-none">
                    {/* SVG Technical Visual Diagram (Simulation Artwork Backdrop) */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-85 group-hover:scale-105 transition-transform duration-500">
                      {/* Solar Cell PV Specific Diagram */}
                      {sim.id === 'solar-cell-photovoltaic-3d' && (
                        <svg className="w-full h-full p-5 text-amber-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#0c1322" />
                          {/* Sun in top corner emitting photons */}
                          <circle cx="60" cy="40" r="22" fill="#fbbf24" opacity="0.9" />
                          <path d="M 60 70 L 60 85 M 85 55 L 100 65 M 35 55 L 20 65" stroke="#f59e0b" strokeWidth="2.5" />
                          {/* Wavy photon rays */}
                          <path d="M 70 55 Q 110 70, 150 95 T 230 115" stroke="#fde047" strokeWidth="2" strokeDasharray="3 3" />
                          <path d="M 80 40 Q 140 60, 200 95 T 320 115" stroke="#fde047" strokeWidth="2" strokeDasharray="3 3" />
                          {/* Semiconductor Silicon Wafer Layers */}
                          <rect x="70" y="115" width="280" height="15" rx="2" fill="#38bdf8" fillOpacity="0.4" stroke="#0284c7" strokeWidth="1.5" />
                          <text x="75" y="126" fill="#bae6fd" fontSize="9" fontFamily="monospace">n-type Emitter (Si:P)</text>
                          {/* Depletion Region */}
                          <rect x="70" y="130" width="280" height="12" fill="#e0e7ff" fillOpacity="0.2" stroke="#6366f1" strokeWidth="1" strokeDasharray="2 2" />
                          <text x="170" y="139" fill="#c7d2fe" fontSize="8" fontFamily="monospace">Depletion E-Field →</text>
                          {/* p-type Base */}
                          <rect x="70" y="142" width="280" height="35" rx="2" fill="#1e3a8a" fillOpacity="0.7" stroke="#1d4ed8" strokeWidth="1.5" />
                          <text x="75" y="162" fill="#93c5fd" fontSize="9" fontFamily="monospace">p-type Base (Si:B)</text>
                          {/* Electron and Hole pairs */}
                          <circle cx="160" cy="122" r="4" fill="#38bdf8" />
                          <circle cx="160" cy="155" r="4" fill="#f43f5e" />
                          <path d="M 160 135 L 160 125" stroke="#38bdf8" strokeWidth="1.5" markerEnd="url(#arrow)" />
                          <path d="M 160 142 L 160 152" stroke="#f43f5e" strokeWidth="1.5" />
                          {/* External Load & Current Flow */}
                          <path d="M 110 115 L 110 90 L 310 90 L 310 177 L 270 177" stroke="#f59e0b" strokeWidth="2" fill="none" />
                          <circle cx="210" cy="90" r="6" fill="#fef08a" stroke="#d97706" strokeWidth="1.2" />
                          <path d="M 210 86 L 210 94 M 206 90 L 214 90" stroke="#d97706" strokeWidth="1" strokeLinecap="round" />
                        </svg>
                      )}

                      {/* Nuclear Power Plant Diagram */}
                      {sim.id === 'nuclear-power-plant-3d' && (
                        <svg className="w-full h-full p-5 text-violet-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#0d1117" />
                          {/* Reactor Pressure Vessel */}
                          <rect x="50" y="60" width="70" height="110" rx="10" stroke="#8b5cf6" strokeWidth="3" fill="#1e1b4b" fillOpacity="0.8" />
                          <line x1="65" y1="75" x2="65" y2="150" stroke="#f43f5e" strokeWidth="4" />
                          <line x1="85" y1="75" x2="85" y2="150" stroke="#f43f5e" strokeWidth="4" />
                          <line x1="105" y1="75" x2="105" y2="150" stroke="#f43f5e" strokeWidth="4" />
                          {/* Cadmium Control Rods */}
                          <rect x="60" y="45" width="10" height="35" fill="#38bdf8" />
                          <rect x="80" y="45" width="10" height="35" fill="#38bdf8" />
                          <rect x="100" y="45" width="10" height="35" fill="#38bdf8" />
                          {/* Primary loop pipes */}
                          <path d="M 120 85 L 160 85 L 160 145 L 120 145" stroke="#ef4444" strokeWidth="4" fill="none" />
                          {/* Steam Generator */}
                          <rect x="150" y="70" width="60" height="95" rx="8" stroke="#3b82f6" strokeWidth="2.5" fill="#172554" />
                          {/* Steam pipe to turbine */}
                          <path d="M 180 70 L 180 50 L 250 50 L 250 75" stroke="#93c5fd" strokeWidth="3" strokeDasharray="3 3" fill="none" />
                          {/* Steam Turbine */}
                          <polygon points="240,75 275,65 275,105 240,95" stroke="#fbbf24" strokeWidth="2" fill="#78350f" />
                          {/* Generator */}
                          <rect x="280" y="70" width="40" height="30" rx="4" stroke="#10b981" strokeWidth="2" fill="#064e3b" />
                          <text x="288" y="88" fill="#6ee7b7" fontSize="9" fontFamily="monospace">GEN</text>
                          {/* Cooling Tower Condenser */}
                          <path d="M 330 150 C 340 120, 345 80, 375 75 L 385 150 Z" stroke="#64748b" strokeWidth="2" fill="#334155" fillOpacity="0.5" />
                        </svg>
                      )}

                      {/* Hydroelectric Dam Diagram */}
                      {sim.id === 'hydroelectric-power-plant-3d' && (
                        <svg className="w-full h-full p-5 text-cyan-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#09131d" />
                          {/* Water Reservoir */}
                          <path d="M 30 50 L 130 50 L 130 180 L 30 180 Z" fill="#0284c7" fillOpacity="0.4" />
                          <path d="M 30 50 Q 80 46, 130 50" stroke="#38bdf8" strokeWidth="2.5" />
                          {/* Concrete Dam Wall */}
                          <polygon points="130,40 170,180 130,180" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
                          {/* Penstock Pipe */}
                          <path d="M 130 110 L 220 160" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
                          <path d="M 130 110 L 220 160" stroke="#0284c7" strokeWidth="4" strokeDasharray="6 3" strokeLinecap="round" />
                          {/* Water Turbine & Generator Powerhouse */}
                          <rect x="220" y="145" width="55" height="40" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
                          <circle cx="245" cy="165" r="12" stroke="#f59e0b" strokeWidth="2.5" fill="#78350f" />
                          <line x1="245" y1="145" x2="245" y2="125" stroke="#f59e0b" strokeWidth="3" />
                          <rect x="235" y="110" width="20" height="15" fill="#10b981" />
                          <text x="238" y="122" fill="#ecfdf5" fontSize="8" fontWeight="bold">G</text>
                          {/* Transmission Tower */}
                          <path d="M 300 70 L 320 140 M 340 70 L 320 140 M 305 90 L 335 90 M 300 115 L 340 115" stroke="#94a3b8" strokeWidth="2" />
                          {/* Power Lines */}
                          <path d="M 255 115 Q 285 105, 310 90" stroke="#fbbf24" strokeWidth="2" fill="none" />
                        </svg>
                      )}

                      {/* Parts of Flower Diagram */}
                      {sim.id === 'parts-of-flower-3d' && (
                        <svg className="w-full h-full p-5 text-emerald-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#08140e" />
                          {/* Thalamus and Pedicel */}
                          <line x1="200" y1="180" x2="200" y2="210" stroke="#22c55e" strokeWidth="6" />
                          <ellipse cx="200" cy="180" rx="28" ry="10" fill="#15803d" />
                          {/* Calyx (Sepals) */}
                          <path d="M 175 180 Q 150 160, 140 185" stroke="#22c55e" strokeWidth="3" fill="#15803d" fillOpacity="0.6" />
                          <path d="M 225 180 Q 250 160, 260 185" stroke="#22c55e" strokeWidth="3" fill="#15803d" fillOpacity="0.6" />
                          {/* Petals (Corolla) */}
                          <path d="M 170 175 C 100 130, 110 50, 175 90 Z" fill="#f43f5e" fillOpacity="0.7" stroke="#e11d48" strokeWidth="2" />
                          <path d="M 230 175 C 300 130, 290 50, 225 90 Z" fill="#f43f5e" fillOpacity="0.7" stroke="#e11d48" strokeWidth="2" />
                          {/* Pistil (Ovary, Style, Stigma) */}
                          <ellipse cx="200" cy="155" rx="20" ry="24" fill="#86efac" fillOpacity="0.5" stroke="#16a34a" strokeWidth="2" />
                          <line x1="200" y1="131" x2="200" y2="70" stroke="#22c55e" strokeWidth="4" />
                          <ellipse cx="200" cy="68" rx="10" ry="5" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
                          {/* Stamens (Anther & Filament) */}
                          <path d="M 180 160 Q 160 110, 165 75" stroke="#fef08a" strokeWidth="2" fill="none" />
                          <rect x="157" y="66" width="16" height="12" rx="3" fill="#eab308" stroke="#ca8a04" strokeWidth="1.5" />
                          <path d="M 220 160 Q 240 110, 235 75" stroke="#fef08a" strokeWidth="2" fill="none" />
                          <rect x="227" y="66" width="16" height="12" rx="3" fill="#eab308" stroke="#ca8a04" strokeWidth="1.5" />
                        </svg>
                      )}

                      {/* Double Fertilization Diagram */}
                      {sim.id === 'double-fertilization-3d' && (
                        <svg className="w-full h-full p-5 text-pink-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#140a12" />
                          {/* Ovule & Embryo Sac (7-celled, 8-nucleate) */}
                          <ellipse cx="200" cy="110" rx="90" ry="70" stroke="#f472b6" strokeWidth="2" fill="#831843" fillOpacity="0.2" />
                          {/* Antipodal Cells (3) */}
                          <circle cx="160" cy="80" r="8" fill="#fda4af" />
                          <circle cx="200" cy="70" r="8" fill="#fda4af" />
                          <circle cx="240" cy="80" r="8" fill="#fda4af" />
                          {/* Central Cell (Diploid 2 Polar Nuclei for Triple Fusion) */}
                          <circle cx="192" cy="110" r="7" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
                          <circle cx="208" cy="110" r="7" fill="#fbbf24" stroke="#d97706" strokeWidth="1.5" />
                          {/* Egg Apparatus (Egg + 2 Synergids with Filiform Apparatus) */}
                          <circle cx="178" cy="145" r="9" fill="#93c5fd" />
                          <circle cx="200" cy="150" r="11" fill="#ec4899" stroke="#db2777" strokeWidth="2" />
                          <circle cx="222" cy="145" r="9" fill="#93c5fd" />
                          {/* Pollen Tube Entering via Micropyle with 2 Male Gametes */}
                          <path d="M 200 215 L 200 162" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
                          <circle cx="200" cy="175" r="4" fill="#38bdf8" />
                          <circle cx="200" cy="190" r="4" fill="#38bdf8" />
                          <text x="215" y="185" fill="#fde047" fontSize="9" fontFamily="monospace">2 Male Gametes</text>
                        </svg>
                      )}

                      {/* Multiple Fission Diagram */}
                      {sim.id === 'multiple-fission-3d' && (
                        <svg className="w-full h-full p-5 text-lime-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#0b140b" />
                          {/* 3-Layered Chitin Cyst Wall */}
                          <circle cx="200" cy="110" r="80" stroke="#84cc16" strokeWidth="3" strokeDasharray="5 3" fill="#14532d" fillOpacity="0.25" />
                          <circle cx="200" cy="110" r="74" stroke="#65a30d" strokeWidth="2" fill="none" />
                          <circle cx="200" cy="110" r="68" stroke="#4d7c0f" strokeWidth="1.5" fill="#1e293b" fillOpacity="0.5" />
                          {/* Multiple Daughter Nuclei (Amoebulae / Merozoites) */}
                          <circle cx="170" cy="90" r="10" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <circle cx="200" cy="80" r="9" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <circle cx="230" cy="90" r="10" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <circle cx="160" cy="120" r="9" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <circle cx="190" cy="115" r="10" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
                          <circle cx="215" cy="120" r="9" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <circle cx="240" cy="120" r="9" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <circle cx="175" cy="145" r="10" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <circle cx="205" cy="145" r="9" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <circle cx="228" cy="140" r="8" fill="#a3e635" stroke="#4d7c0f" strokeWidth="1.5" />
                          <text x="210" y="185" fill="#bef264" fontSize="9" fontFamily="monospace">Simultaneous Cleavage</text>
                        </svg>
                      )}

                      {/* Male Reproductive System Diagram */}
                      {sim.id === 'human-male-reproductive-3d' && (
                        <svg className="w-full h-full p-5 text-sky-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#09131e" />
                          {/* Scrotum & Testis */}
                          <ellipse cx="140" cy="150" rx="35" ry="45" stroke="#38bdf8" strokeWidth="2" fill="#0c4a6e" fillOpacity="0.4" />
                          <ellipse cx="140" cy="150" rx="22" ry="30" fill="#0284c7" fillOpacity="0.6" stroke="#0369a1" strokeWidth="1.5" />
                          {/* Epididymis Caput, Corpus, Cauda */}
                          <path d="M 125 125 C 115 140, 115 165, 130 180" stroke="#f59e0b" strokeWidth="4" fill="none" />
                          {/* Vas Deferens Ascending */}
                          <path d="M 130 180 C 105 180, 100 100, 160 80 L 250 80" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
                          {/* Seminal Vesicles */}
                          <circle cx="250" cy="80" r="10" fill="#a855f7" stroke="#9333ea" strokeWidth="2" />
                          {/* Prostate Gland */}
                          <circle cx="260" cy="100" r="14" fill="#ec4899" stroke="#db2777" strokeWidth="2" />
                          {/* Urethra & Penis */}
                          <path d="M 260 114 L 260 170" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
                          <text x="180" y="170" fill="#7dd3fc" fontSize="9" fontFamily="monospace">Vas Deferens →</text>
                        </svg>
                      )}

                      {/* Fallback Physics Diagram */}
                      {sim.category === 'physics' && !['solar-cell-photovoltaic-3d', 'nuclear-power-plant-3d', 'hydroelectric-power-plant-3d'].includes(sim.id) && (
                        <svg className="w-full h-full p-6 text-amber-400" viewBox="0 0 400 220" fill="none">
                          <defs>
                            <linearGradient id={`grad-${sim.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.25" />
                              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.05" />
                            </linearGradient>
                          </defs>
                          <rect width="400" height="220" fill={`url(#grad-${sim.id})`} />
                          <path d="M 60 40 C 140 100, 260 100, 340 40" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" />
                          <path d="M 60 110 C 140 110, 260 110, 340 110" stroke="#06b6d4" strokeWidth="2.5" />
                          <path d="M 60 180 C 140 120, 260 120, 340 180" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" />
                          <rect x="160" y="60" width="80" height="100" rx="6" stroke="#fbbf24" strokeWidth="3" fill="#111827" fillOpacity="0.8" transform="rotate(15 200 110)" />
                          <path d="M 30 110 Q 70 40, 110 110 T 190 110 T 270 110 T 350 110" stroke="#38bdf8" strokeWidth="3" fill="none" opacity="0.9" />
                        </svg>
                      )}

                      {/* Fallback Cellular Biology Diagram */}
                      {sim.category === 'biology' && !['parts-of-flower-3d', 'double-fertilization-3d', 'multiple-fission-3d'].includes(sim.id) && (
                        <svg className="w-full h-full p-6 text-cyan-400" viewBox="0 0 400 220" fill="none">
                          <defs>
                            <linearGradient id={`grad-bio-${sim.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.2" />
                              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.1" />
                            </linearGradient>
                          </defs>
                          <rect width="400" height="220" fill={`url(#grad-bio-${sim.id})`} />
                          <ellipse cx="200" cy="110" rx="140" ry="85" stroke="#06b6d4" strokeWidth="2" strokeDasharray="6 4" />
                          <circle cx="90" cy="110" r="8" fill="#f43f5e" />
                          <circle cx="310" cy="110" r="8" fill="#f43f5e" />
                          <path d="M 90 110 L 200 65 M 90 110 L 200 95 M 90 110 L 200 125 M 90 110 L 200 155" stroke="#38bdf8" strokeWidth="1.5" opacity="0.6" />
                          <path d="M 310 110 L 200 65 M 310 110 L 200 95 M 310 110 L 200 125 M 310 110 L 200 155" stroke="#38bdf8" strokeWidth="1.5" opacity="0.6" />
                          <g transform="translate(190, 70)">
                            <path d="M0,0 L20,30 M20,0 L0,30" stroke="#a855f7" strokeWidth="5" strokeLinecap="round" />
                            <circle cx="10" cy="15" r="4" fill="#fbbf24" />
                          </g>
                          <g transform="translate(190, 120)">
                            <path d="M0,0 L20,30 M20,0 L0,30" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" />
                            <circle cx="10" cy="15" r="4" fill="#fbbf24" />
                          </g>
                        </svg>
                      )}

                      {/* Fallback Reproduction Diagram */}
                      {sim.category === 'reproduction' && sim.id !== 'human-male-reproductive-3d' && (
                        <svg className="w-full h-full p-6 text-fuchsia-400" viewBox="0 0 400 220" fill="none">
                          <defs>
                            <radialGradient id={`rad-${sim.id}`} cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor="#ec4899" stopOpacity="0.3" />
                              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
                            </radialGradient>
                          </defs>
                          <rect width="400" height="220" fill={`url(#rad-${sim.id})`} />
                          <circle cx="200" cy="110" r="75" stroke="#f472b6" strokeWidth="2.5" />
                          <circle cx="200" cy="110" r="35" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3 3" />
                          <circle cx="260" cy="80" r="14" stroke="#fbbf24" strokeWidth="2" fill="#fbbf24" fillOpacity="0.2" />
                          <path d="M 80 160 Q 120 110, 160 130 T 240 100" stroke="#38bdf8" strokeWidth="2" fill="none" />
                        </svg>
                      )}

                      {/* Fallback Chemistry Diagram */}
                      {sim.category === 'chemistry' && (
                        <svg className="w-full h-full p-6 text-emerald-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#0f172a" />
                          <path d="M 40 190 Q 120 20, 200 130 T 360 190" stroke="#10b981" strokeWidth="3" fill="none" />
                          <circle cx="120" cy="70" r="5" fill="#f59e0b" />
                          <circle cx="160" cy="95" r="4" fill="#06b6d4" />
                          <circle cx="220" cy="145" r="6" fill="#ec4899" />
                          <path d="M 40 190 L 360 190" stroke="#475569" strokeWidth="2" />
                          <path d="M 40 30 L 40 190" stroke="#475569" strokeWidth="2" />
                        </svg>
                      )}

                      {/* Fallback Mathematics Diagram */}
                      {sim.category === 'mathematics' && (
                        <svg className="w-full h-full p-6 text-violet-400" viewBox="0 0 400 220" fill="none">
                          <rect width="400" height="220" fill="#090d16" />
                          <circle cx="120" cy="110" r="50" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 4" />
                          <circle cx="155" cy="75" r="25" stroke="#06b6d4" strokeWidth="1.5" />
                          <line x1="120" y1="110" x2="155" y2="75" stroke="#a78bfa" strokeWidth="2" />
                          <line x1="155" y1="75" x2="175" y2="60" stroke="#38bdf8" strokeWidth="2" />
                          <path d="M 180 60 L 220 60 L 220 160 L 280 160 L 280 60 L 340 60 L 340 160" stroke="#f43f5e" strokeWidth="2.5" fill="none" />
                        </svg>
                      )}
                    </div>

                    {/* Top-Left Category Badge */}
                    <div className="absolute top-3 left-3 z-10">
                      <span className="px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md text-white font-mono text-[10px] font-bold tracking-wider uppercase border border-white/10">
                        {sim.categoryLabel}
                      </span>
                    </div>

                    {/* Top-Right Status Badge (EXPLICIT UNDER DEV FOR MITOSIS & MEIOSIS, COMING SOON FOR CURRICULUM MODULES) */}
                    <div className="absolute top-3 right-3 z-10">
                      {sim.isUnderDevelopment ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-black font-mono text-[11px] font-extrabold tracking-wider shadow-lg border border-amber-300 animate-pulse">
                          <IconConstruction className="w-3.5 h-3.5" />
                          <span>UNDER DEVELOPMENT</span>
                        </span>
                      ) : sim.badge === 'COMING SOON' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500 text-white font-mono text-[10px] font-bold tracking-wider shadow-md backdrop-blur-sm border border-cyan-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                          <span>COMING SOON</span>
                        </span>
                      ) : sim.isLive ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/90 text-white font-mono text-[10px] font-bold tracking-wider shadow-md backdrop-blur-sm">
                          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                          <span>LIVE 3D LAB</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-neutral-800/90 text-neutral-300 font-mono text-[10px] font-medium tracking-wider backdrop-blur-sm border border-neutral-700">
                          CATALOG SPEC
                        </span>
                      )}
                    </div>

                    {/* YouTube-Style Timestamp/Specs Pill (Bottom Right) */}
                    <div className="absolute bottom-3 right-3 z-10">
                      <span className="px-2 py-0.5 rounded bg-black/80 text-white font-mono text-[10px] font-semibold tracking-wide backdrop-blur-xs">
                        {sim.fpsBadge}
                      </span>
                    </div>

                    {/* YouTube/Instagram Hover Play Trigger */}
                    {sim.isLive && (
                      <Link
                        href={sim.route}
                        className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px]"
                      >
                        <div className="w-13 h-13 rounded-full bg-white/95 text-neutral-900 flex items-center justify-center shadow-xl transform scale-90 group-hover:scale-100 transition-transform duration-300 pl-0.5">
                          <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </Link>
                    )}
                  </div>

                  {/* YouTube & Instagram Creator Row */}
                  <div className="p-5 pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {/* Avatar */}
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-cyan-500 p-[1.5px] flex-shrink-0">
                        <div className="w-full h-full rounded-full bg-neutral-900 text-white font-mono text-[10px] font-bold flex items-center justify-center">
                          C+
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100">
                            Code+ Academy
                          </span>
                          <span className="text-blue-500 text-[10px]">✓</span>
                          <span className="text-neutral-400 dark:text-neutral-500 text-[10px]">•</span>
                          <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400">
                            {sim.difficulty}
                          </span>
                        </div>
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          {sim.views} • {sim.targetExams.split('•')[0]}
                        </span>
                      </div>
                    </div>

                    {/* Instagram-Style Social Reaction Icons */}
                    <div className="flex items-center gap-1">
                      {/* Like button */}
                      <button
                        onClick={() => toggleLike(sim.id)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                          isLiked ? 'text-rose-500' : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200'
                        }`}
                        title="Favorite this simulation"
                      >
                        <IconHeart className="w-4 h-4" filled={isLiked} />
                      </button>

                      {/* Bookmark button */}
                      <button
                        onClick={() => toggleSave(sim.id)}
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                          isSaved ? 'text-amber-500' : 'text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200'
                        }`}
                        title="Bookmark to study list"
                      >
                        <IconBookmark className="w-4 h-4" filled={isSaved} />
                      </button>
                    </div>
                  </div>

                  {/* Card Title & Content */}
                  <div className="p-5 pt-3">
                    <h3 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white tracking-tight leading-snug mb-1">
                      {sim.title}
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-normal mb-3 font-medium">
                      {sim.subtitle}
                    </p>

                    {/* Under Development Banner Notice */}
                    {sim.isUnderDevelopment && (
                      <div className="p-3 rounded-xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs mb-3.5 flex items-start gap-2.5">
                        <span className="text-base flex-shrink-0 mt-0.5">⚠️</span>
                        <div className="flex-1">
                          <strong className="font-semibold block mb-0.5 text-amber-800 dark:text-amber-300">
                            Simulation Under Active Development
                          </strong>
                          <span className="text-[11px] leading-relaxed opacity-90">
                            {sim.statusNotice || 'Continuous chromosome kinematics and kinetochore biorientation are in active R&D. Preview testbed is accessible for validation.'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Coming Soon Curriculum Notice */}
                    {sim.badge === 'COMING SOON' && (
                      <div className="p-3 rounded-xl bg-cyan-500/10 dark:bg-cyan-950/40 border border-cyan-500/30 text-cyan-900 dark:text-cyan-200 text-xs mb-3.5 flex items-start gap-2.5">
                        <span className="text-base flex-shrink-0 mt-0.5">✨</span>
                        <div className="flex-1">
                          <strong className="font-semibold block mb-0.5 text-cyan-800 dark:text-cyan-300">
                            Upcoming Curriculum Module
                          </strong>
                          <span className="text-[11px] leading-relaxed opacity-90">
                            3D physics & biological state models are completed. WebGL shaders and real-time interactive controls are in engineering production for release.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Mathematical Equations Block */}
                    {sim.equations.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark font-mono text-[11px] text-neutral-800 dark:text-neutral-200 mb-3.5 overflow-x-auto scrollbar-none">
                        <div className="text-[9px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-bold mb-1">
                          Core Governing Equations &amp; Principles
                        </div>
                        {sim.equations.map((eq, i) => (
                          <div key={i} className="py-0.5 whitespace-nowrap text-cyan-700 dark:text-cyan-300">
                            <code>{eq}</code>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Highlights Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {sim.highlights.slice(0, 4).map((h, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-surface-subtleDark text-neutral-700 dark:text-neutral-300 text-[10px] font-mono border border-border-light dark:border-border-dark"
                        >
                          ✓ {h}
                        </span>
                      ))}
                    </div>

                    {/* 4-Column Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-neutral-50 dark:bg-canvas-dark/60 border border-border-light dark:border-border-dark mb-4">
                      {sim.stats.map((st, i) => (
                        <div key={i} className="flex flex-col">
                          <span className="text-[9px] uppercase tracking-wider text-neutral-400 dark:text-neutral-500 font-mono">
                            {st.label}
                          </span>
                          <span className="text-xs font-bold text-neutral-900 dark:text-white font-mono">
                            {st.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-5 pt-0 border-t border-border-light/70 dark:border-border-dark/60 flex items-center justify-between gap-3">
                  <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400 truncate">
                    {sim.targetExams}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {sim.isUnderDevelopment ? (
                      <Link
                        href={sim.route}
                        className="h-9 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs tracking-wide transition-all shadow-sm flex items-center gap-1.5"
                        title="Explore Beta Development Testbed"
                      >
                        <span>Explore Beta Lab</span>
                        <span>↗</span>
                      </Link>
                    ) : sim.badge === 'COMING SOON' ? (
                      <button
                        onClick={() => setActiveModalSim(sim)}
                        className="h-9 px-4 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-mono text-xs font-semibold border border-cyan-500/30 transition-colors flex items-center gap-1.5"
                        title="View Detailed Curriculum Syllabus Specification"
                      >
                        <span>Curriculum Spec</span>
                        <IconSearch className="w-3.5 h-3.5" />
                      </button>
                    ) : sim.isLive ? (
                      <Link
                        href={sim.route}
                        className="h-9 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 font-bold text-xs tracking-wide transition-all shadow-sm flex items-center gap-1.5"
                        title="Launch Interactive 3D Simulation"
                      >
                        <span>Launch 3D Lab</span>
                        <span>↗</span>
                      </Link>
                    ) : (
                      <button
                        onClick={() => setActiveModalSim(sim)}
                        className="h-9 px-3.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-surface-subtleDark dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 text-xs font-medium transition-colors"
                      >
                        Spec Preview
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Curriculum Specification Modal for Coming Soon & Catalog Simulations */}
      {activeModalSim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-2xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
                  {activeModalSim.badge} • {activeModalSim.categoryLabel}
                </span>
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white mt-2">
                  {activeModalSim.title}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono mt-0.5">
                  {activeModalSim.targetExams}
                </p>
              </div>
              <button
                onClick={() => setActiveModalSim(null)}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 dark:bg-surface-subtleDark dark:hover:bg-neutral-800 flex items-center justify-center text-neutral-500 hover:text-black dark:hover:text-white font-mono text-sm transition-colors"
                title="Close dialog"
              >
                ✕
              </button>
            </div>

            <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed mb-5">
              {activeModalSim.description}
            </p>

            <div className="p-3.5 rounded-xl bg-neutral-100 dark:bg-canvas-dark border border-border-light dark:border-border-dark font-mono text-xs text-neutral-800 dark:text-neutral-200 mb-5">
              <div className="text-[10px] uppercase font-bold text-neutral-400 dark:text-neutral-500 mb-1.5">
                Governing Equations &amp; Dynamics:
              </div>
              {activeModalSim.equations.map((eq, i) => (
                <div key={i} className="py-1 text-cyan-600 dark:text-cyan-300">
                  <code>{eq}</code>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <div className="text-xs font-semibold text-neutral-900 dark:text-white mb-2">
                Planned Interactive Features in 3D:
              </div>
              <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-300">
                {activeModalSim.highlights.map((h, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border-light dark:border-border-dark">
              <span className="text-[11px] font-mono text-neutral-400">
                Developed by Code+ Academy Scientific Computing Team
              </span>
              <button
                onClick={() => setActiveModalSim(null)}
                className="h-8 px-4 rounded-xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold"
              >
                Close Spec
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
