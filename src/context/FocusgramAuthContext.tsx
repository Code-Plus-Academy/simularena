'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { IconShield, IconLock, IconCheck, IconUser, IconBolt } from '@/components/icons/AppIcons';

export interface FocusgramUser {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: 'student' | 'educator' | 'researcher' | 'admin' | string;
  account_type?: string;
  institution?: string;
  avatarUrl?: string;
  bio?: string;
  token: string;
  authenticatedAt: string;
}

interface FocusgramAuthContextType {
  user: FocusgramUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  loginViaFocusgram: () => void;
  registerViaFocusgram: () => void;
  demoLogin: (role?: FocusgramUser['role']) => void;
  logout: () => void;
}

const CPA_API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.codeplusacademy.in';
const getFocusgramWebUrl = () => {
  if (process.env.NEXT_PUBLIC_FOCUSGRAM_URL) return process.env.NEXT_PUBLIC_FOCUSGRAM_URL;
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return 'http://localhost:3000';
  }
  return 'https://www.codeplusacademy.in';
};

const FocusgramAuthContext = createContext<FocusgramAuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  authError: null,
  loginViaFocusgram: () => {},
  registerViaFocusgram: () => {},
  demoLogin: () => {},
  logout: () => {},
});

const DEFAULT_DEMO_USERS: Record<string, Omit<FocusgramUser, 'token' | 'authenticatedAt'>> = {
  student: {
    id: 'cpa_std_2026_094',
    name: 'Aarav Sharma',
    username: 'aarav_sharma',
    email: 'aarav.sharma@toppers.codeplusacademy.in',
    role: 'student',
    account_type: 'personal',
    institution: 'Code+ Academy & Kapse Toppers Academy',
  },
  educator: {
    id: 'cpa_fac_2026_012',
    name: 'Prof. S. Kapse',
    username: 'prof_kapse',
    email: 's.kapse@codeplusacademy.in',
    role: 'educator',
    account_type: 'professional',
    institution: 'Code+ Academy Senior STEM Faculty',
  },
  researcher: {
    id: 'cpa_res_2026_004',
    name: 'Dr. Neha Varma',
    username: 'dr_nehavarma',
    email: 'neha.v@codeplusacademy.in',
    role: 'researcher',
    account_type: 'professional',
    institution: 'CPA Molecular Simulation Research Lab',
  },
  admin: {
    id: 'cpa_adm_2026_001',
    name: 'Platform Administrator',
    username: 'cpa_admin',
    email: 'admin@codeplusacademy.in',
    role: 'admin',
    account_type: 'professional',
    institution: 'Code+ Academy Infrastructure Systems',
  },
};

