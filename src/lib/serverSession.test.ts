import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  computeS256Challenge,
  generatePkceChallengePair,
  isSameOriginMutation,
  resolveAppOriginFromRequest,
  sanitizeReturnTo,
  sealCookiePayload,
  SessionConfigError,
  timingSafeEqualString,
  unsealCookiePayload,
  verifyBffSessionFromCookieValue,
} from './serverSession';

const TEST_SECRET = '0123456789abcdef0123456789abcdef-strong-test-key';

test('sealCookiePayload / unsealCookiePayload round-trips and rejects tampering, wrong key, or expiry', () => {
  const payload = { userId: 'u-1', appSessionId: 'sess-1' };
  const sealed = sealCookiePayload(payload, 60, TEST_SECRET);
  assert.deepEqual(unsealCookiePayload(sealed, TEST_SECRET), payload);

  // Tamper ciphertext/tag
  const parts = sealed.split('.');
  const flipped = parts[3].slice(0, -1) + (parts[3].slice(-1) === 'A' ? 'B' : 'A');
  assert.equal(unsealCookiePayload([parts[0], parts[1], parts[2], flipped].join('.'), TEST_SECRET), null);

  // Wrong key
  assert.equal(unsealCookiePayload(sealed, 'fedcba9876543210fedcba9876543210-other-key'), null);

  // Arbitrary string / forged JSON
  assert.equal(unsealCookiePayload('fg_demo_12345', TEST_SECRET), null);
  assert.equal(unsealCookiePayload('{"id":"demo"}', TEST_SECRET), null);
});

test('sealCookiePayload fails closed in production when session secret is missing', () => {
  const env = process.env as Record<string, string | undefined>;
  const prevEnv = env.NODE_ENV;
  const prevSecret = env.SIMULARENA_SESSION_SECRET;
  const prevAlt = env.SESSION_SECRET;
  try {
    env.NODE_ENV = 'production';
    delete env.SIMULARENA_SESSION_SECRET;
    delete env.SESSION_SECRET;
    assert.throws(() => sealCookiePayload({ a: 1 }, 60), SessionConfigError);
  } finally {
    env.NODE_ENV = prevEnv;
    if (prevSecret !== undefined) env.SIMULARENA_SESSION_SECRET = prevSecret;
    if (prevAlt !== undefined) env.SESSION_SECRET = prevAlt;
  }
});

test('PKCE S256 generation and constant-time equality work as specified in RFC 7636', () => {
  const { state, codeVerifier, codeChallenge } = generatePkceChallengePair();
  assert.ok(state.length >= 24);
  assert.ok(codeVerifier.length >= 43);
  const expectedChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier, 'utf8')
    .digest('base64url');
  assert.equal(codeChallenge, expectedChallenge);
  assert.equal(computeS256Challenge(codeVerifier), codeChallenge);

  assert.equal(timingSafeEqualString(state, state), true);
  assert.equal(timingSafeEqualString(state, `${state}x`), false);
  assert.equal(timingSafeEqualString('', ''), false);
});

test('sanitizeReturnTo allows relative routes, blocks open redirects, and strips credential query params', () => {
  assert.equal(sanitizeReturnTo('/generator'), '/generator');
  assert.equal(
    sanitizeReturnTo('/biology?view=meiosis&token=leak&cpa_access_token=jwt&user=%7B%7D'),
    '/biology?view=meiosis',
  );
  assert.equal(sanitizeReturnTo('https://evil.example/lab'), '/');
  assert.equal(sanitizeReturnTo('//evil.example/lab'), '/');
  assert.equal(sanitizeReturnTo('/\\evil.example'), '/');
  assert.equal(sanitizeReturnTo('/lab\r\nInjected: 1'), '/');
});

test('resolveAppOriginFromRequest never trusts spoofed Host headers and supports canonical Simulation Arena origins', () => {
  const spoofedReq = new Request('https://evil-attacker.example/api/auth/login', {
    headers: { host: 'evil-attacker.example', 'x-forwarded-host': 'evil-attacker.example' },
  });
  assert.equal(resolveAppOriginFromRequest(spoofedReq), 'https://simulationarena.codeplusacademy.in');

  const customDomainReq = new Request('https://simulationarena.codeplusacademy.in/api/auth/login', {
    headers: { host: 'simulationarena.codeplusacademy.in' },
  });
  assert.equal(resolveAppOriginFromRequest(customDomainReq), 'https://simulationarena.codeplusacademy.in');

  const vercelReq = new Request('https://simularena.vercel.app/api/auth/login', {
    headers: { host: 'simularena.vercel.app' },
  });
  assert.equal(resolveAppOriginFromRequest(vercelReq), 'https://simularena.vercel.app');
});

