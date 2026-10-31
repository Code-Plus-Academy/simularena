# SimulArena — Biology Guided-Learning Entry-Point Consistency Review

**Audit date:** 2026-10-31 (IST)  
**Application source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Static inspection of the Biology Explorer home, mode/navigation handlers, lesson registry, and overlay render conditions. No application execution or browser testing was performed.

## Summary

The Biology Guided Learn experience has multiple entry points that do not converge on a single lesson-launch contract. Home actions can enter Guided Learn without binding a lesson; the Global Navigation mode selector falls back to Mitosis for processes without registered lessons; and a previously active lesson can be reopened after the learner changes the simulation process.

This is a **P2 learner-flow and state-coherence finding**. The lesson UI, engine process, current phase, and rendered scene can diverge or the advertised Guided Learn action can appear to do nothing.

## Finding BIO-UX-06 — P2: Guided Learn entry points do not bind a compatible lesson

### Evidence

- `bio/MITOSIS-/components/BiologyExplorerHome.tsx` wires the “Start Guided Tour” button and the “Guided Learning Masterclasses” card to `onSelectMode('GUIDED_LEARN')`. The explicit lesson rows separately call `onStartGuidedLesson('lesson-mitosis-core')` and `onStartGuidedLesson('lesson-meiosis-core')`.
- `bio/MITOSIS-/components/MitosisVerticalSliceView.tsx` renders Home's `onSelectMode` as `setCurrentMode(m)`. That changes mode but does not set `activeLesson`. The overlay renders only when `currentMode === 'GUIDED_LEARN' && activeLesson`, so the Home CTA/card can leave the learner in Guided Learn without a lesson overlay.
- The Global Navigation mode handler starts the Meiosis lesson only when the current process is `MEIOSIS`; otherwise it starts the Mitosis lesson. Choosing Guided Learn from Oogenesis or Spermatogenesis therefore switches the canonical process to Mitosis.
- `ALL_GUIDED_LESSONS` in `bio/MITOSIS-/core/lessonData.ts` currently contains only the Mitosis and Meiosis lessons.
- `handleSwitchProcess()` does not invalidate or reconcile `activeLesson`. After starting a lesson, returning to Explore, switching process, and re-entering Guided Learn, the non-null old lesson can be reused even though its `lesson.process` no longer matches the engine process.

Tracked in GitHub issue [#44](https://github.com/Code-Plus-Academy/simularena/issues/44).

### Learner impact

- “Start Guided Tour” may transition the UI without showing a lesson.
- Guided Learn may silently change Oogenesis/Spermatogenesis to Mitosis.
- A stale lesson title, phase, target, or explanation can be paired with a different canonical process and 3D scene.

### Recommended remediation

1. Introduce one typed lesson-launch/selection contract and route every entry point through it.
2. Have the Home CTA open a lesson chooser or launch a documented default lesson; never enter Guided Learn without a bound lesson.
3. Key available lessons by process. If no lesson exists for the current process, preserve the selected process and clearly present available lessons or an explicit unavailable state—do not silently substitute Mitosis.
4. Reconcile lesson state on process/mode changes. Validate `activeLesson.process === engine.getProcess()` before rendering or resuming the overlay.
5. Keep canonical engine state authoritative; lesson selection should deliberately request a process change, not implicitly mutate it.

### Acceptance criteria

- [ ] Every Guided Learn entry point binds a compatible lesson or opens a lesson chooser before entering the mode.
- [ ] No path renders Guided Learn with a null lesson.
- [ ] No process is silently changed to Mitosis as a fallback.
- [ ] Re-entering Guided Learn after a process change selects a compatible lesson or chooser.
- [ ] Tests cover Home CTA, Home masterclass card, each process, Explore → process switch → Guided Learn, and Guided Learn → Explore → Guided Learn.
- [ ] Browser acceptance verifies lesson title, phase, target entity, engine process, and rendered scene remain coherent.

## Repository impact

- Created [GitHub issue #44](https://github.com/Code-Plus-Academy/simularena/issues/44) with source evidence and acceptance criteria.
- This audit document is documentation only.
- No application source, tests, or CI workflow was changed.
- No tests, production build, browser E2E, screenshot reproduction, accessibility scan, or educational pilot was run.

## Next audit priority

Continue simulation UI/UX and rendering acceptance: verify responsive overlay composition and control affordances in browser, then tie playback/HUD/lesson/geometry to the canonical engine state. Scientific-state integrity remains a release blocker; this finding does not replace the existing playback or meiosis issues.
