'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useFocusgramAuth } from '@/context/FocusgramAuthContext';
import {
  IconSearch,
  IconSun,
  IconMoon,
  IconUser,
  IconLogout,
  IconCheck,
  IconShield,
  IconBolt,
  IconMicroscope,
  IconCompass,
} from '@/components/icons/AppIcons';
import { FocusgramAccountDrawer } from './FocusgramAccountDrawer';

interface UniversalNavBarProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
  className?: string;
}

export const UniversalNavBar: React.FC<UniversalNavBarProps> = ({
  onSearch,
  searchQuery = '',
  className = '',
}) => {
  const pathname = usePathname();
  const { user, logout } = useFocusgramAuth();
  const [isDark, setIsDark] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const isDarkMode = document.documentElement.classList.contains('dark');
      setIsDark(isDarkMode);
    }
  }, []);

  const toggleTheme = () => {
    if (typeof document === 'undefined') return;
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  };

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full h-16 sm:h-20 bg-white/95 dark:bg-canvas-dark/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 transition-colors select-none ${className}`}
    >
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3 sm:gap-6">
        {/* Left: Official Simulation Arena Logo */}
        <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2 group focus:outline-none focus:ring-2 focus:ring-cyan-500 rounded-lg p-1 transition-transform group-hover:scale-[1.02]"
            title="Simulation Arena Platform Home"
          >
            <div className="relative h-10 sm:h-14 w-48 sm:w-64 md:w-72 flex items-center">
              <Image
                src="/images/simulation_arena_logo.png"
                alt="Simulation Arena Logo"
                fill
                priority
                className="object-contain object-left"
                sizes="(max-width: 640px) 192px, 288px"
              />
            </div>
          </Link>

          {/* Navigation Route Pills (YouTube / Instagram fusion) */}
          <nav className="hidden md:flex items-center gap-1.5 font-sans">
            <Link
              href="/"
              className={`h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isActive('/') && pathname === '/'
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <IconCompass className="w-3.5 h-3.5" />
              <span>Explore</span>
            </Link>

            <Link
              href="/generator"
              className={`h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isActive('/generator') || isActive('/ac-generator')
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <IconBolt className="w-3.5 h-3.5 text-amber-500" />
              <span>AC Generator</span>
            </Link>

            <Link
              href="/biology"
              className={`h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isActive('/biology')
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <IconMicroscope className="w-3.5 h-3.5 text-cyan-500" />
              <span>Cell Biology</span>
            </Link>
          </nav>
        </div>

        {/* Center: YouTube-Inspired Search Bar (with / shortcut) */}
        <div className="flex-1 max-w-md hidden sm:block">
          <div className="relative flex items-center w-full">
            <div className="absolute left-3.5 text-neutral-400 pointer-events-none">
              <IconSearch className="w-3.5 h-3.5" />
            </div>
            <input
              type="text"
              placeholder="Search simulations, equations, NEET/JEE topics..."
              value={searchQuery}
              onChange={(e) => onSearch && onSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-14 text-xs bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-full text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all font-sans"
            />
            <div className="absolute right-3 hidden md:flex items-center">
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-medium text-neutral-400 bg-neutral-200 dark:bg-neutral-800 rounded border border-neutral-300 dark:border-neutral-700">
                /
              </kbd>
            </div>
          </div>
        </div>

        {/* Right: Controls & Focusgram Profile (Instagram-Style) */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {/* Theme Toggle (Clean SVG icons) */}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle Theme"
          >
            {isDark ? <IconSun className="w-4 h-4 text-amber-400" /> : <IconMoon className="w-4 h-4 text-indigo-500" />}
          </button>

          {/* Focusgram Authenticated User Pill & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 pl-2 pr-2.5 sm:pr-3 h-8 rounded-full border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-800 dark:text-cyan-200 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500"
              title="Focusgram Account Settings"
            >
              <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white flex items-center justify-center text-[10px] font-bold shadow-sm">
                <IconShield className="w-3 h-3 text-white" />
              </div>
              <span className="max-w-[90px] sm:max-w-[120px] truncate font-medium hidden xs:inline">
                {user?.name || 'Verified User'}
              </span>
              <span className="px-1 py-0.2 rounded text-[9px] font-mono font-bold bg-cyan-500/20 text-cyan-400 uppercase hidden sm:inline">
                {user?.role || 'Focusgram'}
              </span>
            </button>

            {/* FocusGram Account Drawer */}
            <FocusgramAccountDrawer
              isOpen={isUserMenuOpen}
              onClose={() => setIsUserMenuOpen(false)}
              user={user}
            />
          </div>
        </div>
      </div>
    </header>
  );
};
