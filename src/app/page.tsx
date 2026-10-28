'use client';

import React, { useState, useEffect } from 'react';
import { SimulArenaNavBar } from '@/components/landing/SimulArenaNavBar';
import { SimulationStories } from '@/components/landing/SimulationStories';
import { SimulArenaHero } from '@/components/landing/SimulArenaHero';
import { SubjectCategories } from '@/components/landing/SubjectCategories';
import { SimulationCatalog } from '@/components/landing/SimulationCatalog';
import { PedagogicalBento } from '@/components/landing/PedagogicalBento';
import { AcademyBanner } from '@/components/landing/AcademyBanner';
import { SimulArenaFooter } from '@/components/landing/SimulArenaFooter';
import { SIMULATION_CATALOG, type SubjectCategory } from '@/components/landing/simulationData';

export default function SimulArenaLandingPage() {
  const [activeCategory, setActiveCategory] = useState<SubjectCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [activeSimulationId, setActiveSimulationId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Synchronize theme with html class
  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  };

  const handleSelectStory = (simulationId: string) => {
    setActiveSimulationId(simulationId);
    // Find the item category to set tab
    const item = SIMULATION_CATALOG.find(s => s.id === simulationId);
    if (item && activeCategory !== 'all' && activeCategory !== item.category) {
      setActiveCategory('all');
    }
  };

  // Compute total filtered count for dynamic badge
  const totalFilteredCount = SIMULATION_CATALOG.filter((item) => {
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
  }).length;

  return (
    <div className="w-full min-h-screen flex flex-col bg-canvas-light dark:bg-canvas-dark text-neutral-900 dark:text-slate-100 transition-colors">
      {/* 1. YouTube & Instagram-Style Navigation Bar */}
      <SimulArenaNavBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* 2. Instagram-Style Lab Spotlights & Stories Carousel */}
      <SimulationStories
        onSelectSimulation={handleSelectStory}
        activeSimulationId={activeSimulationId}
      />

      {/* 3. Hero Section with Adaptive Clamp Typography */}
      <SimulArenaHero />

      {/* 4. YouTube-Style Category Filter Chips & Search Bar */}
      <SubjectCategories
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setActiveSimulationId(null);
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedDifficulty={selectedDifficulty}
        onSelectDifficulty={setSelectedDifficulty}
        totalFilteredCount={totalFilteredCount}
      />

      {/* 5. Simulation Catalog (Mitosis and Meiosis marked Under Development) */}
      <main className="flex-1 w-full">
        <SimulationCatalog
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          selectedDifficulty={selectedDifficulty}
        />

        {/* 6. Pedagogical Architecture Bento Box */}
        <PedagogicalBento />

        {/* 7. Institutional Academy Philosophy Banner */}
        <AcademyBanner />
      </main>

      {/* 8. Full Platform Footer */}
      <SimulArenaFooter />
    </div>
  );
}
