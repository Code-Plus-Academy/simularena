import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SIMULATION_CATALOG, SUBJECT_TABS } from '@/components/landing/simulationData';
import {
  getCookieOptions,
  isRequestSecure,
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

    return NextResponse.json(
      {
        tabs: SUBJECT_TABS,
        simulations: SIMULATION_CATALOG,
        viewer: {
          id: session.user.id,
          role: session.user.role,
        },
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store, private' },
      },
    );
  } catch (err) {
    const status = err instanceof SessionConfigError ? 503 : 500;
    return NextResponse.json(
      { error: 'CATALOG_UNAVAILABLE', message: 'Unable to authorize simulation catalog request.' },
      { status, headers: { 'Cache-Control': 'no-store, private' } },
    );
  }
}
