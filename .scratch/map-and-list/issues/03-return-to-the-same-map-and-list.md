# 03: Coming back from a Place, the map and the list are where they were

**What to build:** "Back to map" and the browser's Back lead to the same Places, the same view of the map and the same position in the list; a new set of Places always starts at its top.

**Blocked by:** 02 (Filters in the address)

**Status:** ready-for-agent

## Why

Findings of the review of 2026-12-29 on 3welle.com:

- **3.** "← Back to map" under a Place (`src/widgets/DetailedPlace/ui/DetailedPlace.tsx`) and in `components/ErrorPlace` is `<a href="/">`: the whole site reloads and Filters are lost. The browser's Back keeps them.
- **5.** The map forgets its centre and zoom: `src/features/LoadMap/ui/LoadMap.tsx` has a constant `initialViewState` and the view is stored nowhere.
- **6.** After Search or Filters the list stays scrolled (2500 px), so the best results are out of sight, also after a reload. `src/widgets/PlacesList/components/VirtualizedList/ui/VirtualizedList.tsx` doesn't reset on new `places` and restores the offset from sessionStorage (`scroll-list`) for any list.

## Decisions
- "Back to map" is a router link without a reload. Its `href` is the main page's last address in this visit, with its Filters and Search, or `/` when the visit began on this Place. It restores the same view as the browser's Back.
- The map's centre and zoom are kept in memory for the visit (not in the address, not in sessionStorage) and used when the main page opens again with the same applied Filters and Search. A reload starts from the default view.
- The position in the list belongs to one set of Places: the applied Filters, Search and Favorites. It is restored only on a return to that same set; any other set starts at its top. The second batch of Places arriving in the background, and a Favorite toggled in the list, are not a new set and must not move the list.
- Works for the vertical list on a wide screen and the horizontal strip on a phone, whose offsets mean different things: an offset from one must not be used in the other.
- On a phone the hint (the strip peeks at the next card once) still shows only on a fresh visit.
- Error pages use the same link.
- A set counts as changed when its own results are shown, not when the address changes: while a request runs, `MainPage` still shows the earlier `filteredPlaces` (or all Places). Keep with `filteredPlaces` the Filters they belong to.
- Restore the list only once the results of that set are shown, and save nothing before that: react-window reports offset 0 on mount, and `MainPage` clears `filteredPlaces` on arrival.
- For the vertical list keep the first visible Place and the offset inside it, not only pixels: measured heights are lost on unmount. A new set clears the measured heights (`resetAfterIndex(0)`) and measures again; `VirtualizedItem` must measure when its Place changes, not only its index.

## Acceptance criteria

- [ ] Filters → a Place → "Back to map": no reload, the same Filters, list position and map view; the same through the browser's Back
- [ ] A Place opened directly: "Back to map" leads to `/`
- [ ] After a move and zoom of the map, a Place and back: the same centre and zoom, at 390 and 1440
- [ ] The list scrolled down, then Search, Filters, Reset or Favorites: the new list starts at the top, also after a reload with Filters
- [ ] The background batch doesn't move the list
- [ ] Tests cover the link, the list's reset and restore, and the kept view
