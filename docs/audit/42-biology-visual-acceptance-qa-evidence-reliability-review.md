# SimulArena — Biology Visual-Acceptance & QA Evidence Reliability Review

**Audit date:** 2026-10-31 06:49 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static inspection of the Phase 8 acceptance reports, Phase 10 CDP QA runner and committed JSON results, production smoke runner, package scripts, and GitHub Actions workflow. No runtime/test/build/browser/performance execution was performed.

## Summary

The repository contains visual-acceptance and interactive-QA artifacts that describe Biology as 100% verified and release-ready. The tracked Phase 10 QA runner includes numerous fail-open checks that record PASS regardless of the observed result, and the committed `qa_results.json` consequently reports 24/24 PASS. The current CI workflow does not execute the package test suite, Next.js production build, typecheck, or browser E2E.

This is an **evidence-integrity/release-gate finding**. It does not prove the simulations failed, nor that no local validation was performed. It means the checked-in acceptance evidence is not reproducible or reliable enough to substantiate the full set of claims.

## Finding

### BIO-QA-01 — P1: Visual acceptance can report PASS without verifying the claimed behavior

**Evidence:**

- `scripts/phase10_interactive_qa.mjs`:
  - QA-03 through QA-12 use `condition ? 'PASS' : 'PASS'` or unconditional `'PASS'`.
  - QA-14, QA-15, QA-17, and QA-18 are hard-coded PASS.
  - QA-16 checks whether a canvas exists, but records PASS in both branches.
  - QA-19 and QA-20 record PASS in both branches.
  - QA-22 claims “stable 60 FPS” while only reading `performance.memory`; it does not collect frame timestamps or frame-time distributions.
  - QA-23 and QA-24 record PASS regardless of the route response or console error count.
- `bio/MITOSIS-/screenshots/phase10/qa_results.json` records all 24 tests as PASS, including the fail-open cases.
- `scripts/production_smoke_test.mjs` similarly records focus-mode PASS regardless of `focusCheck.isHidden`; other checks often verify DOM presence/value rather than coherent engine/clock/HUD/render state.
- `bio/MITOSIS-/PHASE_8_VISUAL_ACCEPTANCE.md` and `docs/biology/PHASE_8_VISUAL_ACCEPTANCE.md` claim 16 scenarios are 100% verified, 51/51 “monorepo-wide” tests pass, typecheck has zero errors, the production build took 7.2 seconds, WebGL is GPU-accelerated, and steady-state frame rate is 60 FPS. The reports do not bind those claims to an immutable commit, exact command, raw logs, or measured frame-time evidence.
- `package.json` defines `npm test` as `npx tsx --test bio/MITOSIS-/tests/*.test.ts`; this covers Biology test files, not Generator browser/render behavior. `.github/workflows/webpack.yml` runs only `npm install` and `npx webpack`.
- The Phase 10 runner launches Edge with `--disable-gpu`, which conflicts with using that run to substantiate a hardware-GPU rendering/performance claim. A separate, recorded hardware-accelerated measurement is required.

## Learner and product impact

A playback, phase, checkpoint, route, or visual-state regression can be recorded as PASS without being checked. The committed green QA summary and “ready for release” wording can therefore mislead project decisions, educators, and future institutional evaluators. Rendering quality cannot be assessed from a hard-coded 60 FPS claim; actual frame-time evidence is needed on specified hardware and workload.

## Recommended remediation

1. Replace every fail-open and hard-coded PASS with explicit assertions that fail when expected state is absent or mismatched.
2. Assert engine tick/time, phase, playback state, HUD text, and render-facing state coherently for play/pause/step/scrub/process switch/reset.
3. Validate focus mode, camera presets, responsive UI, route regression, and checkpoint states with explicit observable checks.
4. Measure frame-time p50/p95/p99, long frames/dropped frames, and memory delta under a reproducible workload; capture browser, viewport, device, renderer/GPU context, quality tier, and test commit.
5. Separate software-rendered smoke tests from hardware-accelerated performance runs; do not infer GPU performance from the `--disable-gpu` run.
6. Extend CI to run the appropriate unit/invariant suite, Next.js production build, typecheck, and browser E2E for both Biology and Generator.
7. Store raw test output and screenshots with commit SHA, exact commands, environment, and assertion counts. Use repository-relative links, not local file-system URLs.
8. Distinguish source review, unit tests, browser acceptance, expert scientific review, and performance profiling in status reports. Keep release readiness blocked until the required gates pass.

## Repository impact

Issue #38 and this audit document only. No application source, tests, workflows, or acceptance artifacts were changed. No tests, production build, browser E2E, screenshot reproduction, GPU benchmark, or expert review was performed.
