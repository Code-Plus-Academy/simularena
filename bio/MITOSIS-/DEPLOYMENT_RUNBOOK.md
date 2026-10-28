# Deployment Runbook: Cellular & Reproductive Division Platform

## 1. Overview & Objectives

This runbook provides unambiguous, step-by-step instructions for deploying, verifying, and maintaining the **Cellular & Reproductive Division Platform (`/biology`)** alongside the root **AC Generator Simulator (`/`)**.

It contains zero developer-hidden assumptions and is designed for reproducible deployment to Vercel, AWS Amplify, Docker, or any standard Node.js hosting platform.

---

## 2. Environment Requirements & Prerequisites

### 2.1 Hardware & Runtime Prerequisites
- **Node.js:** `v20.x` or `v22.x` or `v24.x` (LTS recommended)
- **Package Manager:** `npm` (v10+)
- **Operating System:** Linux, macOS, or Windows
- **WebGL Support:** Standard WebGL2 / OpenGL ES 3.0 compatible hardware in target client browsers.

### 2.2 Environment Variables
- No mandatory secrets or proprietary database credentials are required for the static simulation client.
- `NODE_ENV=production`

---

## 3. Installation & Clean Build Procedure

From the repository root directory (`Simulations_kapse_Toppers Academy`):

```bash
# 1. Clean installation of production and build dependencies
npm ci

# 2. Run automated test suite (56 tests across all biological engines)
npm test

# 3. Verify TypeScript type safety (strict mode)
npx tsc --noEmit

# 4. Generate optimized production build
npm run build
```

### Expected Build Output
- Build duration: ~20–30 seconds
- TypeScript compilation: 0 errors
- Static pages generated:
  - `/` (AC Generator root route)
  - `/_not-found` (Custom 404 handler)
  - `/biology` (Cellular Division Simulator)

---

## 4. Deployment Procedures

### 4.1 Deployment to Vercel
1. Connect the GitHub/GitLab repository to Vercel.
2. Set **Framework Preset** to `Next.js`.
3. Set **Root Directory** to `./`.
4. Ensure Build Command is `npm run build` and Output Directory is `.next`.
5. Deploy. Vercel automatically deploys both `/` and `/biology` as static edge-cached routes.

### 4.2 Deployment to Standalone Node / Docker
1. Build the application using `npm run build`.
2. Start the production server:
   ```bash
   npm run start -- -p 3000
   ```
3. Expose port 3000 behind an NGINX or Caddy reverse proxy with HTTP/2 and gzip/brotli compression enabled.

---

## 5. Production Smoke-Test Procedure

After deploying to the staging or production environment, execute the smoke verification:

### Automated Smoke Test
Run the automated headless smoke harness:
```bash
node scripts/production_smoke_test.mjs
```
Expected output: `SMOKE TEST RESULT: ALL PASSED (PRODUCTION READY)`.

### Manual Smoke Test Checklist
1. **Root Route (`/`):**
   - Open `/` in a fresh private browser window.
   - Verify AC Generator renders 3D coils, magnetic fields, and live sine waveform.
   - Click the "Launch Biology Explorer" or navigate to `/biology`.
2. **Biology Route (`/biology`):**
   - Verify 3D canvas loads with dark gradient background and centrosomes/chromosomes.
   - Press `Space` to play; observe continuous chromatin and spindle movement.
   - Drag the timeline scrubber forward to Metaphase, then backward to Prophase. Confirm smooth reverse motion.
   - Click an individual chromosome; confirm `ContextAwareInspector` opens with chromosome details.
   - Switch processes using the top bar: **MEIOSIS** $\to$ **OOGENESIS** $\to$ **SPERMATOGENESIS** $\to$ **MITOSIS**.
   - Press `KeyF` to test Focus Mode; confirm HUD chrome collapses for full 3D viewport. Press `KeyF` to restore.
   - Press `KeyT` to toggle light theme; confirm 3D lighting adapts.
   - Open browser developer tools (`F12`); confirm **0 console errors**.

---

## 6. Rollback Procedure

If a critical production defect is detected post-deployment:

### Immediate Rollback (Vercel)
1. Navigate to the **Deployments** tab on the Vercel dashboard.
2. Select the previous stable deployment (`v1.0.0-RC` or last green commit).
3. Click **Instant Rollback**. Traffic will instantly re-route to the prior build.

### Rollback (Git / Self-Hosted)
```bash
# Revert to previous release tag
git checkout tags/v1.0.0-RC

# Clean build and restart service
npm ci
npm run build
pm2 restart ac-generator-simulator || systemctl restart app
```

---

## 7. Post-Deployment Verification & Maintenance Policy

Following the `RELEASE_FREEZE.md` charter:
- **No speculative features or architectural rewrites** may be deployed to the frozen release.
- Permitted production updates are strictly limited to:
  1. `BUG`: Fixing a broken user journey or runtime crash.
  2. `SCIENTIFIC CORRECTION`: Fixing an explicit error against `CANONICAL_BIOLOGY_SPECIFICATION.md`.
  3. `SECURITY ISSUE`: Patching an upstream npm vulnerability.
  4. `DEPLOYMENT ISSUE`: Correcting hosting platform or CDN configuration.
- Any permitted change must pass `npm test`, `npx tsc --noEmit`, and `node scripts/production_smoke_test.mjs` before being deployed.
