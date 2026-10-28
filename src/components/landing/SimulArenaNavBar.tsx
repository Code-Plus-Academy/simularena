'use client';

import React from 'react';
import { UniversalNavBar } from '@/components/navigation/UniversalNavBar';

interface SimulArenaNavBarProps {
  onSearchChange?: (query: string) => void;
  searchQuery?: string;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const SimulArenaNavBar: React.FC<SimulArenaNavBarProps> = ({
  onSearchChange,
  searchQuery = '',
}) => {
  return (
    <UniversalNavBar
      searchQuery={searchQuery}
      onSearch={(q) => onSearchChange?.(q)}
    />
  );
};
