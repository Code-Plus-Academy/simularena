import crypto from 'node:crypto';
import {
  normalizeVerifiedFocusgramIdentity,
  type VerifiedFocusgramIdentity,
} from '@/context/focusgramAuthPolicy';

export const SSO_CLIENT_ID = 'simulation_arena';
export const SESSION_COOKIE_NAME = 'sa_session';
export const TX_COOKIE_NAME = 'sa_sso_tx';
export const SSO_TX_TTL_SECONDS = 600; // 10 minutes
export const DEFAULT_SESSION_TTL_SECONDS = 86400; // 24 hours max cap unless backend sets shorter

export interface SealedSsoTransaction {
  state: string;
  codeVerifier: string;
  returnTo: string;
  redirectUri: string;
  createdAt: number;
  expiresAt: number;
}

export interface SealedAppSession {
  appToken: string;
  appSessionId: string;
  userId: string;
  audience: string;
  issuedAt: number;
  expiresAt: number;
}

export interface VerifiedBffSession {
  authenticated: true;
  user: VerifiedFocusgramIdentity;
  appToken: string;
  appSessionId: string;
  session: {
    appSessionId: string;
    clientId: string;
    audience: string;
    scopes: string[];
    expiresAt: string;
  };
}

export type BffSessionCheckResult =
  | VerifiedBffSession
  | {
      authenticated: false;
      clearCookie: boolean;
      statusCode: 401 | 403 | 503;
      error: string;
    };

export class SessionConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SessionConfigError';
  }
}

const SENSITIVE_QUERY_KEYS = [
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

const DEV_EPHEMERAL_GLOBAL_KEY = '__simularenaEphemeralSessionSecret';

function getDevEphemeralSecret(): Buffer {
  const g = globalThis as Record<string, unknown>;
  const existing = g[DEV_EPHEMERAL_GLOBAL_KEY];
  if (Buffer.isBuffer(existing)) {
    return existing;
  }
  const generated = crypto.randomBytes(32);
  g[DEV_EPHEMERAL_GLOBAL_KEY] = generated;
  if (process.env.NODE_ENV !== 'test') {
    console.warn(
      '[SimulArena Auth] SIMULARENA_SESSION_SECRET is not set; using an ephemeral process-local secret for non-production mode.',
    );
  }
  return generated;
}

export function resolveSessionSigningKey(overrideSecret?: string): Buffer {
  const rawSecret =
    overrideSecret ??
    process.env.SIMULARENA_SESSION_SECRET ??
    process.env.SESSION_SECRET ??
    '';
  const trimmed = rawSecret.trim();

  if (trimmed.length >= 32) {
    return crypto.createHash('sha256').update(trimmed, 'utf8').digest();
  }

  if (process.env.NODE_ENV === 'production') {
    throw new SessionConfigError(
      'SIMULARENA_SESSION_SECRET (>= 32 chars) must be configured in production.',
    );
  }

  if (trimmed.length > 0) {
    throw new SessionConfigError(
      'SIMULARENA_SESSION_SECRET must be at least 32 characters when provided.',
    );
  }

  return getDevEphemeralSecret();
}

export function sealCookiePayload<T extends object>(
  payload: T,
  ttlSeconds: number,
  secretOverride?: string,
): string {
  const key = resolveSessionSigningKey(secretOverride);
  const now = Date.now();
  const envelope = {
    v: 1,
    iat: now,
    exp: now + Math.max(1, ttlSeconds) * 1000,
    data: payload,
  };
  const plaintext = Buffer.from(JSON.stringify(envelope), 'utf8');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();

  return [
    'v1',
    iv.toString('base64url'),
    tag.toString('base64url'),
    ciphertext.toString('base64url'),
  ].join('.');
}

export function unsealCookiePayload<T>(
  cookieValue: string | undefined | null,
  secretOverride?: string,
): T | null {
  if (!cookieValue || typeof cookieValue !== 'string') return null;
  const parts = cookieValue.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;

  try {
    const key = resolveSessionSigningKey(secretOverride);
    const iv = Buffer.from(parts[1], 'base64url');
    const tag = Buffer.from(parts[2], 'base64url');
    const ciphertext = Buffer.from(parts[3], 'base64url');

    if (iv.length !== 12 || tag.length !== 16 || ciphertext.length === 0) {
      return null;
    }

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    const plaintext = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]).toString('utf8');

    const envelope = JSON.parse(plaintext) as {
      v?: number;
      exp?: number;
      data?: T;
    };

    if (
      envelope?.v !== 1 ||
      typeof envelope.exp !== 'number' ||
      envelope.exp <= Date.now() ||
      !envelope.data ||
      typeof envelope.data !== 'object'
    ) {
      return null;
    }

    return envelope.data;
  } catch {
    return null;
  }
}

