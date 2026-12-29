# 02: Filters and Search live in the address

**What to build:** the main page's address holds the applied Filters and Search, so that a reload keeps them and a link shows another person the same Places.

**Blocked by:** none

**Status:** resolved

## Why

Filters and Search are only in memory (`src/shared/stores/filters`); a reload loses them and they can't be shared. Later tickets (the way back from a Place, chips, "Show on map") build on this address.

What matters in today's code:

- `src/pages/MainPage/ui/MainPage.tsx` reads the store, and `handleApplyFilters` asks `filteredPlaces`. `useApplyFiltersOnArrival` applies the store's Filters once on mount.
- `FilterPanel` writes each choice straight into the store, before "Apply Filters"; `useResultCount` counts from there. Closing the panel without Apply leaves the unapplied choice in the store.
- `src/pages/NeighborhoodPage/model/showNeighborhoodOnMap.ts` sets the store, and links to `/` (NeighborhoodSummary, Shelf) then open the map with it.
- The main page is served as a static `index.html` for `/` with any query (`vercel.json`). A query with `token` has a meaning of its own there: don't use that name.

## Decisions
- Parameters: `q` (Search), `neighborhood` (repeated or comma-separated, one form chosen and kept), `rating`, `features` (Feature ids). Readable, stable order, absent when unset. The pure module drops malformed values and ratings outside the panel's options. Neighborhood and Feature names are checked against the existing queries, asked only when the address has such a parameter, and unknown ones are dropped (the server doesn't ignore them: the result would be empty); if those queries fail, the values are used as they are. An unknown parameter (`utm_…`) is left alone.
- The address is the truth for the applied state of the main page. Opening `/` without parameters shows everything: the logo and "Map" links reset. Favorites (a personal view) are not in the address.
- Only applied Filters go to the address: Apply and Reset add a history entry, so the browser's Back undoes them. Typing in Search replaces the entry (debounced), it doesn't add one per letter.
- Unapplied choices in the panel are a draft: closing without Apply forgets them, and reopening shows the applied ones. The live count in the panel keeps counting the draft.
- Links from a Neighborhood page carry the parameters in their `href`, so they also work in a new tab. They still open exactly the same Places as now.
- The address is for people, not for search engines: no parameters in canonical, Open Graph or the sitemap, no new indexable pages. If the main page has no canonical today, a client-side one to `https://3welle.com/` for addresses with parameters is welcome when it fits `src/shared/lib/pageTags` simply (docs/adr/0003).
- The parsing and building of parameters is one pure, tested module in a layer both the main page and the Neighborhood page may import.
- A pending Search write is flushed before leaving the main page and never runs after it. Back/Forward cancels it and updates the input.
- Opening `/` from the logo or "Map", and any link with Filters, also turns Favorites off (`showNeighborhoodOnMap` does it today; don't lose it with plain links).

## Acceptance criteria

- [x] Applying Filters or typing in Search updates the address; reload and a new tab show the same Places, the same badge and the same text in Search
- [x] Back and Forward go through applied Filters, and the list, the map, the panel and Search follow
- [x] Reset and clearing Search clean the address
- [x] Links "on the map" from a Neighborhood page open the same Places as before, also in a new tab
- [x] Wrong values in the address don't break the page
- [x] On a direct opening with Filters the list doesn't first show all Places as if they were the result
- [x] Without parameters the page loads as before: no additional requests, no later first render
- [x] Tests: the module, MainPage from an address, Back

## Comments

2026-12-29, implementation:

- The form of a Filter with several values is a repeated parameter: `/?q=bon&neighborhood=Mitte&neighborhood=Pankow&rating=4.5&features=wifi`. Values are sorted, so the same Filters have one address however they were chosen. The module is `src/shared/lib/mapAddress`; the panel takes its ratings from the same constant (`MIN_RATINGS`).
- The applied Filters and Search are no longer in `shared/stores/filters`, which now holds only whether the panel is open. The main page reads them from the address (`pages/MainPage/model/useMapAddress.ts`), the panel keeps its draft itself.
- For tickets 03 and 04: `filteredPlaces` is gone from the places store. `pages/MainPage/api/useFilteredPlaces.ts` gives the result, which stays the last shown one while new Filters load.
- On a direct opening with Filters the list and the map stay empty under the loader until the answer comes. The Places are asked for together with the lists of Neighborhoods and Features, so the check costs no time; only an address with an unknown value asks twice.
- An unknown value is ignored but stays in the address until the next Apply or Reset. Names are compared exactly as the site writes them.
- When the request for the filtered Places fails, the page shows "Unable to Load Places" with Retry; before, it showed every Place without a word. A reload keeps the Filters now.
- "N found" and "No coffee shops found" wait until every Place has loaded: with Search in the address they would first speak of the first 60.
- A pending Search is written on any click, before the click's own handler, since a click is how the page is left. A reload within 300 ms of the last letter loses that text.
- Reset is active for a choice that isn't applied yet too. It adds a history entry only when Filters were applied. Apply without a change adds none.
- Favorites stay on only for Back or Forward from another page. Any other opening of `/`, and Back between two sets of Filters, turns them off, "Show on map" from a Place's page included.
- The main page had a client-side canonical and `og:url` to `https://3welle.com` already; a test now covers an address with parameters.
- The loading and choosing of Places moved from `MainPage.tsx` into hooks, which settles `architecture-debt/issues/09-mainpage-several-jobs.md`.
- Checked in the browser on the dev server with the local API at 390, 768 and 1440: direct opening (also with delayed answers), Apply, Reset, Back and Forward, Search and a Place opened right after typing, the logo. The links of `/neighborhood/mitte` give as many Places as they promise (140, 96, 68, 54, 86, 89). Without parameters the main page itself sends the same requests as before.
- Checked on the built site with the functions too: an address with parameters answers with the static page, the sitemap has none.
- Code review: Back between two sets of Filters left Favorites on, so nothing seemed to change; Apply without a change added an entry when the address had another order or parameters of others; a choice made while the address was being checked could be lost. All three are fixed and tested. Left as they are: the whole page is replaced when the filtered request fails; `useMapAddress` holds both the history and the pending Search.
