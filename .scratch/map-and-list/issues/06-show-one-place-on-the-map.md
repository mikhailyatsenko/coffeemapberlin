# 06: "Show on map" shows that Place, and its card fits the screen

**What to build:** "Show on map" opens the map with only that Place's marker and its card open. A Place's card on the map is always wholly visible.

**Blocked by:** 03 (the kept view), 04 (the map fits the results)

**Status:** ready-for-agent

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

## Acceptance criteria

- [ ] Place page → "Show on map": one marker, its card open and whole, at 390, 768 and 1440; a reload shows the same; the way back to all Places works
- [ ] A tap on markers near each edge at 390: the whole card is visible and doesn't cover the strip or Search
- [ ] A card's "show on map" in the main list opens the Place's card without hiding the neighbours
- [ ] A click on empty map closes the card as now; Filters, Search, the kept view and the fit of ticket 04 still behave
- [ ] Tests cover the address, the one-Place view, its end and an unknown id
