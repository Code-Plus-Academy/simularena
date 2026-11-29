import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { normalizeVerifiedFocusgramIdentity } from '@/context/focusgramAuthPolicy';
import {
  DEFAULT_SESSION_TTL_SECONDS,
  getCookieOptions,
  getFocusgramApiBaseUrl,
  isRequestSecure,
  resolveAppOriginFromRequest,
  sanitizeReturnTo,
  sealCookiePayload,
  SessionConfigError,
  SESSION_COOKIE_NAME,
  SSO_CLIENT_ID,
  timingSafeEqualString,
  TX_COOKIE_NAME,
  unsealCookiePayload,
  type SealedAppSession,
  type SealedSsoTransaction,
} from '@/lib/serverSession';

export const dynamic = 'force-dynamic';

function buildFailureRedirect(appOrigin: string, code: string, secure: boolean) {
  const dest = new URL('/', appOrigin);
  dest.searchParams.set('auth_error', code);
  const res = NextResponse.redirect(dest.toString(), { status: 302 });
  res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.headers.set('Referrer-Policy', 'no-referrer');
  res.cookies.set(TX_COOKIE_NAME, '', getCookieOptions(0, '/api/auth', secure));
  return res;
}

export async function GET(request: Request) {
  const appOrigin = resolveAppOriginFromRequest(request);
  const secure = isRequestSecure(request);

  try {
    const reqUrl = new URL(request.url);
    const providerError = reqUrl.searchParams.get('error');
    const code = (reqUrl.searchParams.get('code') || '').trim();
    const state = (reqUrl.searchParams.get('state') || '').trim();

    const cookieStore = await cookies();
    const rawTxCookie = cookieStore.get(TX_COOKIE_NAME)?.value;
    const tx = unsealCookiePayload<SealedSsoTransaction>(rawTxCookie);

    if (providerError) {
      return buildFailureRedirect(appOrigin, 'access_denied', secure);
    }

    if (
      !tx ||
      !code ||
      !state ||
      !timingSafeEqualString(state, tx.state) ||
      typeof tx.expiresAt !== 'number' ||
      tx.expiresAt <= Date.now()
    ) {
      return buildFailureRedirect(appOrigin, 'invalid_state', secure);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    let tokenResponse: Response;
    try {
      tokenResponse = await fetch(`${getFocusgramApiBaseUrl()}/auth/sso/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'SimulArena-BFF/1.0 (+https://simulationarena.codeplusacademy.in)',
        },
        body: JSON.stringify({
          grant_type: 'authorization_code',
          client_id: SSO_CLIENT_ID,
          redirect_uri: tx.redirectUri,
          code,
          code_verifier: tx.codeVerifier,
          state,
        }),
        cache: 'no-store',
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (!tokenResponse.ok) {
      const contentType = tokenResponse.headers.get('content-type') || '';
      const cfMitigated = tokenResponse.headers.get('cf-mitigated') || '';
      const rawText = await tokenResponse.text().catch(() => '');
      let backendError = '';
      if (contentType.includes('application/json') && rawText) {
        try {
          const parsed = JSON.parse(rawText) as { error?: unknown };
          if (typeof parsed?.error === 'string') {
            backendError = parsed.error.trim();
          }
        } catch {
          // ignore parse failure
        }
      }

      console.error('[SimulArena SSO Callback] Token exchange rejected', {
        status: tokenResponse.status,
        backendError: backendError || null,
        cfMitigated: cfMitigated || null,
        contentType,
      });

      const backendErrorMap: Record<string, string> = {
        EMAIL_NOT_VERIFIED: 'email_not_verified',
        ACCOUNT_DEACTIVATED: 'account_deactivated',
        SESSION_REVOKED: 'session_revoked',
        CLIENT_REVOKED: 'client_revoked',
        INVALID_CLIENT: 'client_revoked',
        CLIENT_MISMATCH: 'client_revoked',
        INVALID_REDIRECT_URI: 'redirect_uri_mismatch',
        REDIRECT_URI_MISMATCH: 'redirect_uri_mismatch',
      };

      let errCode = 'token_exchange_failed';
      if (tokenResponse.status === 403) {
        if (backendError && backendErrorMap[backendError]) {
          errCode = backendErrorMap[backendError];
        } else if (cfMitigated || !contentType.includes('application/json')) {
          errCode = 'upstream_waf_blocked';
        } else {
          errCode = 'access_forbidden';
        }
      }
      return buildFailureRedirect(appOrigin, errCode, secure);
    }

    const tokenPayload = (await tokenResponse.json()) as {
      app_token?: string;
      access_token?: string;
      app_session_id?: string;
      expires_in?: number;
      audience?: string;
      user?: unknown;
    };

    const appToken = (tokenPayload.app_token || tokenPayload.access_token || '').trim();
    const appSessionId = (tokenPayload.app_session_id || '').trim();
    const user = normalizeVerifiedFocusgramIdentity(tokenPayload.user);

    if (
      !appToken ||
      !appSessionId ||
      tokenPayload.audience !== SSO_CLIENT_ID ||
      !user
    ) {
      return buildFailureRedirect(appOrigin, 'invalid_identity', secure);
    }

    const ttlSeconds =
      typeof tokenPayload.expires_in === 'number' &&
      tokenPayload.expires_in > 0 &&
      tokenPayload.expires_in <= DEFAULT_SESSION_TTL_SECONDS
        ? Math.floor(tokenPayload.expires_in)
        : DEFAULT_SESSION_TTL_SECONDS;

    const now = Date.now();
    const sessionData: SealedAppSession = {
      appToken,
      appSessionId,
      userId: user.id,
      audience: SSO_CLIENT_ID,
      issuedAt: now,
      expiresAt: now + ttlSeconds * 1000,
    };

    const sealedSession = sealCookiePayload(sessionData, ttlSeconds);
    const destination = new URL(sanitizeReturnTo(tx.returnTo), appOrigin).toString();

    const response = NextResponse.redirect(destination, { status: 302 });
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.cookies.set(TX_COOKIE_NAME, '', getCookieOptions(0, '/api/auth', secure));
    response.cookies.set(
      SESSION_COOKIE_NAME,
      sealedSession,
      getCookieOptions(ttlSeconds, '/', secure),
    );
    return response;
  } catch (err) {
    const code =
      err instanceof SessionConfigError ? 'server_config_error' : 'sso_callback_error';
    return buildFailureRedirect(appOrigin, code, secure);
  }
}
