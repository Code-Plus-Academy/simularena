'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useFocusgramAuth, FocusgramUser } from '@/context/FocusgramAuthContext';
import {
  IconUser,
  IconShield,
  IconCheck,
  IconLogout,
  IconSun,
  IconMoon,
  IconCompass,
  IconBolt,
  IconMicroscope,
} from '@/components/icons/AppIcons';

interface FocusgramAccountDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: FocusgramUser | null;
}

export const FocusgramAccountDrawer: React.FC<FocusgramAccountDrawerProps> = ({
  isOpen,
  onClose,
  user,
}) => {
  const { logout } = useFocusgramAuth();
  const drawerRef = useRef<HTMLDivElement>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setIsDark(document.documentElement.classList.contains('dark'));
    }
  }, []);

  const toggleTheme = () => {
    if (typeof document === 'undefined') return;
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
    }
  };

  // Close on Escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const focusgramWebUrl = process.env.NEXT_PUBLIC_FOCUSGRAM_URL || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') ? 'http://localhost:3000' : 'https://www.codeplusacademy.in');
  const profileUrl = user.username 
    ? `${focusgramWebUrl}/u/${user.username}`
    : `${focusgramWebUrl}/settings`;

  const getInitials = (name?: string) => {
    if (!name) return 'FG';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-2 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        ref={drawerRef}
        className="w-full max-w-sm sm:max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-200 font-sans select-none flex flex-col max-h-[92vh] animate-slide-in"
      >
        {/* Banner / Header */}
        <div className="relative p-5 pb-4 bg-gradient-to-br from-cyan-950/80 via-neutral-900 to-neutral-950 border-b border-neutral-800">
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-semibold text-cyan-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Simulation Arena ✕ FocusGram</span>
            </div>

            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center transition-colors text-xs"
              title="Close Menu"
            >
              ✕
            </button>
          </div>

          {/* User Profile Card */}
          <div className="flex items-start gap-3.5">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-gradient-to-tr from-cyan-500 via-blue-600 to-emerald-500 p-0.5 flex-shrink-0 shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full rounded-[14px] overflow-hidden bg-neutral-950 flex items-center justify-center">
                {user.avatarUrl ? (
                  <Image
                    src={user.avatarUrl}
                    alt={user.name}
                    width={56}
                    height={56}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <span className="text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                    {getInitials(user.name)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-white truncate">
                  {user.name}
                </h2>
                <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-cyan-500 text-white text-[8px] font-bold">
                  <IconCheck className="w-2.5 h-2.5" />
                </span>
              </div>

              {user.username && (
                <p className="text-xs text-neutral-400 font-mono">@{user.username}</p>
              )}

              <p className="text-[11px] text-neutral-400 truncate mt-0.5">{user.email}</p>

              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase">
                  {user.role || 'Scholar'}
                </span>
                {user.institution && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-sans bg-neutral-800 text-neutral-300 truncate max-w-[170px]">
                    {user.institution}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* FocusGram Direct Access Section */}
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-2 px-1">
              FocusGram Platform Actions
            </div>

            <div className="space-y-1.5">
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-950/60 hover:bg-neutral-800 border border-neutral-800/80 hover:border-neutral-700 text-xs font-medium text-neutral-200 transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                    <IconUser className="w-3.5 h-3.5" />
                  </span>
                  <span>View Profile on FocusGram</span>
                </div>
                <span className="text-[11px] text-neutral-500 group-hover:text-cyan-400 transition-colors">↗</span>
              </a>

              <a
                href={`${focusgramWebUrl}/feed`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-950/60 hover:bg-neutral-800 border border-neutral-800/80 hover:border-neutral-700 text-xs font-medium text-neutral-200 transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <IconCompass className="w-3.5 h-3.5" />
                  </span>
                  <span>FocusGram Community Feed</span>
                </div>
                <span className="text-[11px] text-neutral-500 group-hover:text-purple-400 transition-colors">↗</span>
              </a>

              <a
                href={`${focusgramWebUrl}/notes`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-950/60 hover:bg-neutral-800 border border-neutral-800/80 hover:border-neutral-700 text-xs font-medium text-neutral-200 transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <IconShield className="w-3.5 h-3.5" />
                  </span>
                  <span>Notes Arena (Study Notes &amp; PYQs)</span>
                </div>
                <span className="text-[11px] text-neutral-500 group-hover:text-emerald-400 transition-colors">↗</span>
              </a>
            </div>
          </div>

          {/* Simulation Arena Navigation */}
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-2 px-1">
              Switch Virtual Laboratories
            </div>

            <div className="space-y-1.5">
              <Link
                href="/"
                onClick={onClose}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-950/60 hover:bg-neutral-800 border border-neutral-800/80 hover:border-neutral-700 text-xs font-medium text-neutral-200 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <IconCompass className="w-3.5 h-3.5" />
                  </span>
                  <span>All Simulations Catalog</span>
                </div>
                <span className="text-[10px] font-mono text-neutral-500">Home</span>
              </Link>

              <Link
                href="/generator"
                onClick={onClose}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-950/60 hover:bg-neutral-800 border border-neutral-800/80 hover:border-neutral-700 text-xs font-medium text-neutral-200 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <IconBolt className="w-3.5 h-3.5" />
                  </span>
                  <span>3D AC Generator Physics Lab</span>
                </div>
                <span className="text-[10px] font-mono text-amber-400">WebGL</span>
              </Link>

              <Link
                href="/biology"
                onClick={onClose}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-950/60 hover:bg-neutral-800 border border-neutral-800/80 hover:border-neutral-700 text-xs font-medium text-neutral-200 transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                    <IconMicroscope className="w-3.5 h-3.5" />
                  </span>
                  <span>3D Cell Division (Mitosis &amp; Meiosis)</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400">Biology</span>
              </Link>
            </div>
          </div>

          {/* Preferences */}
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-2 px-1">
              Interface Settings
            </div>

            <button
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-neutral-950/60 hover:bg-neutral-800 border border-neutral-800/80 text-xs font-medium text-neutral-200 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-neutral-800 flex items-center justify-center">
                  {isDark ? <IconSun className="w-3.5 h-3.5 text-amber-400" /> : <IconMoon className="w-3.5 h-3.5 text-indigo-400" />}
                </span>
                <span>Display Theme</span>
              </div>
              <span className="text-xs font-mono font-semibold text-neutral-400">
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </span>
            </button>
          </div>
        </div>

        {/* Footer with Sign Out */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-950/60 flex items-center justify-between gap-3">
          <div className="text-[10px] text-neutral-500 font-mono truncate">
            Session: {user.authenticatedAt ? new Date(user.authenticatedAt).toLocaleDateString() : 'Active'}
          </div>

          <button
            onClick={() => {
              onClose();
              logout();
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 hover:text-rose-300 text-xs font-semibold transition-all"
          >
            <IconLogout className="w-3.5 h-3.5" />
            <span>Sign Out of Simulation Arena</span>
          </button>
        </div>
      </div>
    </div>
  );
};
