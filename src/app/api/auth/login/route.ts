import { NextResponse } from 'next/server';
import {
  generatePkceChallengePair,
  getCookieOptions,
  getFocusgramWebBaseUrl,
  isRequestSecure,
  resolveAppOriginFromRequest,
  sanitizeReturnTo,
  sealCookiePayload,
  SessionConfigError,
  SSO_CLIENT_ID,
  SSO_TX_TTL_SECONDS,
  TX_COOKIE_NAME,
  type SealedSsoTransaction,
} from '@/lib/serverSession';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const reqUrl = new URL(request.url);
    const mode = reqUrl.searchParams.get('mode') === 'register' ? 'register' : 'login';
    const returnTo = sanitizeReturnTo(
      reqUrl.searchParams.get('returnTo') || reqUrl.searchParams.get('next'),
    );

    const appOrigin = resolveAppOriginFromRequest(request);
    const redirectUri = `${appOrigin}/api/auth/callback`;
    const { state, codeVerifier, codeChallenge } = generatePkceChallengePair();
    const now = Date.now();

    const txPayload: SealedSsoTransaction = {
      state,
      codeVerifier,
      returnTo,
      redirectUri,
      createdAt: now,
      expiresAt: now + SSO_TX_TTL_SECONDS * 1000,
    };

    const sealedTx = sealCookiePayload(txPayload, SSO_TX_TTL_SECONDS);

    const authUrl = new URL(
      mode === 'register' ? '/register' : '/login',
      getFocusgramWebBaseUrl(),
    );
    authUrl.searchParams.set('app', SSO_CLIENT_ID);
    authUrl.searchParams.set('client_id', SSO_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('code_challenge', codeChallenge);
    authUrl.searchParams.set('code_challenge_method', 'S256');
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('scope', 'openid profile email simulations:read');

    const response = NextResponse.redirect(authUrl.toString(), { status: 302 });
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.cookies.set(
      TX_COOKIE_NAME,
      sealedTx,
      getCookieOptions(SSO_TX_TTL_SECONDS, '/api/auth', isRequestSecure(request)),
    );
    return response;
  } catch (err) {
    const status = err instanceof SessionConfigError ? 503 : 500;
    return NextResponse.json(
      { error: 'SSO_INIT_FAILED', message: 'Unable to start FocusGram sign-in flow.' },
      { status, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
