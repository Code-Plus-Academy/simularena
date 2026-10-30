# SimulArena — Camera Semantic Zoom & Frame-Render Review

**Reviewed:** 2026-10-30 09:57 IST  
**PR/source ref:** `fix/biology-playback-clock` at `fbbfc565158a1936fe65721c8fe12ef7d18512d6`  
**Audit branch baseline:** `c880d42936f6db7c52e5826b8d207d321d7e367f`  
**Method:** Read-only source inspection of the mounted Biology view, camera controller, semantic zoom configuration, and spindle mesh. No application code changed; no browser, test, build, or performance run was performed.

## Summary

A focused review of the actual camera/render path confirms the existing UI/rendering backlog has concrete implementation-level mismatches. The most important is that several advertised semantic zoom targets are outside OrbitControls bounds, and the selected-entity focus path clamps camera distance to a value that prevents deep molecular focus. A second issue is that camera distance is pushed into React state from the render loop.

## Findings

### CAM-SEMZOOM-01 — P1/P2: Semantic zoom targets conflict with camera bounds

**Evidence:**
- `MitosisCameraController.tsx` defines `ZOOM_DISTANCES`: L0 human-body = 85 and L11 molecular machinery = 1.8 (lines 27–39).
- The same controller configures OrbitControls with `minDistance={2.0}` and `maxDistance={65.0}` (lines 146–147).
- The semantic zoom effect sets `desiredCamPos` to the selected distance, then calls `controls.update()`; OrbitControls enforces its bounds.

**Impact:** L0's 85-unit target is clamped to 65; L11's 1.8-unit target is clamped to 2.0. The advertised semantic zoom labels and camera distance cannot match exactly at these endpoints.

**Acceptance criteria:**
- Derive semantic targets and control bounds from one typed zoom configuration.
- Ensure each semantic level is reachable and has a clear subject framing.
- Add unit/integration checks for target distance versus allowed camera bounds.
- Capture visual evidence for L0 and L11 at supported viewport sizes.

### CAM-FOCUS-02 — P1: Focus action prevents close molecular inspection

**Evidence:**
- The target-focus effect preserves current camera distance but clamps it with `Math.max(12, Math.min(35, currentDist))` (line 104).
- Semantic zoom levels L7–L11 target distances 11, 7, 4.5, 2.8, and 1.8.

**Impact:** When the user focuses a selected entity while already at a molecular-scale distance, the focus transition uses at least 12 units. The camera moves away from the selected structure, undermining deep semantic zoom and inspection.

**Acceptance criteria:**
- Focus distance is determined by the selected entity/semantic level, not a fixed 12–35 range.
- Focus framing considers entity bounds and viewport aspect ratio.
- Browser tests cover focusing chromosomes, chromatids, kinetochores, and molecular-scale targets without clipping or jumping away.

### CAM-REACT-03 — P1: Camera distance updates React state on every frame

**Evidence:**
- `MitosisCameraController.tsx` invokes `onDistanceChange(dist)` from `useFrame` every render frame.
- `MitosisVerticalSliceView.tsx` passes `onDistanceChange={(d) => setCameraDistance(d)}` and feeds `cameraDistance` into `ChromosomeGenomeMesh`.

**Impact:** During camera motion, a per-frame value is written to React state, causing the parent view to rerender at frame cadence. That can trigger reconciliation across the large 3D scene tree and increase CPU/React work. This is a source-level performance risk; the actual frame-time impact is unmeasured.

**Acceptance criteria:**
- Keep transient camera distance in a ref or R3F store where possible.
- Publish UI/LOD changes only when a meaningful threshold is crossed (with hysteresis to prevent oscillation).
- Profile camera orbit, pan, zoom, and simulation playback with React commit and frame-time evidence.

### RENDER-RESOURCE-04 — P1: Spindle geometry dependencies omit Z coordinates; generated THREE resources lack explicit ownership

**Evidence:**
- Astral and interpolar line geometries use pole `position.z` in their points (around lines 95–99 and 123–124).
- The corresponding `useMemo` dependency arrays include pole X/Y but omit Z (around lines 105 and 129).
- K-fiber lines, `THREE.Line` instances, and `LineBasicMaterial` objects are constructed during mapped render output (around lines 179–234); no explicit disposal path is evident in this component.

**Impact:** A pole Z-coordinate change can leave astral/interpolar geometry stale. Repeated snapshot changes can also allocate line/material resources; resource growth is plausible but not confirmed without renderer/heap profiling.

**Acceptance criteria:**
- Include every geometry input coordinate in dependencies or use stable buffer updates.
- Establish explicit ownership and disposal for generated geometry/materials.
- Test Z-only pole movement and repeated phase/process/scrub cycles.
- Verify renderer memory/resource counts plateau rather than monotonically grow.

## Related existing issues

- [#4 — Align camera update strategy, semantic zoom and touch controls](https://github.com/Code-Plus-Academy/simularena/issues/4)
- [#5 — Fix spindle geometry dependencies and THREE resource lifecycle](https://github.com/Code-Plus-Academy/simularena/issues/5)
- [#9 — Add render failure recovery and adaptive graphics quality](https://github.com/Code-Plus-Academy/simularena/issues/9)
- [#13 — Capture fresh browser screenshots and visual acceptance evidence](https://github.com/Code-Plus-Academy/simularena/issues/13)

## Validation status

- [x] Mounted camera and rendering source inspected
- [x] Zoom targets compared against OrbitControls bounds
- [x] Focus distance clamp traced
- [x] Per-frame React state update traced
- [x] Spindle geometry dependencies and resource construction inspected
- [ ] Browser visual review at L0–L11
- [ ] Touch/trackpad interaction verification
- [ ] React commit/frame-time profiling
- [ ] GPU/heap resource profiling across repeated simulation cycles
- [ ] Adaptive DPR/device-tier performance measurement

## Repository impact

Audit document only. No application source changes, tests, builds, browser reproductions, performance measurements, or scientific expert review were performed. Existing issues #4 and #5 remain the implementation tracking items; no duplicate issues were created.
