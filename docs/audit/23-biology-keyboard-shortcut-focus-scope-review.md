# Biology Keyboard Shortcut Focus-Scope Review

**Audit date:** 30 October 2026  
**Reviewed source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Related issue:** [#18 — Scope Biology keyboard shortcuts so focused controls remain operable](https://github.com/Code-Plus-Academy/simularena/issues/18)  
**Related backlog:** [#10 accessibility/focus](https://github.com/Code-Plus-Academy/simularena/issues/10), [#4 camera/touch controls](https://github.com/Code-Plus-Academy/simularena/issues/4)

## Finding

The Biology explorer installs a window-level keyboard handler in
`bio/MITOSIS-/components/MitosisVerticalSliceView.tsx`. It excludes only
`INPUT` and `TEXTAREA` targets, then handles Space, ArrowLeft, and ArrowRight
with `preventDefault()` to toggle playback or step the simulation.

The mounted playback controls in
`bio/MITOSIS-/components/TimelineScrubber.tsx` include native phase buttons,
play/pause, speed buttons, Reset, and an `input[type=range]` timeline.

## User-visible interaction conflicts

- Space pressed on a focused phase/speed/reset button bubbles to the window
  handler and is consumed as Play/Pause instead of activating the control.
- ArrowLeft/ArrowRight on the focused range input are consumed as simulation
  step commands instead of moving the native slider thumb.
- Selects, contenteditable elements, dialog controls, and other interactive
  targets are not explicitly excluded from the global shortcut scope.

This is a source-confirmed keyboard interaction conflict. Browser reproduction,
assistive-technology testing, and full accessibility conformance have not been
performed.

## Impact

Keyboard users can trigger the wrong action while navigating the simulation.
The conflict is especially disruptive in the timeline because its native arrow
key behavior competes with simulation stepping. This undermines keyboard-only
operation even where controls have accessible names.

## Acceptance criteria

1. Global shortcuts run only when the simulation shell/canvas is the intended
   active target and no interactive control owns the keystroke.
2. Preserve native Space/Enter activation for buttons and links.
3. Preserve arrow-key adjustment for range sliders and other native controls.
4. Exclude inputs, textareas, selects, contenteditable elements, sliders,
   dialogs, and other appropriate interactive targets.
5. Add keyboard regression tests for Play/Pause, phase selection, speed pills,
   timeline scrubbing, Reset, dialogs, and typing.
6. Verify keyboard-only operation and visible focus together with issue #10.

## Next validation

- Browser E2E: focus each control and press Space/Enter/ArrowLeft/ArrowRight;
  assert the control action occurs and playback does not change unexpectedly.
- Verify shortcut behavior while the canvas/simulation shell has focus.
- Run an accessibility scan and keyboard-only walkthrough at desktop and mobile
  breakpoints; record browser, viewport, commit, and outcomes.

## Status and limitations

This is a static source review and issue/documentation update. No application
source was changed, and no test, build, browser E2E, screen-reader review,
or accessibility audit was executed. The issue must remain open until its
acceptance criteria have evidence.
