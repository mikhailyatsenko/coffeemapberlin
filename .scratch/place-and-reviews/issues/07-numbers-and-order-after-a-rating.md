# 07: After a Rating or a deletion the whole site shows the new numbers and order

**What to build:** the cache is right after every change to a Rating or Review: numbers and marks at once, the order of lists from the server.

**Blocked by:** backend `.scratch/place-and-reviews/issues/01-delete-takes-the-whole-review.md` (on the local backend already). It comes before 01.

**Status:** ready-for-agent

## Why

- **7.** After a deletion the page kept the old Average rating and the marked Characteristic until a reload. `shared/api/hooks/useDeleteReview.ts` rewrites only the list `GetPlaces` (read without variables, while the site asks with `limit` and `offset`, so it never matches) and not the Place. The server now clears the Characteristics too with `deleteAll`.
- The order of Places is the server's alone (the Weighted rating, never sent), and a Rating changes it. So a cached list can't be patched, it has to be asked for again. `useAllPlaces` and `useFilteredPlaces` are cache-first: even `revalidatePlaces()` brings the old order back from Apollo's cache. That holds for a new Rating as well.

## Decisions

- In the mutation's `update`, from its answer: `averageRating` and `ratingCount` of the Place (`PlaceProperties` is normalized by id, so all cards follow); the removed parts leave the cached Review; `ownRating` becomes null where the Rating went; after `deleteAll` the person's marks become `pressed: false` and their counts go down by one. Otherwise there is a moment in which the old Review shows again and a fresh mark, being a toggle, turns the wrong way (`useToggleCharacteristic.ts`). Only then the Place and its Reviews are asked for again in the background.
- After `deleteRating` a Review with Text or Photos stays in the list; today one with Photos only is thrown out. One with nothing left goes.
- One function refreshes the lists: it drops `places`, `filteredPlaces`, `neighborhoodShortlists` and `collection` from the cache and makes the places store load again. A deletion and a Rating on the Place page use it.
- A Rating on a Neighborhood card keeps its rule (`useCardContribution`): that page view stays as it is, in numbers and order. The page itself watches `filteredPlaces` and `neighborhoodShortlists`, and dropping a watched field makes Apollo ask at once. So from a card only `places` is dropped at once, the other fields when the page is left.
- It may happen while the map is open (from ticket 01 on, a deletion can be sent later than the page was left). `revalidatePlaces()` empties the list, turns Favorites off and forgets the Place to show; that must not happen to someone looking at the map: the old list stays until the new one is there, and Favorites, Filters, the open card, the map's view and the scroll stay. Sign-in and sign-out keep what they do today.
- Don't load lists that no page shows.
- The dead code that rewrote `GetPlaces` goes. The system window on deletion stays for now: ticket 01 replaces it.

## Acceptance criteria

- [ ] Delete a Review with text and marks: the Average rating, the number, the marks and their counts are right at once and after a reload, on the page and on the map's cards
- [ ] A mark set right after the deletion is set, not unset
- [ ] `deleteRating` of a Review with Photos only keeps the Review
- [ ] After a new, changed or removed Rating the list on the map comes in the server's new order, with Filters too
- [ ] A Rating on a Neighborhood card changes neither order nor numbers of that page view; the map has the new order afterwards
- [ ] A refresh while the map is open: no empty list, nothing of the view changes
- [ ] Tests cover all of this

## Comments
