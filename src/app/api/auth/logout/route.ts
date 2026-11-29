import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  getCookieOptions,
  getFocusgramApiBaseUrl,
  isRequestSecure,
  isSameOriginMutation,
  SESSION_COOKIE_NAME,
  TX_COOKIE_NAME,
  unsealCookiePayload,
  type SealedAppSession,
} from '@/lib/serverSession';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { ok: false, error: 'CSRF_ORIGIN_MISMATCH' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const secure = isRequestSecure(request);
  let revokedBackend = false;

  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const sealed = unsealCookiePayload<SealedAppSession>(rawCookie);

    if (sealed?.appToken) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(`${getFocusgramApiBaseUrl()}/auth/sso/revoke`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${sealed.appToken}`,
            'User-Agent': 'SimulArena-BFF/1.0 (+https://simulationarena.codeplusacademy.in)',
          },
          body: '{}',
          cache: 'no-store',
          signal: controller.signal,
        });
        revokedBackend = res.ok;
      } catch {
        revokedBackend = false;
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    // Best-effort revocation; local app session cookie is still cleared.
  }

  const response = NextResponse.json(
    {
      ok: true,
      scope: 'simulation_arena',
      revokedBackend,
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, private' },
    },
  );
  response.cookies.set(SESSION_COOKIE_NAME, '', getCookieOptions(0, '/', secure));
  response.cookies.set(TX_COOKIE_NAME, '', getCookieOptions(0, '/api/auth', secure));
  return response;
}
