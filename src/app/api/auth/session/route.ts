import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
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
    const result = await verifyBffSessionFromCookieValue(rawCookie);

    if (result.authenticated) {
      return NextResponse.json(
        {
          authenticated: true,
          user: result.user,
          session: result.session,
        },
        {
          status: 200,
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate, private',
          },
        },
      );
    }

    const response = NextResponse.json(
      {
        authenticated: false,
        error: result.error,
      },
      {
        status: result.statusCode,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, private',
        },
      },
    );

    if (result.clearCookie) {
      response.cookies.set(SESSION_COOKIE_NAME, '', getCookieOptions(0, '/', secure));
    }

    return response;
  } catch (err) {
    const status = err instanceof SessionConfigError ? 503 : 500;
    return NextResponse.json(
      {
        authenticated: false,
        error: 'Session verification unavailable. Access remains locked.',
      },
      {
        status,
        headers: { 'Cache-Control': 'no-store, private' },
      },
    );
  }
}
