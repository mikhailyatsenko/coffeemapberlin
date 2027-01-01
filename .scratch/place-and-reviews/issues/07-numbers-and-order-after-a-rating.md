# 07: After a Rating or a deletion the whole site shows the new numbers and order

**What to build:** the cache is right after every change to a Rating or Review: numbers and marks at once, the order of lists from the server.

**Blocked by:** backend `.scratch/place-and-reviews/issues/01-delete-takes-the-whole-review.md` (on the local backend already). It comes before 01.

**Status:** resolved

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

- [x] Delete a Review with text and marks: the Average rating, the number, the marks and their counts are right at once and after a reload, on the page and on the map's cards
- [x] A mark set right after the deletion is set, not unset
- [x] `deleteRating` of a Review with Photos only keeps the Review
- [x] After a new, changed or removed Rating the list on the map comes in the server's new order, with Filters too
- [x] A Rating on a Neighborhood card changes neither order nor numbers of that page view; the map has the new order afterwards
- [x] A refresh while the map is open: no empty list, nothing of the view changes
- [x] Tests cover all of this

## Comments

Implemented. The one function is `refreshPlaceLists` in `shared/lib/placeLists`; what a Rating or a deletion does to the cached Place and Review is in `shared/lib/reviewCache`.

- **The map's list** loads again as one request for every Place instead of the two batches, so it is swapped in one go. It is marked as out of date (`refreshId` in the places store) and loads only when the map is open or next opens. Coming back to the map shows the old list, with the new numbers of the rated Place, until the new one is there. If the refresh fails, the old list stays and the next visit tries again.
- **Lists on the page** stay in the cache until their new answer, so no page empties or shows a loader.
- **Neighborhood page:** it "holds" its lists while it is open. Any refresh then drops only `places`, and the other fields go when the page is left. The same protects it from a deletion that ticket 01 sends late.
- **Requests already on their way** aren't joined, or the old order could win. An answer about the Place that a later change has overtaken is thrown away.
- **Marks:** a mark now goes to a fixed state instead of turning over whatever the cache has, and is put back if the Place asked for earlier comes after it.
- **`deleteReviewText`** also takes the Photos out of the cached Review, as the server does.
- **Known limits:** a heart tapped in a *filtered* list in the moment it loads again can show its old state until the next load (in the list of every Place it is kept). Signing out during a refresh leaves the old order until the map is opened again.
- **Checked in the browser** with the local backend: at 390 a Rating, a deletion and a mark right after it on the Place page; the refresh with an open card at 390 and 1440, and with a scrolled list at 390 and 768; a Rating on a Neighborhood row and the map after it at 390 and 768. The card and the map stood still, no loader, no empty list.
