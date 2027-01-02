# 06: Good Places nearby at the end of a Place page

**What to build:** up to four cards of Places near this one, with the distance, instead of a list of text links.

**Blocked by:** 04; backend `.scratch/place-and-reviews/issues/04-nearby-places.md` (on the local backend already)

**Status:** resolved

## Why

**46.** After a Place that doesn't suit there is nowhere to go but four text links to Collections (`widgets/DetailedPlace/components/MoreLikeThis`, in the Sidebar).

## Decisions

- `nearbyPlaces(placeId)` gives up to four Places, chosen and ordered by the server; the site doesn't sort or filter them. The distance is from this Place, by `getDistance` and `formatDistance` of `shared/lib/distance`, and the heading says from where: "Nearby", each card "450 m from here" for a screen reader and "450 m" to see.
- A section of full width after the Reviews and the Sidebar, before "Back to map". A card: photo (`main.jpg` at the size shown, lazy), name as a link, Average rating with the number of Ratings, Open status, distance, Favorite. Use what there is (`entities/NeighborhoodPlaceCard`, `shared/ui/NeighborhoodLine`, `OpenStatus`, `RatingSummary`) before building another card. 1440: four in a row; 768: two; 390: compact rows one under another.
- The links to Collections stay, for people and for search engines: below the cards in the same section, in one quiet row ("More like this in Kreuzberg: …"); the link to the Neighborhood where there are no Collections, as now. They leave the Sidebar. Their `state` and texts stay.
- It must not slow the page: the query doesn't hold up the Place, its photo or its Reviews, and the photos load only near the screen. Room is kept while it loads, so the links and the footer don't jump. With no answer or an empty one the cards are simply left out.
- These cards are the first direct way from one Place page to another, and `DetailedPlace` keeps its state between them (`pages/PlacePage/ui/PlacePage.tsx` gives it no `key`): a text being edited for one Place would turn up in the form of the next. Give it `key={id}`.
- Going from card to card starts each Place at the top, and Back returns to where the person was.
- The component on the Suggest page is called `SimilarPlaces`: name this one differently (`NearbyPlaces`).

## Acceptance criteria

- [x] Four cards in the server's order with right distances; fewer; none; a failed query
- [x] A closed Place shows them too
- [x] The links to Collections work as before and are in the page where there are no cards
- [x] No request for a card's photo before the section is near; no layout shift
- [x] Start editing a Review, go to a Place nearby: its form is clean
- [x] Favorite on a card, Guest and User, agrees with the map
- [x] 390, 768 and 1440; keyboard; names
- [x] Tests cover this

## Comments

Implemented. The block is `components/NearbyPlaces` of `widgets/DetailedPlace`; the cards are those of `entities/NeighborhoodPlaceCard`, which now take a `distance`.

Small decisions:

- **The cards are used as they are**, so they also show the Amenity icons and the street, which the ticket doesn't list. The distance stands before the street. From 600 px on they are cards, two in a row, four from 1024; below 600, rows.
- **The query goes after the Reviews** have loaded or failed, so it competes with nothing above it. Until its answer the block has grey cards, and the links one row, of the height the real ones take. A name of one line therefore has a little space under it.
- **Opening at the top** holds for every way to a Place page but Back, Forward and a reload, where the browser brings the scroll back. On Back from a card that card is also put where it was on the screen: with "Show all details" open before, the page is shorter now and the scroll alone would be wrong.
- **`nearbyPlaces` is among the lists dropped after a Rating** (`shared/lib/placeLists`), since a Rating can bring a Place to 4.0 or under it.
- **The hearts** keep their shared name and get the name of the Place as their description for a screen reader.
- **No event** is sent for a press on a card: the ticket names none.
- The placeholder photo of these cards had a relative path, which doesn't work under `/place/`; it is absolute now.

Checked in the browser on the built site with the local backend:

- 390, 768 and 1440, and 360 for the height of the rows; nothing is wider than the screen.
- CLS from the block is 0, also with it on the screen and its answer 2.5-3 s late. A User's avatar in the Navbar adds 0.0003, as before.
- At 390 the cards' photos weren't asked for until the block was scrolled to.
- A Review being edited at Kuno15, then a card: the form is empty and the page at the top. Back: the same scroll, and the same card at the same height after the details were open.
- A heart on a card, Guest and User: the next Place page shows "Saved". For the User the number of Favorites on the map was right too.

Only in tests: no cards, fewer than four, a failed query, a closed Place. The keyboard was checked by the order and names of the controls, not with a real screen reader.

Known limits:

- With fewer than four Places, or none, the room kept is larger than needed, so what is below moves up when the answer comes.
- The state kept apart per Place inside the widget is no longer needed: `.scratch/architecture-debt/issues/20-place-page-latches-per-place.md`.
