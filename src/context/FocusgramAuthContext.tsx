'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

const AUTH_CHANNEL_NAME = 'sa_auth';
const LOGOUT_SIGNAL_KEY = 'sa_logout_signal';

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  invalid_state: 'Sign-in verification expired or did not match. Please sign in again.',
  access_denied: 'FocusGram sign-in was cancelled. Sign in with an authorized FocusGram account to continue.',
  access_forbidden: 'Your FocusGram account is not permitted to open Simulation Arena.',
  email_not_verified: 'Please verify your FocusGram email address before opening Simulation Arena.',
  account_deactivated: 'Your FocusGram account is deactivated. Contact support for assistance.',
  session_revoked: 'Your FocusGram session expired or was revoked. Please sign in again.',
  client_revoked: 'Simulation Arena SSO access is currently disabled by FocusGram.',
  redirect_uri_mismatch: 'Sign-in callback URL did not match the registered Simulation Arena origin.',
  upstream_waf_blocked: 'FocusGram API firewall blocked server-to-server token verification (HTTP 403). Allow /api/auth/sso/* in Cloudflare WAF or try again.',
  token_exchange_failed: 'Unable to complete FocusGram sign-in verification. Please try again.',
  invalid_identity: 'FocusGram returned an incomplete identity. Sign in again to continue.',
  server_config_error: 'Simulation Arena session configuration is unavailable. Contact support.',
  sso_callback_error: 'Sign-in callback failed. Please try signing in again.',
};

const clearStoredAuth = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('focusgram_token');
    localStorage.removeItem('cpa_access_token');
    localStorage.removeItem('cpa_refresh_token');
    // A cached profile is display data only, never proof of authentication.
    localStorage.removeItem('cpa_user');
  } catch {
    // Storage can be unavailable in hardened/private browser contexts.
  }
};

