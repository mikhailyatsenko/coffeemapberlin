# 03: "My reviews" shows the Places and lets a person edit, delete and sort

**What to build:** cards with the Place's photo and address, the Rating, text, Photos and marks, with "Edit" and "Delete", and a choice of order.

**Blocked by:** 01, 02; backend `.scratch/place-and-reviews/issues/03-my-reviews-in-full.md` (on the local backend already)

**Status:** ready-for-agent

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

- [ ] Cards for a full Review, a Rating alone, Photos alone, a long name, a long text
- [ ] Edit from here opens the right thing; Back returns here, at the same place in the list
- [ ] Delete with Undo, and without; the Place page agrees afterwards
- [ ] The three orders
- [ ] Empty, loading, error
- [ ] Keyboard and screen reader; 390, 768 and 1440 without horizontal scroll
- [ ] Tests cover this

## Comments
