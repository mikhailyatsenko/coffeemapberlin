# 05: Applied Filters are in sight, and an empty result has a way out

**What to build:** under Search, a row of chips with the applied Filters and the number of Places; each chip removes itself. An empty result says which Filter is in the way and offers to remove it.

**Blocked by:** 02 (Filters in the address)

**Status:** resolved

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

- [x] The row shows the count and every applied value at 390, 768 and 1440; removing one updates the list, map, badge and address
- [x] Features come before Neighborhoods in the panel
- [x] Empty result: a named Filter can be removed in one press and brings Places; the map stays in place at 390
- [x] Search with no result inside Filters offers a way out
- [x] Everything works by keyboard and is announced sensibly
- [x] No layout shift when the row appears or goes
- [x] Tests cover the row, the empty result and the count

## Comments

2026-12-29, implementation:

- The row is `pages/MainPage/components/AppliedFilters`. Its look is in `components/ChipRow`, which the Popular row uses too: ticket 08 can add the fade there once for both. Quick chips can go into the row as more list items.
- Which rows and messages show, and what a screen reader is told, is decided in `pages/MainPage/lib/getResultsView.ts`.
- After a removal the focus goes to the next chip, or to the one before the last; when the row goes away, to the Filters button, not to Search, which would open the keyboard on a phone.
- The rating is "4.5+" on its chip and "rating 4.5+" where it stands without the row. A Feature without a name is "Feature".
- While new Filters load, the row says "Loading…" instead of the last number.
- The empty message waits for all counts, so that nothing in it moves, but no longer than 3 seconds; until then the row is the way out. A count that failed or took longer offers nothing. The counts ignore Search, so with Search on the message about Search shows instead.
- "Search all places" removes the Filters and keeps Search. "Not on the map yet? Suggest it" is left out while Filters are on: the Place may well be on the map.
- With Favorites on and Filters that find nothing, the Favorites were hidden too; now they show.
- In the panel the place of the loading Features is as high as the Features, or Neighborhood under them would jump.
- The row counts as something that lies on the map, so a fit keeps Places from under it.
- Checked in the browser on the dev server with the local API at 390, 768 and 1440: the row, removal by click and by keyboard, Back, an empty result and its removal, Search with no result, layout shifts. The map keeps its place and size. In the build the map stays in its own lazy chunk.
- Known small shift: on a direct opening of an address with Features, their chips change width when the names load.
- Code review: counts were asked for again after Search or Favorites, a request that never ends hid the empty message, and the old number or message stayed beside new Filters. All are fixed; the first two and the number have tests.

2026-12-29, after the check before release:

- At 768 the row was cut by a hard edge in the middle of the first chip. `ChipRow` now fades on each side where more is hidden, and not at all when everything fits; the Popular row gets the same. The arrows or the wheel for a mouse stay with ticket 08.
