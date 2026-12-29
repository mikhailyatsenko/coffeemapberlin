# 04: The map moves to the results of Search and Filters

**What to build:** when Search or Filters change the Places shown, the map fits them into the part of it that isn't covered.

**Blocked by:** 03 (the kept view of the map)

**Status:** ready-for-agent

## Why

Finding 12: after Filters some markers stay under the list or outside the screen. Only a Collection's map fits its Places (`src/pages/CollectionPage/components/PlacesMap`, for reference); `src/features/LoadMap` never moves by itself.

## Decisions
- The map fits all shown Places when the applied Filters change, when Search settles (after typing stops, not on each letter), when Favorites are switched on, and on opening an address with Filters or Search.
- Padding leaves out what lies on the map: the list on the left on a wide screen, Search with the rows under it at the top, the strip of cards at the bottom on a phone. Take real sizes where it is simple; a small extra margin so that names are readable.
- A single Place or a tight group: zoom no closer than about 15-16. No results: the map stays.
- After a reset to all Places the map returns to its default view of Berlin rather than fitting far-off Places.
- The kept view of ticket 03 wins on a return from a Place: no fitting then. Data arriving in the background and a Favorite toggled must not move the map either. Once the person has moved the map, it moves again only with a new set.
- `prefers-reduced-motion`: jump, no flight.
- A set counts as changed when its own results are shown, not when the address changes: while a request runs, `MainPage` still shows the earlier `filteredPlaces` (or all Places). Keep with `filteredPlaces` the Filters they belong to. Fit to those results.

## Acceptance criteria

- [ ] After Apply, every result is visible and not under the list, Search or the strip, at 390, 768 and 1440
- [ ] The same after Search settles, and on a direct opening of an address with Filters
- [ ] Return from a Place keeps the view; the background batch doesn't move the map
- [ ] The map's code isn't loaded earlier than now
- [ ] Tests cover when the map fits and when it must not
