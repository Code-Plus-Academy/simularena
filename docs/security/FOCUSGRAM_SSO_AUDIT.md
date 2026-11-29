# Simulation Arena × FocusGram — Authentication Audit and Remediation Report

**Audit date:** 2026-11-29  
**Repository:** `Code-Plus-Academy/simularena`  
**Related tracking:** Simulation Arena #52, FocusGram Frontend #45, Backend #77  
**Status:** Immediate guest-removal/fail-closed frontend changes prepared in this branch. Full app-bound SSO migration and production verification remain open.

## Executive summary

The original Simulation Arena authentication guard contained a fail-open path. It could treat a cached browser profile as verified after FocusGram's `/auth/me` request failed, and it could manufacture a demo student identity from an arbitrary token. The client also exposed synthetic demo identities including an admin-shaped identity and showed Demo Student / Demo Faculty entry buttons.

This was not a reliable authentication boundary. The immediate remediation removes those guest/demo paths and allows the protected UI to render only after a successful, structurally valid FocusGram `/auth/me` response. Network errors, timeouts, 5xx responses and invalid identity payloads leave the guard locked. The UI is redesigned to clearly require FocusGram sign-in.

This branch is an important containment step, not the complete end-to-end SSO security project. Password/registration redirects no longer carry bearer tokens or user JSON; Simulation Arena rejects legacy query-string credentials and verifies only the HttpOnly API session cookie. A dedicated browser Authorization Code + PKCE S256 flow and exact application callback registration—particularly for Google/GitHub—are tracked separately in Backend #77 and Frontend #45.

## Evidence reviewed

### Simulation Arena
- `src/context/FocusgramAuthContext.tsx`
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `package.json`
- `README.md`

### FocusGram Frontend
- `src/views/auth/Login.jsx`
- `src/views/auth/RegisterFlow.jsx`
- `src/context/AuthContext.jsx`
- `src/utils/navigation.js`
- `src/components/layout/AuthTerminalLayout.jsx`

### FocusGram Backend
- `backend/routes/auth.js`
- `backend/services/oauthStateService.js`
- `backend/middleware/auth.js`
- `backend/utils/session.js`
- `backend/config/security.js`
- `backend/controllers/authController.js`

## Confirmed findings

### Critical: fabricated demo identities and credentials
The old Simulation Arena auth context included hard-coded demo profiles for student, educator, researcher and admin. `demoLogin()` generated an `fg_demo_...` token and set it as an authenticated browser user. The guard displayed direct Demo Student and Demo Faculty controls.

These tokens are not FocusGram-issued credentials and cannot establish identity.

### Critical: verification failure was fail-open
On startup the old context called FocusGram `/api/auth/me`. If it received 401/403 it cleared the session. But when the request failed due to network, timeout, CORS or an upstream error, the logic could accept the cached `cpa_user` profile. If no cached profile existed but any token was present, it created the default demo student.

A browser profile is not evidence of an active server session. An arbitrary token string is not evidence of an authorized user. An outage at the identity provider must deny access, not grant it.

### High: URL-supplied user data was trusted as profile input
The old context parsed `user` from URL query parameters and persisted that object. The new path removes the parameter but only derives identity from the JSON body returned by the authenticated FocusGram `/auth/me` request.

### High: only a client-side guard exists at the app root
`src/app/layout.tsx` wraps the application in `FocusgramAuthProvider` and `FocusgramAuthGuard`. No root Next middleware or server route guard was present in the inspected paths.

A React guard is useful for access UX but is not a server-side authorization boundary. It does not make already-delivered browser JavaScript secret, and it cannot protect any API or data endpoint that lacks independent authorization. Every protected server resource/API must validate the session and application entitlement itself.

### High: existing FocusGram redirect exposes credentials in URLs
The current FocusGram frontend login and registration completion code appends `token`, `cpa_access_token` and serialized `user` data to the redirect URL. URL credentials can leak through browser history, referrers, logs, analytics and copied URLs.

Simulation Arena currently strips those query parameters as soon as it initializes and verifies the token against FocusGram, but stripping after navigation does not undo prior URL exposure. The coordinated frontend and Simulation Arena changes now stop the password/registration redirect from passing those credentials; full OAuth app handoff still requires PKCE.

### High: browser SSO PKCE is still missing
Backend issue #24 and PR #43 improved OAuth state validation, allowlisted web origins and mobile one-time codes. Their PR description explicitly records that PKCE was deferred for the mobile flow. They do not provide the complete app-bound browser handoff now required by Simulation Arena.

The backend's current state/code service also performs separate get and delete operations. Concurrent consumers can race; the operation is not atomic. It has a process-memory fallback that is not appropriate for distributed authentication transactions.

## Changes in this branch

### `src/context/FocusgramAuthContext.tsx`
- Removed `DEFAULT_DEMO_USERS` and `demoLogin()`.
- Removed Demo Student and Demo Faculty UI.
- Removed cached profile and arbitrary-token fallbacks.
- Grants authenticated UI state only after FocusGram `/auth/me` returns a valid identity.
- Requires an ID and syntactically valid email in the verified identity payload.
- Fails closed for 401/403, malformed identity, timeout, network, CORS and server failures.
- Provides a retry action without unlocking the application.
- Removes untrusted URL `user` payloads and strips legacy credential parameters from the visible URL. The coordinated FocusGram frontend no longer sends those credentials for password login or registration.
- Does not read a bearer token from URL parameters or localStorage; `/auth/me` is called with `credentials: 'include'` and the HttpOnly session cookie.
- Removes legacy access-token/profile storage from Simulation Arena localStorage. Persistent access is expected to be backed by FocusGram's HttpOnly `cpa_token` cookie.
- Sends a best-effort server logout request and clears local UI state.
- Replaces the old gate with a high-contrast, mobile-friendly, explicit FocusGram verification screen.

