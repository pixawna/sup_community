# Events page filter handoff

## Starting point

Repository: `pixawna/sup_community`  
Branch: `demo/events-filter-handoff`  
Page: `src/app/events/page.tsx`

The Events page renders four filter buttons: This Month, Next Month, Diversity Focused, and Region. They have no click handlers or filter state, so clicking them does not change the cards. The cards also contain fixed June and July 2026 dates and are labeled “Upcoming Events,” even though those dates have passed.

## Work completed in the editor

I inspected the Events page and recorded the existing behavior and a focused continuation plan here. No production code has been changed yet. This branch gives the next agent a shared starting point.

## What SuperPlane should do next

1. Decide how event data will be supplied. Do not present invented or expired events as upcoming. If no real upcoming events are available, show a clear empty state.
2. Give each event structured date and region fields, plus any field needed for the Diversity Focused filter. Keep display text derived from the data.
3. Make each filter control interactive. This Month and Next Month should use the visitor's current date; Region should offer actual available regions; Diversity Focused should have a clear inclusion rule.
4. Show the active filters and a useful empty state when nothing matches. Preserve keyboard access and mobile layout.
5. Add focused tests for month boundaries, combined filters, and the empty state.

## Verification

- Run lint, type check, and the relevant tests.
- On `/events`, each filter changes the shown events as expected.
- Past events are not labeled upcoming.
- Keyboard users can operate the filters, and the page works at mobile width.
- Open a pull request against `main` with a short summary and test results.
