# 06: "Show on map" shows that Place, and its card fits the screen

**What to build:** "Show on map" opens the map with only that Place's marker and its card open. A Place's card on the map is always wholly visible.

**Blocked by:** 03 (the kept view), 04 (the map fits the results), 05 (the row of chips)

**Status:** resolved

## Why

- **14.** Decided by the owner earlier (`.scratch/ui-ux-audit/issues/02-place-page-map-isolation.md`) but never built: from a Place page the map only flies to the point; no card, no highlight, the neighbours stay. Today `openOnMap` in `src/widgets/DetailedPlace/ui/DetailedPlace.tsx` sets `currentPlacePosition` in the places store and goes to `/`; `LoadMap` flies there. `PlaceCard` in the main list uses the same store field.
- **4.** At 390 the card's right edge reaches 476 px, the photo is cut off for western markers, and for low markers the card covers the strip. `LoadMap` opens `<Popup anchor="top">` and never moves the map.

## Decisions
- From a Place page: the address is `/?place=<id>`, so a reload and a shared link work. Only this Place's marker is on the map, its card is open. A chip in the row under Search says that one Place is shown ("Only <name> ×" or similar) and leads back to all Places; closing it, Search or applying Filters ends this view. An unknown or closed id: the ordinary main page.
- In this view the list shows the same one Place, so the list and the map agree. Going back by the browser returns to the Place page.
- From a card in the main list the neighbours stay (the person is browsing): the map goes to the Place and opens its card. It isn't written to the address.
- The marker of the open card is highlighted, whichever way it was opened.
- When a card opens, the map moves just enough for the whole card to be visible between Search with its row, the list or the strip of cards, and the map's buttons; if it is already visible, the map doesn't move. The card is never wider than the screen minus margins. Showing the Place in a bottom sheet on a phone belongs to a later group: don't do it.
- Remove the old position field from the store if nothing needs it.
- `prefers-reduced-motion`: jump, no flight.
- `place` is part of the set's key in tickets 03 and 04: this view never overwrites the kept view or list position of `/`. If `place` comes together with Filters or Search, `place` wins.
- Decide that an id is unknown only after the background batch has loaded (the first has 60 Places). Until then show neither all Places as the result nor the ordinary page.
- "Show on map" from a card wins over the fit of ticket 04, also when it turns Favorites off, and zooms to at least 17, where markers aren't clustered. The card on the map closes when its Place leaves the shown set.
- Mark the highlighted Place by a property or a layer of its own, not `feature-state`: ticket 08 needs it in `symbol-sort-key`, a layout property.

## Acceptance criteria

- [x] Place page → "Show on map": one marker, its card open and whole, at 390, 768 and 1440; a reload shows the same; the way back to all Places works
- [x] A tap on markers near each edge at 390: the whole card is visible and doesn't cover the strip or Search
- [x] A card's "show on map" in the main list opens the Place's card without hiding the neighbours
- [x] A click on empty map closes the card as now; Filters, Search, the kept view and the fit of ticket 04 still behave
- [x] Tests cover the address, the one-Place view, its end and an unknown id

## Comments

2026-12-29, implementation:

- The Place of the address is found by `pages/MainPage/model/useAddressPlace.ts`; `useFilteredPlaces` gives it as one more kind of result, so Filters applied in this view replace it only once their own results are there. `getMapTarget` returns `fitTo: 'place'` for it.
- The row says "Only", then a chip with the name and a cross. A long name is cut so that the cross stays in sight. After closing, the focus goes to the Filters button, as with the last Filter.
- `place` drops Filters and Search of the same address altogether, so an unknown id with them is the plain main page too. The address itself isn't rewritten.
- The view, the list position and "Back to map" stay those of the last ordinary main page: "Back to map" on a Place opened from this view leads there, the browser's Back to the one Place, shown anew. Closing the chip brings the map to the kept view of `/`, or to Berlin when none is kept.
- Search ends the view on the first letter (cleared before it reaches the address, the view comes back) and, as elsewhere, takes the place of its history entry.
- Opening this view turns Favorites off, as any address does. So Favorites, a Place, "Show on map", then twice back shows all Places, not Favorites.
- A card's "show on map" keeps Favorites on when the applied Filters leave its Place out: otherwise there would be no marker to show.
- `currentPlacePosition` is gone; the store has `placeToShow`, the id a card asks the map for, which the map clears.
- The highlight is a layer of its own, `highlighted-point`, filtered by the Place's id (`getHighlightLayer`). For ticket 08: the same id can go into an expression in `symbol-sort-key`.
- The card hangs under its marker as before, 10 px lower, and is narrower where the list leaves less than its 320 px (768). The map's buttons, the heart and the note about the map's data are obstacles (`lib/cardShift.ts`): the map goes the shortest way around them.
- The map brings the card into sight when it opens and when the window changes its size. Filters applied with a card open fit their results and don't look after the card.
- Two traps of the library: `flyTo` drops its `offset` under `prefers-reduced-motion`, and `event.viewState` of a reused map may be the one of an earlier page, which spoiled the kept view.
- The hint of the strip isn't spent on a single card.
- Checked in the browser on the dev server with the local API at 390, 768 (also with reduced motion) and 1440: "Show on map", a reload, the chip, Back, "Back to map", an unknown id, a card's "show on map" with and without Filters, and markers at eight edges and in the middle; the card's box was compared with everything that lies on the map.
- Code review: a letter typed and cleared at once took the card away and forgot the kept view; the card stayed closed when the Places loaded anew (a sign-in); Back could show Favorites at the address of one Place. All are fixed and tested. Left as it is, for the owner to decide: a card open while Filters or Search fit their results may end up partly covered.
