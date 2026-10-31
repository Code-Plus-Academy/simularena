# SimulArena — Generator Screenshot Capture Reliability Review

**Audit date:** 2026-10-31 11:55 IST  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static inspection of the Generator navbar screenshot handler, React Three Fiber Canvas configuration, and repository code search. No runtime/test/build/browser execution was performed.

## Summary

The Generator exposes a **Snap** action that downloads the WebGL canvas using `HTMLCanvasElement.toDataURL()`. The R3F Canvas configuration does not opt into preserving the WebGL drawing buffer, and the repository has no separate frame-synchronized or render-target capture path.

WebGL defaults to `preserveDrawingBuffer=false`; the drawing buffer may be cleared after compositing. A capture initiated later from a UI click can therefore read an empty or transparent buffer rather than the scene the learner sees.

This is a **source-supported capture reliability risk**, not a browser-reproduced failure. The capture action is user-facing, so it should not be treated as functional until an actual downloaded image is verified.

## Finding

### GEN-UX-02 — P2: Generator Snap can capture an empty WebGL drawing buffer

**Evidence:**

- `src/components/ui/NavBar.tsx` (around lines 60–72) selects the first `canvas`, calls `canvas.toDataURL('image/png')`, and triggers a download anchor.
- `src/components/3d/GeneratorScene.tsx` (around lines 48–55) configures the R3F WebGL context with antialiasing, power preference and alpha, but does not set `preserveDrawingBuffer`.
- Repository code search found no `preserveDrawingBuffer` setting and no alternate `toDataURL` capture implementation.

## Learner impact

The Snap button may appear to work while producing a blank/transparent image. Learners may want to save a machine configuration, share a lab result, or include the rendered model in coursework. A silent empty download breaks that workflow and reduces confidence in the simulator.

## Recommended remediation

1. Reproduce the current capture behavior in a real browser at the reviewed source baseline.
2. Select and document a capture strategy: preserved drawing buffer, controlled render-to-target, or frame-synchronized capture.
3. Consider the memory/performance trade-offs of the chosen strategy; do not assume enabling `preserveDrawingBuffer` is cost-free.
4. Add a browser acceptance check that inspects the downloaded PNG's dimensions and non-transparent/non-background pixel content.
5. Verify capture after orbit, zoom, focus, and repeated capture actions.
6. Show actionable feedback if capture fails; avoid silently downloading an empty image.

## Acceptance criteria

- [ ] Snap produces a non-empty PNG containing the currently rendered Generator scene.
- [ ] Capture works reliably after camera orbit/zoom/focus transitions and repeated clicks.
- [ ] Browser E2E checks PNG dimensions and pixel content, not merely that a download was triggered.
- [ ] Capture failure is surfaced to the learner.
- [ ] Desktop and mobile browser/device behavior is tested.
- [ ] Performance/memory implications of the capture strategy are measured and recorded.

## Repository impact

- GitHub issue [#40](https://github.com/Code-Plus-Academy/simularena/issues/40) and this audit document only.
- No application source, tests, CI workflow, or simulation behavior was changed.
- No tests, production build, browser E2E, screenshot capture, or GPU profiling was run.

## Audit context

This finding supplements the existing visual-evidence release gate [#13](https://github.com/Code-Plus-Academy/simularena/issues/13), rendering recovery/performance issue [#9](https://github.com/Code-Plus-Academy/simularena/issues/9), and QA evidence reliability gate [#38](https://github.com/Code-Plus-Academy/simularena/issues/38). Release readiness remains unverified.
