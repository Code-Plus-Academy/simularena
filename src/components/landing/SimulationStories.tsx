'use client';

import React from 'react';
import { SIMULATION_STORIES, type StoryItem } from './simulationData';
import { IconBolt, IconDna, IconMicroscope, IconAtom, IconCompass } from '@/components/icons/AppIcons';

interface SimulationStoriesProps {
  onSelectSimulation?: (simulationId: string) => void;
  activeSimulationId?: string | null;
}

export const SimulationStories: React.FC<SimulationStoriesProps> = ({
  onSelectSimulation,
  activeSimulationId
}) => {
  const getDisciplineIcon = (discipline: string, isWip?: boolean) => {
    if (isWip) return <IconMicroscope className="w-5 h-5 text-amber-500" />;
    switch (discipline) {
      case 'Physics':
        return <IconBolt className="w-5 h-5 text-amber-500" />;
      case 'Reproduction':
      case 'Biology':
        return <IconDna className="w-5 h-5 text-cyan-500" />;
      case 'Chemistry':
        return <IconAtom className="w-5 h-5 text-emerald-500" />;
      default:
        return <IconCompass className="w-5 h-5 text-purple-500" />;
    }
  };

  return (
    <section className="w-full border-b border-border-light dark:border-border-dark bg-canvas-light/60 dark:bg-canvas-dark/60 backdrop-blur-xs py-3.5 select-none">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-2 px-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span className="text-[11px] font-mono uppercase tracking-widest font-semibold text-neutral-600 dark:text-neutral-300">
              Lab Spotlights &amp; Simulation Reels
            </span>
          </div>
          <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500 hidden sm:inline">
            Direct Spotlight • Tap to Highlight Lab
          </span>
        </div>

        {/* Stories Horizontal Tray */}
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto py-2 px-1 scrollbar-none scroll-smooth">
          {SIMULATION_STORIES.map((story: StoryItem) => {
            const isSelected = activeSimulationId === story.simulationId;

            return (
              <button
                key={story.id}
                onClick={() => {
                  if (onSelectSimulation) {
                    onSelectSimulation(story.simulationId);
                  }
                  const el = document.getElementById(story.simulationId);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  } else {
                    const cat = document.getElementById('catalog');
                    if (cat) cat.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="flex flex-col items-center flex-shrink-0 group focus:outline-none transition-transform active:scale-95"
                title={`${story.name} — ${story.discipline} (${story.tag})`}
              >
                {/* Story Gradient Ring */}
                <div className="relative p-[2.5px] rounded-full transition-transform group-hover:scale-105 duration-200">
                  {story.isUnderDevelopment ? (
                    // Amber dashed ring for under development items
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-amber-500 dark:border-amber-400 p-[2px] flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-surface-light dark:bg-surface-dark border border-amber-500/30 flex items-center justify-center">
                        {getDisciplineIcon(story.discipline, true)}
                      </div>
                    </div>
                  ) : story.isLive ? (
                    // Instagram-style vibrant gradient ring for live labs
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 p-[2.5px] shadow-sm">
                      <div className="w-full h-full rounded-full bg-surface-light dark:bg-canvas-dark p-[1.5px] flex items-center justify-center">
                        <div className="w-full h-full rounded-full bg-neutral-100 dark:bg-surface-dark flex items-center justify-center">
                          {getDisciplineIcon(story.discipline)}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Subtle neutral ring for catalog preview
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-border-light dark:border-border-dark p-[2px] flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-surface-light dark:bg-surface-dark flex items-center justify-center">
                        {getDisciplineIcon(story.discipline)}
                      </div>
                    </div>
                  )}

                  {/* Corner Status Pill */}
                  {story.isUnderDevelopment ? (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-amber-500 text-black font-mono text-[9px] font-bold tracking-tight shadow-xs whitespace-nowrap">
                      WIP
                    </span>
                  ) : story.isLive ? (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-emerald-500 text-white font-mono text-[9px] font-bold tracking-tight shadow-xs whitespace-nowrap">
                      LIVE
                    </span>
                  ) : null}
                </div>

                {/* Story Name & Subject Tag */}
                <span className={`text-[11px] font-medium tracking-tight mt-1.5 max-w-[70px] truncate text-center ${
                  isSelected ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-neutral-700 dark:text-neutral-300'
                }`}>
                  {story.name}
                </span>
                <span className="text-[9px] text-neutral-400 dark:text-neutral-500 font-mono">
                  {story.tag}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
