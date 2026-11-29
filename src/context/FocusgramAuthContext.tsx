'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { IconShield, IconLock, IconUser } from '@/components/icons/AppIcons';
import { normalizeVerifiedFocusgramIdentity } from './focusgramAuthPolicy';

export interface FocusgramUser {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: string;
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
  retrySession: () => void;
  logout: () => void;
}

const configuredApiBase =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://api.codeplusacademy.in';
const apiRoot = configuredApiBase.replace(/\/+$/, '');
const CPA_API_BASE_URL = apiRoot.endsWith('/api') ? apiRoot : `${apiRoot}/api`;

const getFocusgramWebUrl = () => {
  if (process.env.NEXT_PUBLIC_FOCUSGRAM_URL) return process.env.NEXT_PUBLIC_FOCUSGRAM_URL.replace(/\/+$/, '');
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return 'http://localhost:3000';
  }
  return 'https://www.codeplusacademy.in';
};

const clearStoredAuth = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('focusgram_token');
    localStorage.removeItem('cpa_access_token');
    // A cached profile is display data only, never proof of authentication.
    localStorage.removeItem('cpa_user');
  } catch {
    // Storage can be unavailable in hardened/private browser contexts.
  }
};

const FocusgramAuthContext = createContext<FocusgramAuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  authError: null,
  loginViaFocusgram: () => {},
  registerViaFocusgram: () => {},
  retrySession: () => {},
  logout: () => {},
});