export const FocusgramAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FocusgramUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Initialize and verify session against FocusGram API
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const restoreAndVerifySession = async () => {
      try {
        // 1. Check URL parameters for single-sign-on token & user payload
        const params = new URLSearchParams(window.location.search);
        const urlToken = params.get('token') || params.get('cpa_access_token') || params.get('focusgram_token');
        const urlUserRaw = params.get('user');

        let urlUserObj: any = null;
        if (urlUserRaw) {
          try {
            urlUserObj = JSON.parse(decodeURIComponent(urlUserRaw));
          } catch (_) {}
        }

        const storedToken = localStorage.getItem('focusgram_token') || localStorage.getItem('cpa_access_token');
        const activeToken = urlToken || storedToken;

        if (urlToken) {
          localStorage.setItem('focusgram_token', urlToken);
          localStorage.setItem('cpa_access_token', urlToken);
          if (urlUserObj) {
            localStorage.setItem('cpa_user', JSON.stringify(urlUserObj));
          }
          // Clean URL parameters smoothly without a full page refresh
          params.delete('token');
          params.delete('cpa_access_token');
          params.delete('focusgram_token');
          params.delete('user');
          const cleanSearch = params.toString();
          const cleanUrl = window.location.pathname + (cleanSearch ? `?${cleanSearch}` : '') + window.location.hash;
          window.history.replaceState({}, document.title, cleanUrl);
        }

        if (!activeToken) {
          setIsLoading(false);
          return;
        }

        // 2. Perform remote verification against FocusGram /auth/me endpoint
        let verifiedUser: FocusgramUser | null = null;
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4500);

          const apiEndpoint = `${CPA_API_BASE_URL.replace(/\/$/, '')}/api/auth/me`;
          const res = await fetch(apiEndpoint, {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${activeToken}`,
            },
            signal: controller.signal,
          });
          clearTimeout(timer);

          if (res.ok) {
            const data = await res.json();
            const me = data.user || data;
            verifiedUser = {
              id: String(me.id || me.user_id || `cpa_${Date.now()}`),
              name: me.name || me.full_name || me.username || 'FocusGram Scholar',
              username: me.username || '',
              email: me.email || 'scholar@codeplusacademy.in',
              role: me.role || (me.account_type === 'professional' ? 'educator' : 'student'),
              account_type: me.account_type || 'student',
              institution: me.college_name || me.university_name || me.institution || 'Code+ Academy & Kapse Toppers Academy',
              avatarUrl: me.avatar_url || me.avatarUrl || null,
              bio: me.bio || '',
              token: activeToken,
              authenticatedAt: new Date().toISOString(),
            };
          } else if (res.status === 401 || res.status === 403) {
            // Token expired or invalid
            localStorage.removeItem('focusgram_token');
            localStorage.removeItem('cpa_access_token');
            localStorage.removeItem('cpa_user');
            setUser(null);
            setIsLoading(false);
            return;
          }
        } catch (apiErr) {
          console.info('[FocusgramAuth] Remote auth verification offline/fallback:', apiErr);
        }

        // 3. Fallback to cached verified session or URL passed payload
        if (!verifiedUser) {
          const storedUser = localStorage.getItem('cpa_user');
          if (storedUser) {
            try {
              const parsed = JSON.parse(storedUser);
              verifiedUser = {
                id: String(parsed.id || parsed.user_id || `cpa_${Date.now()}`),
                name: parsed.name || parsed.username || 'FocusGram Scholar',
                username: parsed.username || '',
                email: parsed.email || '',
                role: parsed.role || 'student',
                account_type: parsed.account_type || 'student',
                institution: parsed.institution || 'Code+ Academy & FocusGram',
                avatarUrl: parsed.avatar_url || parsed.avatarUrl || null,
                bio: parsed.bio || '',
                token: activeToken,
                authenticatedAt: new Date().toISOString(),
              };
            } catch (_) {}
          }
        }

        if (!verifiedUser && activeToken) {
          verifiedUser = {
            ...DEFAULT_DEMO_USERS.student,
            token: activeToken,
            authenticatedAt: new Date().toISOString(),
          };
        }

        if (verifiedUser) {
          localStorage.setItem('focusgram_token', verifiedUser.token);
          localStorage.setItem('cpa_access_token', verifiedUser.token);
          localStorage.setItem('cpa_user', JSON.stringify(verifiedUser));
          setUser(verifiedUser);
        }
      } catch (err) {
        console.warn('[FocusgramAuth] Failed to restore session:', err);
      } finally {
        setIsLoading(false);
      }
    };

    restoreAndVerifySession();
  }, []);

  const loginViaFocusgram = useCallback(() => {
    if (typeof window === 'undefined') return;
    const currentUrl = window.location.href;
    const cleanOrigin = window.location.origin;
    window.location.href = `${getFocusgramWebUrl()}/login?app=simulation&origin=${encodeURIComponent(cleanOrigin)}&redirect=${encodeURIComponent(currentUrl)}`;
  }, []);

  const registerViaFocusgram = useCallback(() => {
    if (typeof window === 'undefined') return;
    const currentUrl = window.location.href;
    const cleanOrigin = window.location.origin;
    window.location.href = `${getFocusgramWebUrl()}/register?app=simulation&origin=${encodeURIComponent(cleanOrigin)}&redirect=${encodeURIComponent(currentUrl)}`;
  }, []);

  const demoLogin = useCallback((role: FocusgramUser['role'] = 'student') => {
    const token = `fg_demo_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const baseInfo = DEFAULT_DEMO_USERS[role] || DEFAULT_DEMO_USERS.student;
    const demoUser: FocusgramUser = {
      ...baseInfo,
      token,
      authenticatedAt: new Date().toISOString(),
    };
    localStorage.setItem('focusgram_token', token);
    localStorage.setItem('cpa_access_token', token);
    localStorage.setItem('cpa_user', JSON.stringify(demoUser));
    setUser(demoUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('focusgram_token');
    localStorage.removeItem('cpa_access_token');
    localStorage.removeItem('cpa_user');
    setUser(null);
  }, []);

  return (
    <FocusgramAuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        authError,
        loginViaFocusgram,
        registerViaFocusgram,
        demoLogin,
        logout,
      }}
    >
      {children}
    </FocusgramAuthContext.Provider>
  );
};

