'use client';

import React from 'react';
import { SUBJECT_TABS, type SubjectCategory } from './simulationData';
import {
  IconCompass,
  IconBolt,
  IconMicroscope,
  IconDna,
  IconSearch,
} from '@/components/icons/AppIcons';

interface SubjectCategoriesProps {
  activeCategory: SubjectCategory;
  onSelectCategory: (category: SubjectCategory) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedDifficulty: string;
  onSelectDifficulty: (difficulty: string) => void;
  totalFilteredCount: number;
}

const getCategoryIcon = (id: SubjectCategory) => {
  switch (id) {
    case 'physics': return <IconBolt className="w-3.5 h-3.5 text-amber-500" />;
    case 'biology': return <IconMicroscope className="w-3.5 h-3.5 text-cyan-500" />;
    case 'reproduction': return <IconDna className="w-3.5 h-3.5 text-rose-500" />;
    case 'chemistry': return <IconBolt className="w-3.5 h-3.5 text-emerald-500" />;
    case 'mathematics': return <IconCompass className="w-3.5 h-3.5 text-indigo-500" />;
    default: return <IconCompass className="w-3.5 h-3.5 text-neutral-400" />;
  }
};

export const SubjectCategories: React.FC<SubjectCategoriesProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  selectedDifficulty,
  onSelectDifficulty,
  totalFilteredCount
}) => {
  return (
    <div id="disciplines" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
      {/* Category Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-neutral-500 dark:text-neutral-400 mb-1 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-blue" />
            <span>Interactive Disciplines &amp; Curricula</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
            Virtual Laboratories by Subject
          </h2>
        </div>
        <div className="text-xs text-neutral-500 dark:text-neutral-400 font-mono flex items-center gap-2">
          <span>Showing <strong className="text-neutral-900 dark:text-neutral-100">{totalFilteredCount}</strong> simulations</span>
        </div>
      </div>

      {/* YouTube-Style Horizontal Filter Chips Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-2 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-xs">
        {/* Subject Category Chips (Horizontally Scrollable) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 lg:pb-0 scrollbar-none">
          {SUBJECT_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectCategory(tab.id)}
                className={`h-8 sm:h-9 px-3.5 sm:px-4 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 flex-shrink-0 ${
                  isActive
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 font-bold shadow-sm'
                    : 'bg-neutral-100 dark:bg-surface-subtleDark text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 border border-transparent hover:border-border-light dark:hover:border-border-dark'
                }`}
              >
                <span>{getCategoryIcon(tab.id)}</span>
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive
                      ? 'bg-neutral-800 text-neutral-200 dark:bg-neutral-200 dark:text-neutral-900'
                      : 'bg-neutral-200/80 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Level Selector & Search Quick Filter */}
        <div className="flex items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-border-light dark:border-border-dark">
          {/* Target Exam Level Filter */}
          <select
            value={selectedDifficulty}
            onChange={(e) => onSelectDifficulty(e.target.value)}
            className="h-8 sm:h-9 px-3 text-xs bg-neutral-100 dark:bg-surface-subtleDark border border-border-light dark:border-border-dark rounded-full text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-400 font-sans cursor-pointer"
            aria-label="Filter by curriculum level"
          >
            <option value="ALL">All Levels (CBSE / NEET / JEE)</option>
            <option value="Foundation">Foundation Tier (CBSE / AP)</option>
            <option value="Advanced">Advanced (NEET / JEE Main)</option>
            <option value="Research Grade">Research / JEE Adv / Medical</option>
          </select>

          {/* Quick Clear Filter Button if searching */}
          {(searchQuery || selectedDifficulty !== 'ALL' || activeCategory !== 'all') && (
            <button
              onClick={() => {
                onSearchChange('');
                onSelectDifficulty('ALL');
                onSelectCategory('all');
              }}
              className="h-8 sm:h-9 px-2.5 rounded-full bg-neutral-200/70 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-mono transition-colors flex items-center gap-1"
              title="Reset all filters"
            >
              <span>✕</span>
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
