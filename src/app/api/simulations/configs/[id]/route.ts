import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  getCookieOptions,
  getFocusgramApiBaseUrl,
  isRequestSecure,
  isSameOriginMutation,
  SESSION_COOKIE_NAME,
  SessionConfigError,
  verifyBffSessionFromCookieValue,
} from '@/lib/serverSession';

export const dynamic = 'force-dynamic';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: 'CSRF_ORIGIN_MISMATCH' },
      { status: 403, headers: { 'Cache-Control': 'no-store, private' } },
    );
  }

  const secure = isRequestSecure(request);

  try {
    const { id } = await context.params;
    if (!UUID_REGEX.test(String(id || ''))) {
      return NextResponse.json(
        { error: 'INVALID_CONFIG_ID' },
        { status: 400, headers: { 'Cache-Control': 'no-store, private' } },
      );
    }

    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const session = await verifyBffSessionFromCookieValue(rawCookie);

    if (!session.authenticated) {
      const res = NextResponse.json(
        { error: 'UNAUTHORIZED', message: session.error },
        { status: session.statusCode, headers: { 'Cache-Control': 'no-store, private' } },
      );
      if (session.clearCookie) {
        res.cookies.set(SESSION_COOKIE_NAME, '', getCookieOptions(0, '/', secure));
      }
      return res;
    }

    const upstream = await fetch(
      `${getFocusgramApiBaseUrl()}/sso/simularena/configs/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${session.appToken}`,
        },
        cache: 'no-store',
      },
    );

    const data: unknown = await upstream.json().catch(() => ({ error: 'UPSTREAM_ERROR' }));
    return NextResponse.json(data, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store, private' },
    });
  } catch (err) {
    const status = err instanceof SessionConfigError ? 503 : 500;
    return NextResponse.json(
      { error: 'CONFIG_DELETE_FAILED' },
      { status, headers: { 'Cache-Control': 'no-store, private' } },
    );
  }
}
