# 02: Filters and Search live in the address

**What to build:** the main page's address holds the applied Filters and Search, so that a reload keeps them and a link shows another person the same Places.

**Blocked by:** none

**Status:** ready-for-agent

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

- [ ] Applying Filters or typing in Search updates the address; reload and a new tab show the same Places, the same badge and the same text in Search
- [ ] Back and Forward go through applied Filters, and the list, the map, the panel and Search follow
- [ ] Reset and clearing Search clean the address
- [ ] Links "on the map" from a Neighborhood page open the same Places as before, also in a new tab
- [ ] Wrong values in the address don't break the page
- [ ] On a direct opening with Filters the list doesn't first show all Places as if they were the result
- [ ] Without parameters the page loads as before: no additional requests, no later first render
- [ ] Tests: the module, MainPage from an address, Back