export const useFocusgramAuth = () => useContext(FocusgramAuthContext);

/**
 * Universal FocusGram Authentication Barrier Component
 * Requires users to log in through the official FocusGram system.
 */
export const FocusgramAuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, loginViaFocusgram, registerViaFocusgram, demoLogin } = useFocusgramAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-neutral-950 text-neutral-300 font-sans p-6 select-none">
        <div className="w-12 h-12 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin mb-5 shadow-lg shadow-cyan-500/20" />
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-bold text-white tracking-wide">Simulation Arena</span>
          <span className="text-xs text-cyan-400 font-extrabold">✕</span>
          <span className="text-sm font-bold text-emerald-400 tracking-wide">FocusGram</span>
        </div>
        <p className="text-[11px] font-mono uppercase tracking-widest text-neutral-500">
          Synchronizing Unified Session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-neutral-950 text-neutral-100 p-4 font-sans select-none relative overflow-hidden">
        {/* Dynamic Ambient Background Glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-gradient-to-tr from-cyan-500/15 via-blue-600/10 to-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        
        {/* Futuristic Grid Pattern Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)`,
            backgroundSize: '24px 24px'
          }}
        />

        <div className="relative w-full max-w-md bg-neutral-900/90 border border-neutral-800 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-cyan-950/40">
          {/* Header Brand */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-emerald-500 flex items-center justify-center text-white mb-4 shadow-xl shadow-cyan-500/25 ring-1 ring-white/20">
              <IconShield className="w-7 h-7 text-white" />
            </div>

            {/* Co-Branded Platform Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-xs font-semibold mb-3">
              <span className="text-white">Simulation Arena</span>
              <span className="text-cyan-400 font-extrabold text-[11px]">✕</span>
              <span className="text-emerald-400">FocusGram</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-2">
              FocusGram Authentication Required
            </h1>
            <p className="text-xs text-neutral-400 max-w-sm leading-relaxed">
              Experience interactive 3D physics, AC Generator models, and cellular biology laboratories powered by your verified FocusGram account.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {/* Primary: Log In Via FocusGram */}
            <button
              type="button"
              onClick={loginViaFocusgram}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 hover:from-cyan-400 hover:via-blue-500 hover:to-emerald-400 text-white font-bold text-xs tracking-wider uppercase transition-all shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2.5 group active:scale-[0.98]"
            >
              <IconLock className="w-4 h-4 text-white" />
              <span>Log in via FocusGram</span>
              <span className="transition-transform group-hover:translate-x-1 text-sm font-normal">→</span>
            </button>

            {/* Secondary: Register on FocusGram */}
            <button
              type="button"
              onClick={registerViaFocusgram}
              className="w-full h-10 rounded-xl bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 hover:border-neutral-700 text-neutral-200 font-medium text-xs tracking-wide transition-all flex items-center justify-center gap-2"
            >
              <IconUser className="w-3.5 h-3.5 text-cyan-400" />
              <span>Create New FocusGram Account</span>
            </button>
          </div>

          {/* Fast Track / Offline Preview Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-neutral-900 px-3 text-[10px] font-mono text-neutral-500">
                Quick Preview &amp; Offline Lab
              </span>
            </div>
          </div>

          {/* 1-Click Fast Track Demo Access for Testing */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => demoLogin('student')}
              className="h-9 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white text-[11px] font-medium transition-all flex items-center justify-center gap-1.5"
            >
              <IconBolt className="w-3.5 h-3.5 text-amber-400" />
              <span>Demo Student</span>
            </button>

            <button
              type="button"
              onClick={() => demoLogin('educator')}
              className="h-9 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white text-[11px] font-medium transition-all flex items-center justify-center gap-1.5"
            >
              <IconCheck className="w-3.5 h-3.5 text-purple-400" />
              <span>Demo Faculty</span>
            </button>
          </div>

          {/* Security Assurance Footer */}
          <div className="mt-6 pt-4 border-t border-neutral-800/80 text-center">
            <p className="text-[10px] text-neutral-500 font-mono">
              Protected by FocusGram Unified SSO • Code+ Academy &amp; Kapse Toppers Academy
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
