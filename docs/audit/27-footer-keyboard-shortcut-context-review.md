# SimulArena — Footer Keyboard Shortcut Context Review

**Audit date:** 30 October 2026  \
**Application baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  \
**Related issues:** [#23 — Footer shortcut scope/label](https://github.com/Code-Plus-Academy/simularena/issues/23), [#18 — Biology shortcut focus scope](https://github.com/Code-Plus-Academy/simularena/issues/18), [#10 — Keyboard accessibility](https://github.com/Code-Plus-Academy/simularena/issues/10)

## Finding — P2: Landing-page shortcut guide is not route-contextual

### Evidence

In `src/components/landing/SimulArenaFooter.tsx`:

- The footer is part of the landing page.
- Its “Simulator Key Shortcuts” section advertises Space, ArrowLeft/ArrowRight, KeyF, KeyT, and KeyR without identifying a simulator or route scope.
- KeyF is labeled “Focus / Fullscreen”.

In `bio/MITOSIS-/components/MitosisVerticalSliceView.tsx`:

- The keydown handler is registered in the mounted Biology view, not in a shared platform-level shortcut service.
- KeyF toggles `isFocusMode`, which hides/restores Biology interface chrome; it does not invoke the browser Fullscreen API.
- KeyT toggles the Biology theme.
- Space and arrows control Biology playback/stepping; KeyR resets Biology.

The inspected Generator route has its own viewport controls and does not register this Biology key handler. The footer's shortcut list therefore does not describe a shared route-independent keyboard contract.

### User-visible impact

A learner can read the shortcut guide from the landing page or another simulator context and expect the keys to work there. “Focus / Fullscreen” also overpromises browser fullscreen behavior when the shortcut only toggles a UI focus mode.

### Recommended behavior

1. Put the shortcuts in a Biology-specific help surface, or explicitly scope the footer section to Biology.
2. Rename KeyF to “Focus Mode” unless browser fullscreen is implemented.
3. If platform-wide shortcuts are desired, define and implement a shared route-aware contract for Biology and Generator.
4. Preserve native keyboard behavior for focused controls and editable fields; coordinate with issue #18.

### Acceptance criteria

- Shortcut help is visibly scoped to the simulator where the keys work.
- Labels describe actual behavior accurately.
- Route-specific and shared shortcuts are documented separately.
- Keyboard regression tests cover landing, Biology, and Generator.
- Focused buttons, sliders, dialogs, and text inputs retain native keyboard behavior.
- Browser E2E verifies the guide matches actual behavior.

## Status and limitations

- Issue #23 created with source evidence and acceptance criteria.
- This is static source review of `main`; no application source was changed.
- No browser reproduction, UI test, build, or accessibility validation was performed.
