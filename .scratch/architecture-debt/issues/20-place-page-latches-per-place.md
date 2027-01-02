# 20: The Place page still keeps its state apart per Place, though each Place now starts afresh

**Status:** needs-triage

- **Rule:** Speculative Generality (smell baseline in the code-review skill).
- **Files:** `src/widgets/DetailedPlace/model/useShowsRateBlock.ts`, `useHoldsBlocksBelow.ts` and `useFocusBeans.ts` remember which Place their state is of, and `ui/DetailedPlace.tsx` and `components/PlaceActions` give `key={placeId}` to parts of the page. Since ticket 06 of place-and-reviews `pages/PlacePage` gives the whole widget `key={id}`, so none of it is needed on the site. `DetailedPlace.test.tsx` still changes `placeId` without the key.
- **Why it wasn't fixed in place:** the widget would then rely on the page for it, and its hooks and tests from several tickets would be rewritten. That is a refactor of its own, with no change for people.