export function computeS256Challenge(codeVerifier: string): string {
  return crypto
    .createHash('sha256')
    .update(codeVerifier, 'utf8')
    .digest('base64url');
}

export function generatePkceChallengePair(): {
  state: string;
  codeVerifier: string;
  codeChallenge: string;
} {
  const state = crypto.randomBytes(24).toString('base64url');
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = computeS256Challenge(codeVerifier);
  return { state, codeVerifier, codeChallenge };
}

export function timingSafeEqualString(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length === 0 || aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function sanitizeReturnTo(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '/';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return '/';
  }
  if (/[\x00-\x1F\x7F]/.test(trimmed) || trimmed.length > 512) {
    return '/';
  }
  try {
    const parsed = new URL(trimmed, 'https://simularena.vercel.app');
    if (parsed.origin !== 'https://simularena.vercel.app') return '/';
    SENSITIVE_QUERY_KEYS.forEach((key) => parsed.searchParams.delete(key));
    const qs = parsed.searchParams.toString();
    return `${parsed.pathname}${qs ? `?${qs}` : ''}`;
  } catch {
    return '/';
  }
}

export function getFocusgramWebBaseUrl(): string {
  const configured =
    process.env.FOCUSGRAM_WEB_URL ||
    process.env.NEXT_PUBLIC_FOCUSGRAM_URL ||
    '';
  if (configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  return process.env.NODE_ENV === 'production'
    ? 'https://www.codeplusacademy.in'
    : 'http://localhost:3000';
}

export function getFocusgramApiBaseUrl(): string {
  const configured =
    process.env.FOCUSGRAM_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'https://api.codeplusacademy.in';
  const normalized = configured.trim().replace(/\/+$/, '');
  return normalized.endsWith('/api') ? normalized : `${normalized}/api`;
}

export function getAllowedAppOrigins(): Set<string> {
  const allowed = new Set<string>([
    'https://simulationarena.codeplusacademy.in',
    'https://simularena.vercel.app',
  ]);
  const configuredOrigin =
    process.env.SIMULARENA_ORIGIN || process.env.NEXT_PUBLIC_APP_URL;
  if (configuredOrigin) {
    try {
      allowed.add(new URL(configuredOrigin).origin);
    } catch {
      // ignore invalid URL
    }
  }
  if (
    process.env.NODE_ENV !== 'production' ||
    process.env.ALLOW_DEV_SSO_CALLBACKS === 'true'
  ) {
    allowed.add('http://localhost:3000');
    allowed.add('http://localhost:3002');
    allowed.add('http://127.0.0.1:3000');
    allowed.add('http://127.0.0.1:3002');
  }
  return allowed;
}

export function resolveAppOriginFromRequest(request: Request): string {
  const allowed = getAllowedAppOrigins();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();

  if (host) {
    const proto = forwardedProto || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
    try {
      const candidate = new URL(`${proto}://${host}`).origin;
      if (allowed.has(candidate)) {
        return candidate;
      }
    } catch {
      // fall through
    }
  }

  try {
    const reqOrigin = new URL(request.url).origin;
    if (allowed.has(reqOrigin)) {
      return reqOrigin;
    }
  } catch {
    // fall through
  }

  const configured =
    process.env.SIMULARENA_ORIGIN || process.env.NEXT_PUBLIC_APP_URL;
  if (configured) {
    try {
      const cfgOrigin = new URL(configured).origin;
      if (allowed.has(cfgOrigin)) return cfgOrigin;
    } catch {
      // fall through
    }
  }

  return 'https://simulationarena.codeplusacademy.in';
}

export function isSameOriginMutation(request: Request): boolean {
  const expectedOrigin = resolveAppOriginFromRequest(request);
  const secFetchSite = (request.headers.get('sec-fetch-site') || '').trim().toLowerCase();
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  const originHeader = (request.headers.get('origin') || '').trim();
  if (originHeader) {
    try {
      return new URL(originHeader).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  // Fallback for same-origin requests without Origin header when browser explicitly attests same-origin
  if (secFetchSite === 'same-origin') {
    return true;
  }

  return false;
}

export function getCookieOptions(
  maxAgeSeconds: number,
  path = '/',
  isHttps?: boolean,
): {
  httpOnly: true;
  secure: boolean;
  sameSite: 'lax';
  path: string;
  maxAge: number;
} {
  const secure =
    typeof isHttps === 'boolean'
      ? isHttps
      : process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path,
    maxAge: maxAgeSeconds,
  };
}

export function isRequestSecure(request: Request): boolean {
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  if (forwardedProto) return forwardedProto === 'https';
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return process.env.NODE_ENV === 'production';
  }
}

export async function verifyBffSessionFromCookieValue(
  rawCookieValue: string | undefined | null,
  fetchImpl: typeof fetch = fetch,
): Promise<BffSessionCheckResult> {
  const sealed = unsealCookiePayload<SealedAppSession>(rawCookieValue);
  if (
    !sealed ||
    typeof sealed.appToken !== 'string' ||
    !sealed.appToken ||
    typeof sealed.userId !== 'string' ||
    !sealed.userId ||
    typeof sealed.expiresAt !== 'number' ||
    sealed.expiresAt <= Date.now()
  ) {
    return {
      authenticated: false,
      clearCookie: Boolean(rawCookieValue),
      statusCode: 401,
      error: 'No valid Simulation Arena session.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetchImpl(`${getFocusgramApiBaseUrl()}/auth/sso/session`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${sealed.appToken}`,
        'User-Agent': 'SimulArena-BFF/1.0 (+https://simulationarena.codeplusacademy.in)',
      },
      cache: 'no-store',
      signal: controller.signal,
    });

    if (res.status === 401 || res.status === 403) {
      return {
        authenticated: false,
        clearCookie: true,
        statusCode: res.status as 401 | 403,
        error: 'Simulation Arena session expired or revoked.',
      };
    }

    if (!res.ok) {
      return {
        authenticated: false,
        clearCookie: false,
        statusCode: 503,
        error: `FocusGram session verification failed (${res.status}).`,
      };
    }

    const payload = (await res.json()) as {
      authenticated?: boolean;
      user?: unknown;
      session?: {
        appSessionId?: string;
        clientId?: string;
        audience?: string;
        scopes?: string[];
        expiresAt?: string;
      };
    };

    if (!payload?.authenticated || payload.session?.audience !== SSO_CLIENT_ID) {
      return {
        authenticated: false,
        clearCookie: true,
        statusCode: 401,
        error: 'Session audience or authentication claim invalid.',
      };
    }

    const user = normalizeVerifiedFocusgramIdentity(payload.user);
    if (!user || user.id !== sealed.userId) {
      return {
        authenticated: false,
        clearCookie: true,
        statusCode: 401,
        error: 'Verified FocusGram identity mismatch or incomplete payload.',
      };
    }

    return {
      authenticated: true,
      user,
      appToken: sealed.appToken,
      appSessionId: payload.session.appSessionId || sealed.appSessionId,
      session: {
        appSessionId: payload.session.appSessionId || sealed.appSessionId,
        clientId: payload.session.clientId || SSO_CLIENT_ID,
        audience: payload.session.audience || SSO_CLIENT_ID,
        scopes: Array.isArray(payload.session.scopes)
          ? payload.session.scopes.filter((s): s is string => typeof s === 'string')
          : [],
        expiresAt:
          payload.session.expiresAt || new Date(sealed.expiresAt).toISOString(),
      },
    };
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return {
      authenticated: false,
      clearCookie: false,
      statusCode: 503,
      error: isTimeout
        ? 'FocusGram session verification timed out. Access remains locked.'
        : 'FocusGram verification authority is unreachable. Access remains locked.',
    };
  } finally {
    clearTimeout(timer);
  }
}