### `src/context/focusgramAuthPolicy.ts`
- Adds a pure identity-normalization function used only on the server-verified `/auth/me` response.
- Does not create synthetic users or default privileged roles.

### `src/context/focusgramAuthPolicy.test.ts`
- Tests valid identity normalization.
- Rejects missing/malformed profile payloads.
- Verifies no privileged role is invented.

### `package.json`
- Adds `npm run test:auth-security`.

## Important compatibility and residual risks

1. **Password/registration bearer-token URL handoff has been removed in the coordinated frontend branch.** FocusGram login and registration now strip legacy `token`, access/refresh-token aliases, `cpa_access_token`, `focusgram_token` and serialized `user` parameters before navigating to another application. Simulation Arena no longer accepts query-string bearer tokens; it authenticates only through a credentialed `/auth/me` request using the backend's HttpOnly `cpa_token` cookie. Old bookmarked links containing tokens are cleaned from the address bar and are not accepted as authentication. Google/GitHub browser app callbacks still require the dedicated Authorization Code + PKCE flow in Backend #77.
2. **Cookie delivery must be verified on the production domains.** The backend auth middleware accepts the `cpa_token` cookie, and its cookie helper marks cookies HttpOnly and Secure in production. Confirm that production cookie domain, SameSite, Secure, CORS and credentials settings allow the Simulation Arena host to send that cookie to the API. If not, the correct outcome from this branch is a locked login screen, not a localStorage fallback.
3. **Client-only UI guard limitation remains.** Server routes and APIs must independently authorize users. Static client code can be downloaded by a browser; don't claim that a React guard makes source code inaccessible.
4. **The FocusGram login screen and redirect flow are coordinated in Frontend #45.** UI improvements are separate from the PKCE migration.
5. **Backend #77 is required for full SSO completion.** It covers registered client ID, exact callback URI, PKCE S256, atomic one-time code redemption, shared transaction storage and app-scoped session semantics.

## Verification status

GitHub Actions run #8 executed the new `npm run test:auth-security` step and the existing production build matrix:
- Node.js 18.x: authentication policy tests passed; production build passed.
- Node.js 20.x: authentication policy tests passed (3/3 in the captured TAP output); production build passed.
- Node.js 22.x: authentication policy tests passed; production build passed.

Workflow evidence:
- Initial verification run #8: https://github.com/Code-Plus-Academy/simularena/actions/runs/46236915190
- Latest code/documentation head run #12: https://github.com/Code-Plus-Academy/simularena/actions/runs/46237418572
- Latest cookie-only auth implementation and audit report run #13: https://github.com/Code-Plus-Academy/simularena/actions/runs/46237632212
- Latest code head, including local credential purge, run #15: https://github.com/Code-Plus-Academy/simularena/actions/runs/46237834051

Both runs passed the authentication-policy tests and production build on Node.js 18, 20 and 22.

The test suite currently contains three focused identity-normalization tests. It is not a substitute for integration tests of the provider, cookie/session, OAuth or protected API boundary. The workflow's `npm install` reported 5 dependency advisories (1 moderate, 3 high, 1 critical); their package identities and exploitability have not yet been reviewed. Do not describe dependencies as audit-clean.

Still required: broader `npm test`, authorization/session integration tests, cookie-domain validation, direct protected API authorization tests, and deployed negative/positive authentication verification.

Production verification still required:
- No session and no cookie → access denied.
- Old demo token or fabricated profile → access denied.
- Cached `cpa_user` alone → access denied.
- Invalid/expired/revoked cookie → access denied.
- Valid FocusGram HttpOnly session cookie → access granted only after `/auth/me` succeeds.
- Identity API offline/timeout/5xx → access remains locked; retry works after recovery.
- Logout revokes backend session and makes subsequent `/auth/me` fail.
- Direct protected APIs independently reject absent/invalid sessions.
- Verify cookie delivery on the actual production domain and browser.

## Related issues and implementation boundaries

- Simulation Arena removal of guest/demo access and fail-closed guard: https://github.com/Code-Plus-Academy/simularena/issues/52
- FocusGram login UI and credential handoff: https://github.com/Code-Plus-Academy/Front-end/issues/45
- Browser SSO PKCE and atomic auth-code redemption: https://github.com/Code-Plus-Academy/Back-end/issues/77
- Prior OAuth callback security (PKCE explicitly deferred in the implementation): https://github.com/Code-Plus-Academy/Back-end/issues/24 and https://github.com/Code-Plus-Academy/Back-end/pull/43

## Required merge gate

Do not merge the full security initiative until the Simulation Arena guard, FocusGram UI/handoff, Backend browser SSO, cookie-domain validation, direct protected API authorization, and negative-path tests have been reviewed together. The immediate guest-removal branch can be reviewed independently, but it must not be advertised as a complete secure SSO migration.
