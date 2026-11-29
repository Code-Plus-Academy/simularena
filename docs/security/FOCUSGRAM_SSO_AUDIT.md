# Simulation Arena × FocusGram — Authentication Audit, SSO Architecture & Hardening Report

**Updated:** 2026-11-30  
**Repositories:**
- `Code-Plus-Academy/simularena` (#52, #54, PR #53)
- `Code-Plus-Academy/Front-end` (#45, PR #46)
- `Code-Plus-Academy/Back-end` (#77; builds on #24 / PR #43)

---

## Executive summary

Simulation Arena is now integrated with FocusGram through an authoritative, fail-closed **OAuth 2.0 Authorization Code + PKCE (`S256`)** Backend-for-Frontend (BFF) architecture.

All guest/demo identities (`DEFAULT_DEMO_USERS`, `demoLogin()`, `fg_demo_*`), cached-profile authentication fallbacks (`cpa_user` alone), URL token/profile query handoffs, and client-side bearer storage (`focusgram_token`, `cpa_access_token`) have been permanently removed or actively purged.

A visitor cannot access any protected Simulation Arena laboratory UI or API without:
1. A verified active FocusGram identity session (`cpa_token` / MFA / OAuth on `https://www.codeplusacademy.in`),
2. An atomic single-use PKCE `S256` code exchange against FocusGram Backend (`POST /api/auth/sso/token`) bound to exact registered client `simulation_arena` and exact callback URI `https://simularena.vercel.app/api/auth/callback`, and
3. An encrypted (`AES-256-GCM`) first-party HttpOnly session cookie (`sa_session`) on Simulation Arena continuously verified server-side against `GET /api/auth/sso/session`.

---

## Live domain & cookie architecture findings

Inspection of deployment configuration and live DNS/TLS revealed two critical architectural constraints:
1. **Deployed hostname:** `Code-Plus-Academy/simularena` is hosted at **`https://simularena.vercel.app`** (`simularena.codeplusacademy.in` does not resolve in DNS).
2. **Cookie domain isolation:** `Back-end/backend/.env` configures `COOKIE_DOMAIN=.codeplusacademy.in` (`SameSite=none; Secure`). Because `simularena.vercel.app` is cross-site relative to `.codeplusacademy.in`, relying purely on browser third-party cookie delivery for `cpa_token` fails under modern browser tracking prevention.

The BFF pattern (`src/app/api/auth/*` on `simularena`) solves both constraints cleanly:
- Same-origin `sa_session` (`HttpOnly`, `Secure`, `SameSite=Lax`, `AES-256-GCM`) is reliable across all browsers on `simularena.vercel.app`.
- Server-to-server code exchange and session introspection against `api.codeplusacademy.in` keep all tokens and PKCE verifiers out of browser JS, `localStorage`, and URLs.

---

## Implemented security controls across repositories

### 1. FocusGram Backend (`Back-end`, Issue #77)
- **Registered client catalog (`backend/config/ssoClients.js`):** Immutable server registration for `simulation_arena` with exact callback URI validation (`https://simularena.vercel.app/api/auth/callback`; dev localhost callbacks allowed only when `NODE_ENV !== 'production' || ALLOW_DEV_SSO_CALLBACKS === 'true'`) and emergency `SSO_DISABLED_CLIENTS` kill switch.
- **Fail-closed atomic Redis store (`backend/lib/redis.js`, `backend/services/oauthStateService.js`):** Removed process-local `memoryStore` fallback; OAuth state and authorization codes use `GETDEL` / Lua single-use atomic consumption. Redis outage fails closed.
- **PKCE S256 & app-scoped sessions (`backend/services/ssoService.js`, `backend/routes/auth.js`):** Added `/api/auth/sso/client/:clientId`, `/api/auth/sso/authorize`, `/api/auth/sso/token`, `/api/auth/sso/session`, and `/api/auth/sso/revoke`, plus OAuth Google/GitHub PKCE transaction continuity and application entitlement checks. App revocation leaves global FocusGram sessions intact.
- **Protected Simulation Arena resource API (`backend/routes/ssoSimularena.js`, migration `20261130_simularena_sso_and_configs.sql`):** Independently validates `aud: 'simulation_arena'` sessions via `verifySsoAppSession`, enforces `user_id` ownership, soft delete (`deleted_at`), cursor pagination, and PostgreSQL RLS.
- **CORS (`backend/config/security.js`):** Explicitly allows exact `https://simularena.vercel.app` (no wildcards).
- **Security observability (`backend/services/securityEventService.js`):** Scrubbed structured security logs for auth, PKCE, and session events with zero secret/token logging.

### 2. FocusGram Frontend (`Front-end`, Issue #45 / PR #46)
- **Simulation Arena Login Redesign (`src/views/auth/Login.jsx`, `src/components/layout/AuthTerminalLayout.jsx`):** Implements accessible `"Continue to Simulation Arena"` heading & CTA, FocusGram × Simulation Arena co-branding, `"Forgot password?"`, `"Continue with Google"`, `"Continue with GitHub"`, `:focus-visible` outlines, and `prefers-reduced-motion` support.
- **Complete Credential Stripping (`src/utils/authRedirects.js`, `src/utils/navigation.js`, `src/context/AuthContext.jsx`, `src/components/layout/RouteWrappers.jsx`, `src/views/auth/RegisterFlow.jsx`):** Removed every code path that appended `token`, `cpa_access_token`, `cpa_refresh_token`, or serialized `user` JSON to redirect URLs (including `PublicOnlyRoute` and OAuth URL token handoff).
- **End-to-End PKCE Transaction Continuity (`Login.jsx`, `RegisterFlow.jsx`, `RecoveryFlow.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`, `RouteWrappers.jsx`):** Persists non-secret PKCE public transaction parameters across password login, MFA, Google/GitHub OAuth, onboarding, and password recovery, finishing via `POST /api/auth/sso/authorize` without issuing tokens in the URL.

### 3. Simulation Arena (`simularena`, Issues #52 & #54 / PR #53)
- **Guest/demo removal & legacy purge (`src/context/FocusgramAuthContext.tsx`, `src/context/focusgramAuthPolicy.ts`):** Zero demo users, demo buttons, or `localStorage` auth fallbacks; actively purges legacy storage keys and URL credentials.
- **BFF Auth & Session Crypto (`src/lib/serverSession.ts`, `src/app/api/auth/{login,callback,session,logout}/route.ts`, `src/proxy.ts`):**
  - `GET /api/auth/login` generates CSPRNG `state` + `code_verifier`, seals into `HttpOnly` `sa_sso_tx` cookie, redirects with `S256` `code_challenge`.
  - `GET /api/auth/callback` validates `timingSafeEqual` `state`, exchanges `code` + `code_verifier` server-to-server, seals `sa_session` cookie (`AES-256-GCM`), redirects cleanly with `Cache-Control: no-store` and `Referrer-Policy: no-referrer`.
  - `GET /api/auth/session` verifies `sa_session` live with FocusGram `/api/auth/sso/session` and fails closed on 401/403/5xx/timeout/mismatch.
  - `POST /api/auth/logout` enforces same-origin CSRF (`Origin`/`Sec-Fetch-Site`), revokes only the `simulation_arena` app session, clears `sa_session`, and broadcasts logout across open Simulation Arena tabs.
- **Server-protected resource APIs (`src/app/api/simulations/catalog/route.ts`, `src/app/api/simulations/configs/route.ts`, `src/app/api/simulations/configs/[id]/route.ts`):** Independently enforce verified `sa_session`, CSRF checks, input validation, and user-owned config isolation.
- **Theme-agnostic responsive Gate UI (`src/context/FocusgramAuthContext.tsx`, `tailwind.config.ts`):** Fixed Tailwind content glob (`./src/context/**/*.{js,ts,jsx,tsx,mdx}`) and migrated gate styling to CSS custom properties and `clamp()` typography.
- **Dependency remediation (Issue #54):** Deterministic upgrade from `next@^15.1.7` (`15.5.26`) to `next@^16.4.6` plus updated `postcss`, `postcss-selector-parser`, `sharp`, and `source-map-js` resolved **all 5 advisories (1 critical, 3 high, 1 moderate) down to `0 vulnerabilities`**, verified with `tsc --noEmit`, `npx webpack`, `npm test`, and `npm run test:auth-security`.

---

## Required deployment configuration (before merge/production rollout)

1. **Simulation Arena (Vercel):** Set `SIMULARENA_SESSION_SECRET` (32+ char CSPRNG secret — required in production; fail-closed otherwise), `SIMULARENA_ORIGIN=https://simularena.vercel.app`, `FOCUSGRAM_WEB_URL=https://www.codeplusacademy.in`, `FOCUSGRAM_API_BASE_URL=https://api.codeplusacademy.in/api`.
2. **FocusGram Backend:** Apply migration `backend/migrations/20261130_simularena_sso_and_configs.sql`, ensure Redis is healthy, and deploy `Back-end` PR before enabling production traffic against `simularena`.
3. **FocusGram Frontend:** Deploy `Front-end` PR #46 alongside or immediately before Simulation Arena PR #53.
