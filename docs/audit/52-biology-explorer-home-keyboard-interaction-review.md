# Biology Explorer Home — Keyboard Interaction Semantics Review

## Scope

Static review of `bio/MITOSIS-/components/BiologyExplorerHome.tsx` at main commit `46aab71f131db75eb59c879943546134ae00856a`, prioritized for learner-facing UI/UX and accessibility.

## Finding — P2: Core Biology Explorer pathways are pointer-only interactive `div` elements

The process cards and several experience cards use `<div onClick=...>` rather than semantic buttons or links. They do not define `role`, `tabIndex`, keyboard handlers, or visible focus styles.

Source evidence:

- Mitosis, Meiosis, Oogenesis, and Spermatogenesis cards: lines 85–86, 116–117, 147–148, and 178–179.
- Guided Learning, Comparison Laboratory, and What-If Lab cards: lines 221–222, 258–259, and 284–285.
- Nested Mitosis and Meiosis lesson launch rows are also clickable `div` elements: lines 240–241 and 247–248. Their `stopPropagation()` prevents the outer Guided Learning card's pointer handler from firing, but does not make the inner rows keyboard-focusable.

The header's Start Guided Tour control is a native `button`; the card-based pathways are not.

## Learner impact

Keyboard-only users cannot reliably tab to or activate the main biological processes, guided lessons, Comparison Lab, or What-If Lab. Assistive technology may not expose these visual cards as interactive controls, and the nested lesson launch rows are not available through keyboard navigation.

This is a distinct concrete surface within the broader accessibility gate [issue #10](https://github.com/Code-Plus-Academy/simularena/issues/10); it does not require a duplicate issue.

## Recommended remediation

- Use native `button` or `a` elements for actionable cards, with appropriate semantics for navigation versus in-place state changes.
- Avoid nested interactive controls inside a clickable card; restructure the card into separate semantic actions.
- Provide visible `focus-visible` styling in light and dark themes and concise accessible names.
- Ensure Enter/Space behavior, pointer behavior, and focus order are consistent.
- Add keyboard-only and automated accessibility coverage for each process card, experience card, and lesson launch.

## Acceptance criteria

- [ ] All four process cards are reachable and operable with keyboard only.
- [ ] Guided Learning, Comparison Lab, and What-If Lab are reachable and operable with keyboard only.
- [ ] Both lesson launch rows are individually reachable and announce their lesson names.
- [ ] No nested interactive elements or ambiguous duplicate activation behavior.
- [ ] Visible focus indicators pass in light and dark themes.
- [ ] Browser tests cover tab order, Enter/Space activation, and focus restoration.
- [ ] Accessibility scan and screen-reader semantics are included in issue #10.

## Validation status

Static source audit only. No application source, tests, production build, browser E2E, keyboard-only browser run, or screen-reader testing was performed. This document records evidence and acceptance criteria; it does not implement the fix.
