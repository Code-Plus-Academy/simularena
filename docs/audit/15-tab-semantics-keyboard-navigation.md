# SimulArena — Tab Semantics & Keyboard Navigation Audit

**Audit date:** 2026-10-29  
**Source baseline:** `main` at `46aab71f131db75eb59c879943546134ae00856a`  
**Method:** Read-only source inspection of Generator and Biology tab-like control groups, plus repository-wide search for tab ARIA attributes. No browser, screen-reader, or automated accessibility run was performed.

## Scope

Check whether UI groups that switch between mutually exclusive content panels are exposed and operated as tabs, rather than as unrelated buttons.

## Findings

| ID | Priority | Finding | Confidence |
|---|---|---|---|
| A11Y-TABS-01 | P2 | Generator ControlPanel's four primary views are button-driven state switches without tablist/tab/tabpanel semantics or roving keyboard focus. | Source-confirmed markup gap |
| A11Y-TABS-02 | P2 | Biology's ContextAwareInspector, SimulationCustomizationDrawer, and HUD "What Changed?" depth selector repeat the same tab-like pattern without tab semantics or arrow-key navigation. | Source-confirmed markup gap |
| A11Y-TABS-03 | P2 | The repository-wide search found no `role="tablist"`, `role="tab"`, `aria-selected`, or `tabpanel` implementation, so there is no shared accessible tab primitive in the searched source. | Search evidence; source baseline only |

## Evidence

### Generator ControlPanel

`src/components/ui/ControlPanel.tsx`:

- Lines 347–360 render the Scenarios, Custom Lab, Inspect, and Theory buttons.
- Lines 377, 436, 1179, and 1340 conditionally render the corresponding content panels.
- The buttons expose click handlers and visual selected styling, but no tab roles, selected-state ARIA, panel linkage, or roving tab index.

### Biology inspector and customization

`bio/MITOSIS-/components/ContextAwareInspector.tsx`:

- Lines 197–223 switch among Overview, Why It Matters, Dynamic State, and Molecular.
- Lines 231–308 conditionally render the selected content.
- The tab-like buttons have no tab semantics or arrow-key handling.

`bio/MITOSIS-/components/SimulationCustomizationDrawer.tsx`:

- Lines 102–134 switch among Summary, Simulation, Visualization, and Inspection.
- Lines 147, 216, 349, and 432 conditionally render their panels.
- The visible controls remain ordinary buttons.

### Biology HUD depth selector

`bio/MITOSIS-/components/MitosisHUD.tsx`:

- Lines 307–328 switch among What Changed?, Mechanism, and Significance.
- Lines 338, 386, and 415 conditionally render the selected content.
- No tab semantics or keyboard arrow navigation is provided.

### Repository search

Searches for `role="tablist"`, `role="tab"`, `aria-selected`, and tab-panel linkage returned no matches in the repository's indexed source.

## User-visible impact

- Keyboard users must tab through every selector button rather than entering a tab group and using arrow keys.
- Screen readers are not told that these controls form a mutually exclusive tab set or which panel is selected.
- Visual active styling alone does not expose selection state programmatically.
- Repeated bespoke implementations increase the chance that keyboard and accessibility behavior will diverge between Generator and Biology.

Native button activation with Enter/Space is still available. This finding is specifically about tab semantics, selection exposure, and expected tab-group keyboard behavior; it is not a claim that the controls are entirely unusable.

## Recommended remediation

1. Introduce a shared, tested tab primitive (or a well-supported accessible tabs library) with `tablist`, `tab`, `tabpanel`, `aria-selected`, `aria-controls`, and reciprocal `aria-labelledby` relationships.
2. Implement roving tab index and Left/Right Arrow navigation; Home/End may be supported for larger tab sets.
3. Keep inactive panels out of the accessibility tree and ensure focus remains predictable when panel content changes.
4. Use the same primitive in Generator and Biology, while allowing vertical orientation or responsive overflow when needed.
5. Do not convert simple action-button groups into tabs unless they actually switch mutually exclusive content.

## Acceptance tests required

- Each tab group is announced as a tab list with correctly named tabs and selected state.
- Tab key enters/leaves the group predictably; arrow keys move selection and activate the matching panel.
- Every tab references an existing panel, and each panel references its tab.
- Hidden/inactive panel content is not keyboard-focusable.
- Switching tabs does not reset simulation state or playback.
- At narrow viewport widths, labels remain understandable and selected state is perceivable without relying only on color.
- Automated accessibility checks are supplemented with keyboard and screen-reader testing.

## Status

Audit document only. No application source changes, issues, PRs, tests, production build, browser reproductions, or screen-reader checks were performed in this pass.
