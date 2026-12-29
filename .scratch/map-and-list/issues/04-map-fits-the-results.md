# 04: The map moves to the results of Search and Filters

**What to build:** when Search or Filters change the Places shown, the map fits them into the part of it that isn't covered.

**Blocked by:** 03 (the kept view of the map)

**Status:** resolved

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

- [x] After Apply, every result is visible and not under the list, Search or the strip, at 390, 768 and 1440
- [x] The same after Search settles, and on a direct opening of an address with Filters
- [x] Return from a Place keeps the view; the background batch doesn't move the map
- [x] The map's code isn't loaded earlier than now
- [x] Tests cover when the map fits and when it must not

## Comments

2026-12-29, implementation:

- The camera is `src/features/LoadMap/model/useMapCamera.ts`. `getMapTarget` of the main page tells it which set is shown and whether to fit it or to return to Berlin; the set the view already holds for is in `shared/stores/lastMap`, so a return from a Place moves nothing.
- What lies on the map marks itself with `MAP_COVER` (`shared/lib/mapCover`), and its real size is measured at the moment of a fit: the list or the strip, Search, and the note that only Favorites are shown. The row of Collections is not among them: it shows only with all Places, which are never fitted.
- An address opened with Filters or Search is fitted without a flight. Search and Favorites wait for the second batch, so that the map moves once.
- "The person moved the map" includes the zoom buttons, a tap on a cluster and "Find my location".
- The closest zoom of a fit is 15.5. The farthest zoom of the map went from 9 to 8: at 768 the strip of map beside the list is too narrow for all of Berlin otherwise.
- The phone's keyboard counts as covered, so results stay in sight above it and after it closes.
- Taking away the last Favorite while only Favorites are shown leads back to all Places, as before. That is another set, so the map moves to it.
- Checked in the browser on the dev server with the local API at 390 (with reduced motion), 768 and 1440: an address with Filters, Apply, Search and clearing it, nothing found, a single Place, a moved map with a Place and Back, all Places. The coordinates of every result were compared with the uncovered part of the map. In the build the map stays in its own lazy chunk, which the entry doesn't import.
- Code review: a tall keyboard made the strip pass for something at the top, Back after a failed request opened the map on Berlin, and a tap on a cluster or "Find my location" didn't count as the person's move. All three are fixed; the keyboard, the return after an error and "Find my location" have tests.

2026-12-29, after the check before release:

- Names of the outermost Places were cut by the right edge ("Kaffeerösterei Kiezbohne") or lay under the note about the map's data ("Bonanza Coffee Roasters"). The margin of 72 on the right was narrower than most names, and the note wasn't counted as covering the map.
- A name that would be cut or covered on the right now stands on the left of its marker (`features/LoadMap/lib/nameSides.ts`), measured after every move of the map. A wider margin was tried first: at 768 it moved the map so far away that the Places merged into clusters without names.
- Names break into lines at 10 letter sizes instead of 15, so one side always has room, also beside the list at 768. The fit leaves out the height of the note at the bottom.
- Measured in the build at 390, 768 and 1440 for 10 Neighborhoods, 4 searches and a rating: no name is cut or covered by the edge, the list, the note or the buttons. Names over circles and each other are still ticket 08.
