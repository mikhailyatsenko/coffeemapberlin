# 03: "My reviews" shows the Places and lets a person edit, delete and sort

**What to build:** cards with the Place's photo and address, the Rating, text, Photos and marks, with "Edit" and "Delete", and a choice of order.

**Blocked by:** 01, 02; backend `.scratch/place-and-reviews/issues/03-my-reviews-in-full.md` (on the local backend already)

**Status:** resolved

## Why

**22, 1.** The page (`features/UserReviewActivity`, `entities/ReviewActivityCard`) has a name, a Rating and one button "Open place's page". No photo, address, edit, delete or order, and a Rating without text can't be removed here either.

## Decisions

- `userReviewActivity` now also gives `id` (of the Review), `photoNumbers`, `characteristics`, `placeAddress`, `placeImage`, `placeNeighborhood`, `ratingCount`. Ask with `cache-and-network`, so that a Review written a minute ago is there.
- A card: the Place's photo (`places-main-img/<id>/main.jpg` at the size shown, lazy, with the usual fallback picture), its name as a link to its page, the short address, "Your rating" with the bean, the text, the Photos as thumbnails, the marks as the Review card shows them, when it was. Parts that are missing leave no gap and no empty label. The look follows the cards of the Collection and Neighborhood pages, left-aligned, not the centred box of today.
- The photo and the name are real links; "Edit" and "Delete" are real buttons or links with words, at least 44 px high on a phone.
- "Delete" deletes the whole Review with the Undo of ticket 01. The card goes at once and comes back in its place with Undo.
- "Edit" leads to the Place page with the form open for a Review with text or Photos, and to the rate block for a Rating alone. Pass the wish in the history state, not in the address, and use it up once: a reload or Back must not open the form again.
- Order: "Newest" (default), "Highest rated", "Lowest rated"; a labelled native select, shown from two Reviews on. Without a Rating: last in both. The choice lasts while the page is open.
- Heading "My reviews" with how many there are. Nothing yet: a friendly sentence and a link to the map.
- Loading shows skeletons of the cards' size, so nothing jumps; an error offers to try again. Someone signed out sees what they see now.
- `entities/` get data by props only.

## Acceptance criteria

- [x] Cards for a full Review, a Rating alone, Photos alone, a long name, a long text
- [x] Edit from here opens the right thing; Back returns here, at the same place in the list
- [x] Delete with Undo, and without; the Place page agrees afterwards
- [x] The three orders
- [x] Empty, loading, error
- [x] Keyboard and screen reader; 390, 768 and 1440 without horizontal scroll
- [x] Tests cover this

## Comments

Implemented. The link's wish to edit is `shared/lib/editReview`; the Place page takes it up in `widgets/DetailedPlace/model/useEditOnArrival.ts`.

Small decisions:

- **What "Edit" opens** is decided by the Place page from the Review it has: the form for text or Photos, otherwise the rate block. The link only says that editing is wanted. The state is cleared on arrival. If the Place's Reviews fail to load, nothing opens later either.
- **The order** is kept in the history entry, so Back finds the list as it was left. A new visit starts with "Newest", and so does a reload, as the way through the sign-in page drops the state.
- **Not asked for:** `averageRating`, `ratingCount` and `placeNeighborhood`, as the card doesn't show them.
- **The Photos** are only shown; they don't open in a lightbox.
- **Focus:** after "Delete" it goes to the name on the next card, else the one above, else the heading; with Undo to the name on the card that is back. The first Tab after "Delete" goes to "Undo", as in ticket 01.
- **The cached list** follows a deletion, a new Rating, a text and removed or added Photos at once. After a deletion it is asked for again, so a late answer can't bring the card back. An empty cached list isn't believed until the server confirms it.
- **The count** in the heading isn't shown for none.

Known limits: if the person deletes here, leaves, comes back and only then presses "Undo", the card returns but the focus doesn't go to it. A Place opened by its name keeps the scroll of the page before, as from every other page of the site.

Checked in the browser with the local backend, as a User: the cards at 390, 768 and 1440 (a very long name put in by hand), no horizontal scroll; Edit for a text, for Photos with a Rating and for a Rating alone, and Back to the same scroll and order (390); Delete with Undo by tap (390) and by keyboard (1440); Delete without Undo, after which the server and the Place page agree; loading, error and empty with a stand-in answer (390). Only in tests: a Review of Photos alone, a failed deletion, late answers. Screen readers: names, roles and focus were checked, not a real screen reader.
