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

export async function GET(request: Request) {
  const secure = isRequestSecure(request);

  try {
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

    const reqUrl = new URL(request.url);
    const upstreamUrl = new URL(`${getFocusgramApiBaseUrl()}/sso/simularena/configs`);
    const cursor = reqUrl.searchParams.get('cursor');
    const limit = reqUrl.searchParams.get('limit');
    if (cursor) upstreamUrl.searchParams.set('cursor', cursor);
    if (limit) upstreamUrl.searchParams.set('limit', limit);

    const upstream = await fetch(upstreamUrl.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${session.appToken}`,
      },
      cache: 'no-store',
    });

    const data: unknown = await upstream.json().catch(() => ({ error: 'UPSTREAM_ERROR' }));
    return NextResponse.json(data, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store, private' },
    });
  } catch (err) {
    const status = err instanceof SessionConfigError ? 503 : 500;
    return NextResponse.json(
      { error: 'CONFIGS_UNAVAILABLE' },
      { status, headers: { 'Cache-Control': 'no-store, private' } },
    );
  }
}

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { error: 'CSRF_ORIGIN_MISMATCH' },
      { status: 403, headers: { 'Cache-Control': 'no-store, private' } },
    );
  }

  const secure = isRequestSecure(request);

  try {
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

    const body = (await request.json().catch(() => null)) as {
      name?: unknown;
      lab_type?: unknown;
      config?: unknown;
    } | null;

    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const labType = typeof body?.lab_type === 'string' ? body.lab_type.trim() : 'ac_generator';
    const config = body?.config;

    if (!name || name.length > 120) {
      return NextResponse.json(
        { error: 'INVALID_NAME' },
        { status: 422, headers: { 'Cache-Control': 'no-store, private' } },
      );
    }
    if (labType !== 'ac_generator' && labType !== 'biology') {
      return NextResponse.json(
        { error: 'INVALID_LAB_TYPE' },
        { status: 422, headers: { 'Cache-Control': 'no-store, private' } },
      );
    }
    if (!config || typeof config !== 'object' || Array.isArray(config)) {
      return NextResponse.json(
        { error: 'INVALID_CONFIG' },
        { status: 422, headers: { 'Cache-Control': 'no-store, private' } },
      );
    }

    const upstream = await fetch(`${getFocusgramApiBaseUrl()}/sso/simularena/configs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${session.appToken}`,
      },
      body: JSON.stringify({ name, lab_type: labType, config }),
      cache: 'no-store',
    });

    const data: unknown = await upstream.json().catch(() => ({ error: 'UPSTREAM_ERROR' }));
    return NextResponse.json(data, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store, private' },
    });
  } catch (err) {
    const status = err instanceof SessionConfigError ? 503 : 500;
    return NextResponse.json(
      { error: 'CONFIG_SAVE_FAILED' },
      { status, headers: { 'Cache-Control': 'no-store, private' } },
    );
  }
}