const getCurrentReturnTo = () => {
  if (typeof window === 'undefined') return '/';
  const raw = `${window.location.pathname}${window.location.search}`;
  return raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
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
  // The BFF /api/auth/session response (backed by the HttpOnly sa_session
  // cookie and FocusGram server introspection) is the only source of identity.
  // URL profile payloads and localStorage caches are deliberately ignored.
  const verifySession = useCallback(async () => {
    if (typeof window === 'undefined') return;

    setIsLoading(true);
    setAuthError(null);
    setUser(null);
    // Purge any credentials/profiles left by the removed guest/demo or
    // legacy bearer-token implementation. They are never used for auth.
    clearStoredAuth();

    let urlAuthError: string | null = null;
    try {
      const params = new URLSearchParams(window.location.search);
      const rawAuthErr = params.get('auth_error');
      if (rawAuthErr) {
        urlAuthError = AUTH_ERROR_MESSAGES[rawAuthErr] || 'FocusGram sign-in could not be verified.';
        params.delete('auth_error');
      }

      // Remove credentials/profile material from legacy URLs, and clear stale
      // transient callback error query params from address bar history.
      const sensitiveKeys = [
        'token',
        'access_token',
        'accessToken',
        'refresh_token',
        'refreshToken',
        'cpa_access_token',
        'cpa_refresh_token',
        'cpa_token',
        'focusgram_token',
        'user',
        'code',
        'state',
      ];
      const changed = Boolean(rawAuthErr) || sensitiveKeys.some((key) => params.has(key));
      if (changed) {
        sensitiveKeys.forEach((key) => params.delete(key));
        const cleanSearch = params.toString();
        const cleanUrl = window.location.pathname + (cleanSearch ? `?${cleanSearch}` : '') + window.location.hash;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } catch {
      // URL cleanup is best effort; absence of a cookie still fails closed.
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch('/api/auth/session', {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        credentials: 'include',
        cache: 'no-store',
        signal: controller.signal,
      });

      if (response.status === 401 || response.status === 403) {
        clearStoredAuth();
        setUser(null);
        setAuthError(urlAuthError);
        return;
      }

      if (!response.ok) {
        throw new Error(`Simulation Arena session verification returned HTTP ${response.status}`);
      }

      const data = (await response.json()) as { authenticated?: boolean; user?: unknown };
      if (!data?.authenticated) {
        clearStoredAuth();
        setUser(null);
        setAuthError(urlAuthError);
        return;
      }

      const identity = normalizeVerifiedFocusgramIdentity(data);
      if (!identity) {
        clearStoredAuth();
        setUser(null);
        setAuthError('FocusGram returned an incomplete identity. Sign in again to continue.');
        return;
      }

      const verifiedUser: FocusgramUser = {
        ...identity,
        // No bearer credential is retained in React profile state.
        token: '',
        authenticatedAt: new Date().toISOString(),
      };

      clearStoredAuth();
      setUser(verifiedUser);
      setAuthError(null);
    } catch (error) {
      // Fail closed on offline, timeout, DNS, and 5xx failures. A cached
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

    if (typeof window === 'undefined') return;

    const handleStorage = (event: StorageEvent) => {
      if (event.key === LOGOUT_SIGNAL_KEY && event.newValue) {
        clearStoredAuth();
        setUser(null);
        setAuthError(null);
      }
    };
    window.addEventListener('storage', handleStorage);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event.data?.type === 'LOGOUT') {
          clearStoredAuth();
          setUser(null);
          setAuthError(null);
        }
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, [verifySession]);

  const loginViaFocusgram = useCallback(() => {
    if (typeof window === 'undefined') return;
    const loginUrl = new URL('/api/auth/login', window.location.origin);
    loginUrl.searchParams.set('returnTo', getCurrentReturnTo());
    window.location.assign(loginUrl.toString());
  }, []);

  const registerViaFocusgram = useCallback(() => {
    if (typeof window === 'undefined') return;
    const registerUrl = new URL('/api/auth/login', window.location.origin);
    registerUrl.searchParams.set('mode', 'register');
    registerUrl.searchParams.set('returnTo', getCurrentReturnTo());
    window.location.assign(registerUrl.toString());
  }, []);

  const retrySession = useCallback(() => {
    void verifySession();
  }, [verifySession]);

  const logout = useCallback(() => {
    // App-scoped logout: revokes the Simulation Arena app session at FocusGram
    // and clears the sa_session HttpOnly cookie without revoking FocusGram's own
    // global account session.
    void fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: '{}',
      keepalive: true,
    }).catch(() => {});

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(AUTH_CHANNEL_NAME);
        ch.postMessage({ type: 'LOGOUT' });
        ch.close();
      }
      localStorage.setItem(LOGOUT_SIGNAL_KEY, String(Date.now()));
      localStorage.removeItem(LOGOUT_SIGNAL_KEY);
    } catch {
      // Ignore cross-tab signal storage errors
    }

    clearStoredAuth();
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
      <main className="min-h-screen w-full flex flex-col items-center justify-center bg-[var(--background)] text-[var(--foreground)] p-6">
        <div className="w-12 h-12 rounded-full border-4 border-violet-500/25 border-t-violet-600 dark:border-violet-400/20 dark:border-t-violet-400 animate-spin mb-5" aria-hidden="true" />
        <p className="font-semibold tracking-wide text-[clamp(0.875rem,2vw,1rem)]">Verifying your FocusGram session</p>
        <p className="mt-2 text-slate-600 dark:text-slate-300 text-center text-[clamp(0.75rem,1.8vw,0.875rem)]">
          Simulation Arena remains locked until verification succeeds.
        </p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center bg-[var(--background)] text-[var(--foreground)] p-4 sm:p-6 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-45 dark:opacity-40"
          aria-hidden="true"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 20%, rgba(124,58,237,.16), transparent 36%), radial-gradient(circle at 85% 80%, rgba(8,145,178,.14), transparent 36%)',
          }}
        />
        <section className="relative w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-2xl shadow-slate-900/10 dark:shadow-black/45">
          <div className="flex items-center justify-center gap-3 mb-7">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-600/25">
              <IconShield className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-bold tracking-tight text-[var(--foreground)]">
                Simulation Arena <span className="text-cyan-700 dark:text-cyan-300">×</span> FocusGram
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">Verified account access</p>
            </div>
          </div>

          <div className="text-center mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-cyan-700 dark:text-cyan-300 mb-3">
              Secure sign-in
            </p>
            <h1 className="font-bold tracking-tight text-[clamp(1.375rem,3vw,1.875rem)] leading-tight text-[var(--foreground)]">
              Continue to Simulation Arena
            </h1>
            <p className="mt-3 leading-6 text-[clamp(0.875rem,2vw,0.95rem)] text-slate-700 dark:text-slate-200">
              Sign in with your FocusGram account. FocusGram verifies your identity; Simulation Arena does not store your password.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-amber-600/30 bg-amber-500/10 px-4 py-3 text-sm leading-5 text-amber-900 dark:text-amber-100"
            >
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={loginViaFocusgram}
              className="w-full min-h-12 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-violet-700/25 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <IconLock className="w-4 h-4" />
                Sign in with FocusGram
              </span>
            </button>
            <button
              type="button"
              onClick={registerViaFocusgram}
              className="w-full min-h-11 rounded-xl border border-[var(--border)] bg-slate-100 hover:bg-slate-200/80 dark:bg-white/5 dark:hover:bg-white/10 px-4 py-3 text-sm font-semibold text-[var(--foreground)] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <span className="inline-flex items-center justify-center gap-2">
                <IconUser className="w-4 h-4 text-cyan-700 dark:text-cyan-300" />
                Create a FocusGram account
              </span>
            </button>
            <button
              type="button"
              onClick={retrySession}
              className="w-full min-h-10 rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[var(--foreground)] dark:text-violet-100/85 dark:hover:text-white underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              Retry session verification
            </button>
          </div>

          <div className="mt-7 border-t border-[var(--border)] pt-5 text-center">
            <p className="text-[clamp(0.7rem,1.5vw,0.75rem)] leading-5 text-slate-600 dark:text-slate-300">
              Guest and demo access are disabled. A verified FocusGram session is required to open any laboratory.
            </p>
          </div>
        </section>
      </main>
    );
  }

  return <>{children}</>;
};
