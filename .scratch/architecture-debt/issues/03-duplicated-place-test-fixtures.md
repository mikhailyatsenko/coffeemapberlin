# 03: Place page tests copy their fixtures between slices

Status: needs-triage

- **Rule:** the Duplicated Code smell (code-review baseline); no documented rule in `docs/agents/architecture.md` covers shared test helpers.
- **Files:**
  - `src/widgets/DetailedPlace/ui/DetailedPlace.test.tsx` repeats, near verbatim, from `src/features/RateNow/ui/RateBlock.test.tsx`: `FakeIntersectionObserver` with `reportVisibility`, `trackedEvents`, the `unmarked` Characteristic data and the Place fixture (`place()` vs `placeWith()`).
  - `src/features/PlaceCard/ui/PlaceCard.test.tsx` (ticket 02 of `.scratch/typography-and-cards/`) builds a `GetPlaces` Place `properties` fixture that repeats the shape in `src/pages/MainPage/ui/MainPage.test.tsx` and `src/pages/SuggestPlacePage/components/SimilarPlaces/lib/filterPlacesByName.test.ts`; adding `ratingCount` to `GetPlaces` meant editing every copy.
  - `src/entities/NeighborhoodPlaceCard/ui/NeighborhoodPlaceCard.test.tsx` repeats the `FilteredPlacesQuery` Place fixture shape from `src/pages/NeighborhoodPage/ui/NeighborhoodPage.test.tsx` (`place()`); added by ticket 04 of `.scratch/ui-quick-fixes/`.
- **Why it wasn't fixed in place:** sharing them means a new cross-slice test helper (e.g. under `shared/lib` or a `test/` folder) and a decision on where test utilities live in the FSD layout; that is past the blast radius of ticket 07 (`.scratch/one-tap-contributions/issues/07-rate-block-waits-per-place.md`), which only touches `widgets/DetailedPlace`.

**Update (collections ticket 02):** `src/app/providers/router/ui/AppRouter.test.tsx` holds two more: a Place as the `place` query returns it and one as `filteredPlaces` does.

**Update (collections ticket 04):** the same file now also holds Places as the `places` query returns them, as `MainPage.test.tsx` does.

**Update (collections ticket 11):** `src/pages/CollectionPage/ui/CollectionPage.test.tsx` holds a Place as the `collection` query returns it, and `api/_tests/collection.test.ts` repeats small helpers of `page.test.ts` (`open`, `rootOf`, `structuredDataOf`).

**Update (collections ticket 14):** `NeighborhoodPage.test.tsx` and `DetailedPlace.test.tsx` repeat from `CollectionPage.test.tsx` the answer of the `collections` query, and each has a small component that shows the router's location.

**Update (map-and-list ticket 03):** `MainPage.return.test.tsx` repeats from `MainPage.test.tsx` the Place fixture and the component that shows the router's location.

**Update (map-and-list ticket 04):** `MainPage.fit.test.tsx` repeats the Place fixture and the answers of the `places` and `filteredPlaces` queries once more.

**Update (map-and-list ticket 06):** `MainPage.place.test.tsx` repeats the same fixture and answers, and the stand-in for the map library.

**Update (near-and-open ticket 01):** `src/entities/TooltipCardOnMap/ui/TooltipCardOnMap.test.tsx` repeats the `GetPlaces` Place `properties` once more.

**Update (near-and-open ticket 05):** `MainPage.area.test.tsx` repeats the Place fixture, the answers of the queries, the router's location and the stand-in for the map library once more, as `MainPage.near.test.tsx` does.

**Update (near-and-open ticket 06):** `src/features/LoadMap/ui/LoadMap.test.tsx` holds a `GetPlaces` Place too; adding `shortlistIds` to the query meant editing every copy again.

**Update (place-and-reviews ticket 07):** `MainPage.refresh.test.tsx` repeats the Place fixture once more, and `useDeleteReview.test.tsx` has one for the `place` query.

**Update (place-and-reviews ticket 01):** `DetailedPlace.deletion.test.tsx` has the `place` and `placeReviews` answers again, from a small server that keeps its state.

**Update (place-and-reviews ticket 06):** `PlacePage.test.tsx` has the `place` and `placeReviews` answers once more, and a Place as the `nearbyPlaces` query returns it.
