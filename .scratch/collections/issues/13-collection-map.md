# 13: The map of a Collection

**What to build:** "Show on map" opens a map of just this Collection's Places on the same page.

**Blocked by:** 11 (The Collection page)

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md)

The main map's Filters know Neighborhoods, not Ortsteile, so a link to it can't show the same Places. The existing map feature reads the main page's store: reuse it only if it can take its Places from outside without a flag for this page.

Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [x] The map library isn't requested until the button is pressed
- [x] The map shows exactly the Collection's Places, fitted to them; a marker leads to the Place page
- [x] The main map, its Filters and position are unchanged afterwards
- [x] The button works by keyboard and says whether the map is open; the list stays usable
- [x] If the map fails to load, the page says so and the list stays
- [x] Opening the map sends a GA event
- [x] Tests cover the button and the Places passed on; checked on a phone-sized screen

## Comments

**2026-12-29, implemented.** Checked with a temporary draft through `npm run preview:functions` against the local API, at 390 and 1440 px: nothing of the map's code is requested before the press, all the markers fit, a tap opens the Place's name as a link. Without a network, `style.json`, the streets' source, all of their tiles or WebGL the page says that the map didn't load; hiding and showing it tries again. Nothing is published. Not checked: production, a real phone.

- `components/PlacesMap` on the Collection page is a map of its own from the same library; `CollectionMap` has the button, and `MapPanel` loads the map. `features/LoadMap` takes its position from the main page's store, always opens on the whole of Berlin and names its style by a relative address, so it would have needed a flag.
- `GET_COLLECTION` and the function's query gained `geometry { type coordinates }`. `type` isn't used here, but without it Apollo's cache would lose the one the main map has.

Small decisions:

- The map opens in place under the button, 360 px high, as in mockup A. One finger or the wheel scrolls the page; two fingers or the buttons move the map. It can also show the visitor's own position, only when asked.
- A tap picks the nearest marker within 18 px and shows its name, a link to the Place page: at this scale the markers are too close to open a page at once. Markers can't be reached by keyboard; the list has the same links.
- The button is disabled while the Places load, and absent when they failed to load or there are none.
- A few missing tiles, or anything that fails after the map is drawn, doesn't close it.
- When the API's list goes beyond the one that came with the HTML, an open map is drawn anew to fit it.
- GA: `collection_map_open` with the Collection, `actor` and `count`, on each opening; a Place opened from a marker is `collection_card_click` with `section: map`.
- The main map returns to its first position after a visit to any other page. That was so before and doesn't depend on this map, which is a separate one.

Review: a map without a single tile of the streets, which the library takes for a loaded one, and the fit after the refresh were fixed; the parts of the map got folders of their own. Noted for later: [the look of the maps is written twice](../../architecture-debt/issues/16-duplicated-map-look.md).
