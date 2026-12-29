# 05: Applied Filters are in sight, and an empty result has a way out

**What to build:** under Search, a row of chips with the applied Filters and the number of Places; each chip removes itself. An empty result says which Filter is in the way and offers to remove it.

**Blocked by:** 02 (Filters in the address)

**Status:** ready-for-agent

## Why

- **17.** After Apply only a number on the funnel is left, and it counts kinds of Filters, not values. There is no number of results and no way to remove one. In the panel 14 Neighborhood tiles push Features off the screen.
- **36.** An empty result is a dead end: only "Reset Filters" (`src/features/FilterPanel/ui/EmptyFilterResults.tsx`), and at 390 the block pushes the map down.

## Decisions
- With applied Filters a row lies where the Popular row is (that one is hidden then, see `src/pages/MainPage/components/PopularRow`): "39 places", then a chip for each value ("Mitte ×", "4.5+ ×", "Laptop-friendly ×"), then "Clear all". One line that scrolls sideways; the look follows the Popular row's chips. It must not cover the list or the map's buttons, nor move anything when it appears.
- A chip is a button named like "Remove filter: Mitte". Removing applies at once, through the address (ticket 02), so Back returns it. Focus goes to a sensible neighbour.
- Names of Features come from the query the panel uses (`FeatureGroups`), asked only when a Feature is applied; until they load, or if that fails, the row still works and doesn't show raw ids.
- The badge on the funnel counts the same values as the chips. "1 place", not "1 places".
- The panel's order: Rating, Features, Neighborhood. Nothing else about its content changes.
- Empty result: the message names the Filters and offers up to three actions "Remove <value>" with the number of Places each would bring; only removals that bring something. Use the existing count query (`FilteredPlacesCount`, no cache), asked only when the result is empty and at most once per applied value. If no single removal helps, offer to clear all. The reset stays.
- The empty block doesn't change the size or place of the map, at 390 it lies where the strip of cards is.
- When Search finds nothing within applied Filters, the message says that Filters are on and offers to search all Places.
- Leave room in the row's design for quick chips (Open now, Near me) that a later group will add; don't build them.
- While Favorites are shown, the row of applied Filters and the empty-Filters message are hidden. The number in the row is the number of Places shown, Search included.

## Acceptance criteria

- [ ] The row shows the count and every applied value at 390, 768 and 1440; removing one updates the list, map, badge and address
- [ ] Features come before Neighborhoods in the panel
- [ ] Empty result: a named Filter can be removed in one press and brings Places; the map stays in place at 390
- [ ] Search with no result inside Filters offers a way out
- [ ] Everything works by keyboard and is announced sensibly
- [ ] No layout shift when the row appears or goes
- [ ] Tests cover the row, the empty result and the count
