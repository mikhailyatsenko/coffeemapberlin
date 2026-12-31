# 01: One order of Places everywhere, and few Ratings say so

**What to build:** every list shows Places in the order of the API, and a rating made of one or two Ratings says so.

**Blocked by:** the backend's `near-and-open` 01 and 02, both live

**Status:** resolved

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

- [x] The order is the API's on the main page (all, Filters, Favorites), a Neighborhood's page, a Collection's page in the HTML of the function and in the structured data
- [x] 1 and 2 Ratings read "only …"; 3 and more as before; no Ratings as before
- [x] No card changes its height; nothing is cut at 390
- [x] Tests cover the order and the text

## Comments

- `sortPlaces` is deleted: every use could rely on the API's order. The main page needed no change, only tests: the first batch goes before the rest, whichever comes first, and Favorites and Search only leave Places out.
- "only" makes the text about 30px wider. In narrow cards (a Collection's card at 390, a Neighborhood's row at 360 to 375) it pushed the count under the beans and the card grew by 20px. Now the count goes there only at the widths where "(2 ratings)" did; in between it breaks in two beside the beans, within their height. Heights were compared with the old text at 18 widths from 320 to 1920.
- The card on the map uses `RatingSummary`. For that its photo is 96px wide instead of 100, and 76px when the card is narrower than 320 (beside the list on a tablet). It now says "5.0" for "5", and "No ratings yet — be the first" for a Place without Ratings.
- The HTML function no longer asks for the Average rating and the Rating count of a Neighborhood's Places: only the sort used them.
- Left as they were, since they don't use `RatingSummary`: "from 2 ratings" on a Place's page, in its HTML and its description; the beans without a count in the window of Favorites (`favoritePlaces`, which has no such order, nor the Rating count).
- "best rated first" stays in the descriptions of a Neighborhood and a Collection: still true of a weighted rating.
- Names on the map still give way by the plain Average rating (`src/features/LoadMap/lib/layers.ts`): that is no list.
