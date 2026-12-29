# 03: Coming back from a Place, the map and the list are where they were

**What to build:** "Back to map" and the browser's Back lead to the same Places, the same view of the map and the same position in the list; a new set of Places always starts at its top.

**Blocked by:** 02 (Filters in the address)

**Status:** resolved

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

- [x] Filters → a Place → "Back to map": no reload, the same Filters, list position and map view; the same through the browser's Back
- [x] A Place opened directly: "Back to map" leads to `/`
- [x] After a move and zoom of the map, a Place and back: the same centre and zoom, at 390 and 1440
- [x] The list scrolled down, then Search, Filters, Reset or Favorites: the new list starts at the top, also after a reload with Filters
- [x] The background batch doesn't move the list
- [x] Tests cover the link, the list's reset and restore, and the kept view

## Comments

2026-12-29, implementation:

- The link is `src/features/BackToMapLink`. The last address and the map's view are in `src/shared/stores/lastMap`, in memory. The address has only Filters and Search, not the parameters of others (`utm_…`).
- "Go to homepage" on the Not found page is the same link: a Place that doesn't exist shows that page.
- "Back to map" also brings Favorites back, as the browser's Back does. The logo and "Map" still turn them off.
- Opening the main page at another address forgets the old view of the map. Changing Filters or Search while it is open keeps the map where it is; ticket 04 decides on moving it.
- For ticket 04: `useFilteredPlaces` returns `shown`, a result with the Filters it belongs to. `useShownPlaces` returns `placesKey`, which names the set (Filters, Search, Favorites) and is `null` until its results are there.
- Only the last set's position is kept, as the first visible Place and the offset inside it, in memory. So a reload starts at the top. `scroll-list` in sessionStorage is gone.
- Between the strip and the vertical list the Place is kept and the offset inside its card dropped. If the Place left the set (a Favorite taken away), the one that took its number stands in.
- Measured heights are kept by Place id for the whole session instead of being cleared with a new set: they stay right for the same Place, and the card is measured again when it is rendered.
- Search counts as a new set on each letter, since the list is narrowed on each letter.
- The hint now shows once in a tab, noted in sessionStorage (`list-hint-seen`), also when the person never scrolled.
- Checked in the browser on the dev server with the local API at 390, 768 and 1440: Filters, a scrolled list and a moved map, a Place, the link and Back, Search, Reset; a reload with Filters and a Place opened directly at 768.
- Code review: after new Filters the offset of the old list could be stored for the new one, so a return opened it in the middle; a return could stop at a wrong Place when the second batch came before the first. Both are fixed and tested. `LoadMap` with several jobs is noted in `architecture-debt/issues/18-loadmap-several-jobs.md`.
- The list stays in the page when Filters find nothing, so that it knows another set was shown in between; while empty it is hidden and catches no clicks.