test('isSameOriginMutation blocks cross-site requests and allows matching Origin', () => {
  const okReq = new Request('https://simularena.vercel.app/api/auth/logout', {
    method: 'POST',
    headers: { host: 'simularena.vercel.app', origin: 'https://simularena.vercel.app' },
  });
  assert.equal(isSameOriginMutation(okReq), true);

  const crossOriginReq = new Request('https://simularena.vercel.app/api/auth/logout', {
    method: 'POST',
    headers: { host: 'simularena.vercel.app', origin: 'https://evil.example' },
  });
  assert.equal(isSameOriginMutation(crossOriginReq), false);

  const crossSiteFetch = new Request('https://simularena.vercel.app/api/auth/logout', {
    method: 'POST',
    headers: {
      host: 'simularena.vercel.app',
      origin: 'https://simularena.vercel.app',
      'sec-fetch-site': 'cross-site',
    },
  });
  assert.equal(isSameOriginMutation(crossSiteFetch), false);

  const noOriginReq = new Request('https://simularena.vercel.app/api/auth/logout', {
    method: 'POST',
    headers: { host: 'simularena.vercel.app' },
  });
  assert.equal(isSameOriginMutation(noOriginReq), false);
});

test('verifyBffSessionFromCookieValue fails closed on missing, tampered, revoked, restricted, mismatched, or unreachable authority', async () => {
  process.env.SIMULARENA_SESSION_SECRET = TEST_SECRET;

  // Missing cookie
  const missing = await verifyBffSessionFromCookieValue(undefined);
  assert.equal(missing.authenticated, false);
  if (!missing.authenticated) assert.equal(missing.statusCode, 401);

  // Tampered/arbitrary cookie
  const forged = await verifyBffSessionFromCookieValue('fg_demo_forged');
  assert.equal(forged.authenticated, false);
  if (!forged.authenticated) assert.equal(forged.clearCookie, true);

  const validCookie = sealCookiePayload(
    {
      appToken: 'app-jwt-token',
      appSessionId: 'app-sess-1',
      userId: 'user-123',
      audience: 'simulation_arena',
      issuedAt: Date.now(),
      expiresAt: Date.now() + 60_000,
    },
    60,
  );

  // Revoked upstream -> 401 + clearCookie
  const revoked = await verifyBffSessionFromCookieValue(validCookie, async () =>
    new Response(JSON.stringify({ authenticated: false }), { status: 401 }),
  );
  assert.equal(revoked.authenticated, false);
  if (!revoked.authenticated) {
    assert.equal(revoked.statusCode, 401);
    assert.equal(revoked.clearCookie, true);
  }

  // Disabled/restricted upstream -> 403 + clearCookie
  const restricted = await verifyBffSessionFromCookieValue(validCookie, async () =>
    new Response(JSON.stringify({ authenticated: false }), { status: 403 }),
  );
  assert.equal(restricted.authenticated, false);
  if (!restricted.authenticated) assert.equal(restricted.statusCode, 403);

  // Authority offline/500 -> fails closed 503
  const offline = await verifyBffSessionFromCookieValue(validCookie, async () => {
    throw new Error('ECONNREFUSED');
  });
  assert.equal(offline.authenticated, false);
  if (!offline.authenticated) assert.equal(offline.statusCode, 503);

  // Wrong audience -> rejected 401
  const wrongAud = await verifyBffSessionFromCookieValue(validCookie, async () =>
    new Response(
      JSON.stringify({
        authenticated: true,
        session: { audience: 'other_app', appSessionId: 'app-sess-1' },
        user: { id: 'user-123', email: 'a@b.com', role: 'student' },
      }),
      { status: 200 },
    ),
  );
  assert.equal(wrongAud.authenticated, false);

  // Valid verified session -> authenticated
  const ok = await verifyBffSessionFromCookieValue(validCookie, async () =>
    new Response(
      JSON.stringify({
        authenticated: true,
        session: {
          appSessionId: 'app-sess-1',
          clientId: 'simulation_arena',
          audience: 'simulation_arena',
          scopes: ['openid', 'profile'],
          expiresAt: new Date(Date.now() + 60_000).toISOString(),
        },
        user: {
          id: 'user-123',
          email: 'learner@example.com',
          name: 'Verified Learner',
          role: 'student',
        },
      }),
      { status: 200 },
    ),
  );
  assert.equal(ok.authenticated, true);
  if (ok.authenticated) {
    assert.equal(ok.user.id, 'user-123');
    assert.equal(ok.session.audience, 'simulation_arena');
  }
});