export const FocusgramAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FocusgramUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  // Keep a just-returned legacy SSO token in memory across retries after its
  // query parameter has been removed from the address bar. This is transitional
  // compatibility only; the coordinated app-bound PKCE exchange will replace it.
  const pendingTokenRef = useRef<string | null>(null);

  // The API's /auth/me response is the only source of identity. URL profile
  // payloads and localStorage profile caches are deliberately ignored.
  const verifySession = useCallback(async () => {
    if (typeof window === 'undefined') return;

    setIsLoading(true);
    setAuthError(null);
    setUser(null);

    let activeToken: string | null = null;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlToken =
        params.get('token') ||
        params.get('cpa_access_token') ||
        params.get('focusgram_token');
      if (urlToken) pendingTokenRef.current = urlToken;
      activeToken = urlToken || pendingTokenRef.current;
      // Retire legacy browser-stored bearer tokens. A persistent FocusGram
      // session must be supplied by the HttpOnly cookie, not localStorage.
      clearStoredAuth();

      // Remove credential/profile material from the visible URL immediately.
      // Bearer query handoff is retained only as a temporary compatibility
      // bridge until the coordinated app-specific PKCE exchange is deployed.
      const sensitiveKeys = ['token', 'cpa_access_token', 'focusgram_token', 'user'];
      if (sensitiveKeys.some((key) => params.has(key))) {
        sensitiveKeys.forEach((key) => params.delete(key));
        const cleanSearch = params.toString();
        const cleanUrl = window.location.pathname + (cleanSearch ? `?${cleanSearch}` : '') + window.location.hash;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } catch {
      activeToken = null;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(`${CPA_API_BASE_URL}/auth/me`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
        },
        credentials: 'include',
        cache: 'no-store',
        signal: controller.signal,
      });

      if (response.status === 401 || response.status === 403) {
        clearStoredAuth();
        pendingTokenRef.current = null;
        setUser(null);
        setAuthError(null);
        return;
      }

      if (!response.ok) {
        throw new Error(`FocusGram verification returned HTTP ${response.status}`);
      }

      const data: unknown = await response.json();
      const identity = normalizeVerifiedFocusgramIdentity(data);
      if (!identity) {
        clearStoredAuth();
        pendingTokenRef.current = null;
        setUser(null);
        setAuthError('FocusGram returned an incomplete identity. Sign in again to continue.');
        return;
      }

      pendingTokenRef.current = null;
      const verifiedUser: FocusgramUser = {
        ...identity,
        // No bearer credential is retained in React profile state.
        token: '',
        authenticatedAt: new Date().toISOString(),
      };

      // Keep bearer credentials out of localStorage and React profile state.
      // Durable session continuity must come from the server's HttpOnly cookie.
      clearStoredAuth();
      setUser(verifiedUser);
    } catch (error) {
      // Fail closed on offline, timeout, DNS, CORS and 5xx failures. A cached
      // user is never accepted as a fallback when the authority is unavailable.
      setUser(null);
      setAuthError(
        error instanceof Error && error.name === 'AbortError'
          ? 'FocusGram session verification timed out. Access remains locked; retry or sign in again.'
          : 'FocusGram could not verify your session. Access remains locked; check your connection and retry.',
      );
    } finally {
      window.clearTimeout(timeout);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  const loginViaFocusgram = useCallback(() => {
    if (typeof window === 'undefined') return;
    const loginUrl = new URL('/login', getFocusgramWebUrl());
    loginUrl.searchParams.set('app', 'simulation_arena');
    loginUrl.searchParams.set('client_id', 'simulation_arena');
    loginUrl.searchParams.set('origin', window.location.origin);
    loginUrl.searchParams.set('redirect', window.location.href);
    window.location.assign(loginUrl.toString());
  }, []);

  const registerViaFocusgram = useCallback(() => {
    if (typeof window === 'undefined') return;
    const registerUrl = new URL('/register', getFocusgramWebUrl());
    registerUrl.searchParams.set('app', 'simulation_arena');
    registerUrl.searchParams.set('client_id', 'simulation_arena');
    registerUrl.searchParams.set('origin', window.location.origin);
    registerUrl.searchParams.set('redirect', window.location.href);
    window.location.assign(registerUrl.toString());
  }, []);

  const retrySession = useCallback(() => {
    void verifySession();
  }, [verifySession]);

  const logout = useCallback(() => {
    // Revoke the server session as well as clearing local UI state. The endpoint
    // accepts the HttpOnly cpa_token cookie and is intentionally best-effort so
    // logout remains immediate if the network is unavailable.
    void fetch(`${CPA_API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: '{}',
      keepalive: true,
    }).catch(() => {});

    clearStoredAuth();
    pendingTokenRef.current = null;
    setUser(null);
    setAuthError(null);
  }, []);

  return (
    <FocusgramAuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        authError,
        loginViaFocusgram,
        registerViaFocusgram,
        retrySession,
        logout,
      }}
    >
      {children}
    </FocusgramAuthContext.Provider>
  );
};

export const useFocusgramAuth = () => useContext(FocusgramAuthContext);

/**
 * Production access barrier. Access is granted only after /auth/me succeeds.
 * There is intentionally no guest, preview, offline, or demo login path.
 */
export const FocusgramAuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    isAuthenticated,
    isLoading,
    authError,
    loginViaFocusgram,
    registerViaFocusgram,
    retrySession,
  } = useFocusgramAuth();

  if (isLoading) {
    return (
      <main className="min-h-screen w-full flex flex-col items-center justify-center bg-[#100b24] text-white p-6">
        <div className="w-12 h-12 rounded-full border-4 border-violet-400/20 border-t-violet-400 animate-spin mb-5" aria-hidden="true" />
        <p className="text-sm font-semibold tracking-wide">Verifying your FocusGram session</p>
        <p className="mt-2 text-xs text-violet-200/80 text-center">Simulation Arena remains locked until verification succeeds.</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-[#100b24] text-white p-4 sm:p-6 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          aria-hidden="true"
          style={{
            backgroundImage: 'radial-gradient(circle at 15% 20%, rgba(168,85,247,.28), transparent 34%), radial-gradient(circle at 85% 80%, rgba(34,211,238,.20), transparent 35%)',
          }}
        />
        <section className="relative w-full max-w-md rounded-3xl border border-violet-300/20 bg-[#17112d]/95 p-6 sm:p-8 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-center gap-3 mb-7">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <IconShield className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-bold tracking-tight">Simulation Arena <span className="text-cyan-300">×</span> FocusGram</p>
              <p className="text-[11px] text-violet-100/70">Verified account access</p>
            </div>
          </div>

          <div className="text-center mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-cyan-300 mb-3">Secure sign-in</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Continue to Simulation Arena</h1>
            <p className="mt-3 text-sm leading-6 text-slate-200/85">
              Sign in with your FocusGram account. FocusGram verifies your identity; Simulation Arena does not store your password.
            </p>
          </div>

          {authError && (
            <div role="alert" className="mb-5 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm leading-5 text-amber-100">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={loginViaFocusgram}
              className="w-full min-h-12 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/40 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#17112d]"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <IconLock className="w-4 h-4" />
                Sign in with FocusGram
              </span>
            </button>
            <button
              type="button"
              onClick={registerViaFocusgram}
              className="w-full min-h-11 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <IconUser className="w-4 h-4 text-cyan-300" />
                Create a FocusGram account
              </span>
            </button>
            <button
              type="button"
              onClick={retrySession}
              className="w-full min-h-10 rounded-xl px-4 py-2 text-xs font-semibold text-violet-100/80 underline-offset-4 hover:text-white hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              Retry session verification
            </button>
          </div>

          <div className="mt-7 border-t border-white/10 pt-5 text-center">
            <p className="text-[11px] leading-5 text-slate-300/75">
              Guest and demo access are disabled. A verified FocusGram session is required to open any laboratory.
            </p>
          </div>
        </section>
      </main>
    );
  }

  return <>{children}</>;
};
