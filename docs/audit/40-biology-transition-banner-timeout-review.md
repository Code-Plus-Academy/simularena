# SimulArena — Biology Transition Banner Timeout Review

**Audit date:** 2026-10-31 03:50 IST  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static source inspection of the biological state engine's snapshot/update path and the Biology HUD's transition-banner effect. No browser run, component test, screenshot, or profiling was performed.

## Finding

**P2 — The transition banner's auto-dismiss timer is reset by ordinary simulation snapshots.**

The HUD intends to show a momentary transition banner for 3.5 seconds. However:

- `BiologicalStateEngine.update()` emits a state change on every simulation tick.
- `getSnapshot()` clones `recentEvents` into a new array for every emitted snapshot.
- `MitosisHUD` uses `recentEvents` as the effect dependency, sets the banner, and schedules a 3.5-second timeout.
- React cleans up the previous effect when the dependency changes, cancelling the prior timeout.

During automatic playback, the array identity changes on every tick even when the latest event itself is unchanged. The timeout is continually restarted, so the banner can remain visible for the entire playback session and only dismiss after updates stop.

## Source evidence

- [BiologicalStateEngine.update](../../bio/MITOSIS-/core/BiologicalStateEngine.ts) — tick update and state emission.
- [BiologicalStateEngine.getSnapshot](../../bio/MITOSIS-/core/BiologicalStateEngine.ts) — cloned `recentEvents` array in each snapshot.
- [MitosisHUD.tsx](../../bio/MITOSIS-/components/MitosisHUD.tsx) — event-banner effect and 3.5-second timeout.
- GitHub issue [#36](https://github.com/Code-Plus-Academy/simularena/issues/36).

## Learner-facing impact

A persistent banner may obscure a portion of the 3D hero and compete with the phase/HUD hierarchy. It also makes transition feedback less momentary and predictable than the UI design intends. This is a UI timer lifecycle defect; it does not imply that the biological event model itself is wrong.

## Recommended remediation

1. Key the banner effect by a stable event identifier (such as `recentEvents[0]?.id`), not the cloned array identity.
2. Preserve a stable event payload and schedule the timeout only when a genuinely new event arrives.
3. Ensure reset, process switch, unmount, and a subsequent event cancel or replace the timer intentionally.
4. Avoid using render-frame or tick-frequency changes as an implicit banner lifetime control.

## Acceptance criteria

- [ ] Banner appears on a new event and auto-dismisses after the intended 3.5 seconds while playback continues.
- [ ] Repeated phase-progress snapshots for the same event do not restart the timeout.
- [ ] A new event replaces the previous banner and starts a fresh timeout.
- [ ] Reset/process switch/unmount cleanup is deterministic.
- [ ] Component tests use fake timers and repeated snapshot updates.
- [ ] Browser E2E confirms dismissal during playback and confirms the banner does not obstruct critical controls or geometry.

## Audit/repository status

This document records a source-level finding only. No application source, tests, production build, browser E2E, visual capture, or performance measurement was performed.
