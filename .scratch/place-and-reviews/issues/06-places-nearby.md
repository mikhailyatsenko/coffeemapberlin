# 06: Good Places nearby at the end of a Place page

**What to build:** up to four cards of Places near this one, with the distance, instead of a list of text links.

**Blocked by:** 04; backend `.scratch/place-and-reviews/issues/04-nearby-places.md` (on the local backend already)

**Status:** ready-for-agent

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

- [ ] Four cards in the server's order with right distances; fewer; none; a failed query
- [ ] A closed Place shows them too
- [ ] The links to Collections work as before and are in the page where there are no cards
- [ ] No request for a card's photo before the section is near; no layout shift
- [ ] Start editing a Review, go to a Place nearby: its form is clean
- [ ] Favorite on a card, Guest and User, agrees with the map
- [ ] 390, 768 and 1440; keyboard; names
- [ ] Tests cover this

## Comments
