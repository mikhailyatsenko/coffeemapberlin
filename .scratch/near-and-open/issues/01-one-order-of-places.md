# 01: One order of Places everywhere, and few Ratings say so

**What to build:** every list shows Places in the order of the API, and a rating made of one or two Ratings says so.

**Blocked by:** the backend's `near-and-open` 01 and 02, both live

**Status:** ready-for-agent

## Why

**32.** Of 633 Places 246 have 2 Ratings and look as sure as the rest. The API now orders every list (`places`, `filteredPlaces`, `neighborhoodShortlists`, `collection`) by a weighted rating: as if each Place had five more Ratings of 4.5; then Rating count, name; Places without Ratings last. The site still sorts by itself in some places: `src/shared/lib/sortPlaces`, used in `pages/NeighborhoodPage/components/{TopRatedPlaces,AllPlaces}`, in `src/shared/lib/pageTags/neighborhoodTags.ts` (the structured data of a Neighborhood, on the page and in the HTML function) and in `api/_lib/content.ts`.

## Decisions

- The formula lives in the backend only. Where a list comes from one of these queries, its order is kept and `sortPlaces` goes away; the page and the HTML function then show the same order. If some use can't rely on the API's order, write in Comments which and why.
- The main page keeps the order in every state: all Places (two batches, whichever comes first), Filters, Search, Favorites. Search keeps its own rule that matches in the name come first; within a group the API's order holds.
- The number shown stays the Average rating.
- `shared/ui/RatingSummary`: with 1 or 2 Ratings it says "(only 1 rating)", "(only 2 ratings)" instead of "(2 ratings)". The same on every card and page that uses it. No new line, no change of height.
- The card on the map (`entities/TooltipCardOnMap`) shows a bare number; it uses `RatingSummary` too, if the card's size and layout allow it.
- Nothing about a choice of sorting here: the order by distance comes in ticket 04.

## Acceptance criteria

- [ ] The order is the API's on the main page (all, Filters, Favorites), a Neighborhood's page, a Collection's page in the HTML of the function and in the structured data
- [ ] 1 and 2 Ratings read "only …"; 3 and more as before; no Ratings as before
- [ ] No card changes its height; nothing is cut at 390
- [ ] Tests cover the order and the text
