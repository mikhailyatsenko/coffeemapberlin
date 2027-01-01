# 01: Remove a Rating or a Review at once, with Undo, and see the right numbers after it

**What to build:** "remove" next to "change" in the rate block; deleting a Review without the system window, with an "Undo" in a toast; after either the whole site shows the new numbers and order.

**Blocked by:** backend `.scratch/place-and-reviews/issues/01-delete-takes-the-whole-review.md` (on the local backend already)

**Status:** ready-for-agent

## Why

- **1.** A Rating without text can't be removed: the pencil and the bin are on the Review card, and `shared/ui/ReviewCard` draws nothing without Review text or Photos. `features/RateNow/ui/RateBlock.tsx` offers only "change".
- **37.** `ReviewCard` asks with `window.confirm('Deleting review. Continue?')`, and there is no way back.
- **7.** After a deletion the page kept the old Average rating and the marked Characteristic until a reload. `shared/api/hooks/useDeleteReview.ts` rewrites only the list `GetPlaces` (read without variables, while the site asks with `limit` and `offset`, so it never matches) and not the Place. The server now clears the Characteristics too.
- The order of Places is the server's alone (the Weighted rating, never sent). A changed Rating changes it, so a list from the cache can't be patched: it has to be asked for again. `useAllPlaces` and `useFilteredPlaces` are cache-first, so even `revalidatePlaces()` brings the old order back from Apollo's cache. That holds for a new Rating as well.

## Decisions

**What is removed**
- "remove" next to "change" removes the Rating only (`deleteRating`): Review text, Photos and marks stay, each with its own way to go. The bin on the Review card removes the whole Review (`deleteAll`), marks included.
- "remove" shows for whoever could delete a Review (`useHasProvenIdentity`), and only when a Rating is saved, not while one is being saved.

**Undo**
- No question before. The Rating or the Review disappears at once, and a toast says "Rating removed" or "Review deleted" with an "Undo" button, for 7 seconds. The time stands still while the pointer or the focus is on the toast. The request goes out when the toast leaves; Undo before that sends nothing and brings everything back as it was, Photos included, which the server couldn't restore.
- The deletion waiting to be sent lives outside the components (a small store in `shared/stores/`), so moving to another page of the site neither loses nor hurries it. Leaving or closing the site (`pagehide`) sends it right away with `keepalive`; signing out sends it before the sign-out.
- At most one waits: a second deletion sends the first.
- While it waits, the page shows the Review as gone: not in the list, the form offered again, beans instead of the Rating and, for a whole Review, no marks of the person in the block and the counts. The Average rating and the number of Ratings change only with the server's answer, never by a guess.
- Something new for the same Place meanwhile: a new Rating replaces a waiting removal of the Rating (nothing is deleted, the toast goes); anything else, or a waiting deletion of the whole Review, sends the deletion first, waits for it, then saves.
- A failed deletion brings the Review back and says so in a toast. It must not be lost in the console.
- The toast is announced to screen readers, "Undo" is a real button reachable with the keyboard, and after a removal the focus goes to what took its place (the beans; the heading or form of the Reviews), not to the top of the page.

**After the server's answer**
- The Place (`PlaceDocument`) and its Reviews are asked for again in the background, as a new Rating does. `PlaceProperties` is normalized by id, so the numbers on all cards follow; `ownRating` becomes null where it is cached.
- Lists whose order may have changed are dropped from the cache (`places`, `filteredPlaces`; also `neighborhoodShortlists`, `collection`) together with `revalidatePlaces()`, in one function that both a deletion and a Rating on the Place page use. A Rating on a Neighborhood card keeps its rule: the page view stays as it is, in numbers and order (`useCardContribution`), and only the lists of other pages are refreshed.
- Don't reload lists that no page shows. Returning to the map after a deletion keeps the Filters, the map's view and the scroll as it does after a Rating today.
- The dead code that rewrote `GetPlaces` goes.

## Acceptance criteria

- [ ] Rating without text: remove, Undo; remove and wait; the Average rating and the number follow without a reload, on the page and in the list on the map
- [ ] Review with text, Photos and marks: delete, Undo brings back everything; delete and wait removes everything, marks too, also after a reload
- [ ] Nothing is sent before the toast leaves; on leaving the site it is sent at once
- [ ] Moving to another page during the 7 seconds: Undo still works there, or the deletion happens once
- [ ] A new Rating or text during the 7 seconds ends in the right state
- [ ] A failed deletion restores and tells
- [ ] After a changed or removed Rating the list on the map comes in the server's new order
- [ ] No `window.confirm` left in the Review card
- [ ] Keyboard and screen reader as above; 390, 768 and 1440
- [ ] Tests cover all of this

## Comments
