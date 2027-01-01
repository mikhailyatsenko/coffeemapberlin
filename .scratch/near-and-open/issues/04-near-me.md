# 04: "Near me" sorts the list by distance

**What to build:** a "Near me" chip that asks for the person's location, puts the nearest Places first, shows "450 m" on each card and brings the map there.

**Blocked by:** 03 (Quick chips)

**Status:** resolved

## Why

**10.** "Find my location" (`GeolocateControl` in `src/features/LoadMap/ui/LoadMap.tsx`) only moves the map. The list still begins with the best rated Place of the city, without distances.

## Decisions

- The chip stands second, after Open now. It is an order, not a Filter: it removes no Place, isn't counted in the badge and isn't in the panel. It goes with Filters, Search, Open now and Favorites; with Search the nearest come first, whether the name matches or the address. "Clear all" turns it off too. With only Near me on, the row is that of "something applied".
- The address holds `sort=near`, never coordinates. The position stays in memory, is never stored, sent or logged.
- The browser is asked for the location only after a press on the chip or the map's button. An address opened with `sort=near` uses the location at once only if the permission was given before (Permissions API); otherwise the list has the usual order and the chip isn't pressed; the address isn't rewritten.
- Replace `GeolocateControl` with our own button in the same place and with the same look (keep the `maplibregl-ctrl` classes: `features/LoadMap/lib/cardPlacement.ts` finds obstacles by them), and draw the dot with a `Marker`. The library's control moves the camera by itself before it reports the position, disables its button for good after a refusal and times out after 6 seconds. The chip and the button call one function that uses `navigator.geolocation.getCurrentPosition` with a 10 second timeout. Remove the `geolocateSource` branch from `useMapCamera`. Pressing the map's button again takes the position again and never turns Near me off; pressing the pressed chip turns it off.
- While locating: the chip says so and can't be pressed twice; the list stays. Refused, not available, or longer than 10 seconds: a short message in the site's usual form (refused: that the browser's settings hold the permission), the chip isn't pressed, nothing else changes. No Place within 30 km: "You seem to be far from Berlin", and Near me stays off.
- Distance is the straight line, from coordinates; a pure function in `shared/lib`. "450 m" rounded to 10 m (under 10 m: "10 m"), from 1 km "1.2 km", from 10 km "12 km". On the main page's cards and the card on the map, only while Near me is on, in a place that doesn't change the card's height: at ≤767 on the line of the Neighborhood's badge, which is shortened if needed. `PlaceCard` is memoized by `properties` alone: add the distance to its comparison. The screen reader hears "450 m away".
- Turning it on, or a new set while it is on, is a new set for the list (it starts from the top) and for the map: the camera (`features/LoadMap/model/useMapCamera.ts`, target from `getMapTarget`) shows the person and the 5 nearest of the shown Places, not all of them. Turning it off moves nothing, although the set's key changes (possibly back to `/`, which today flies to the default view): the camera settles the new key (`settleMap`) without moving. This holds whenever two sets differ only by Near me, also through "Clear all" or Back. `placesKey` uses the order really applied, not `sort=near` from the address. Each newly obtained position is a new set: the key gets a counter kept in memory, never coordinates, so a repeated press on the map's button sorts again and moves the map again.
- While the person walks, the position is taken again when Near me is turned on or the map's button is pressed; the list isn't resorted by itself.
- If ordinary permission prompts can't be tried in the browser, use emulated geolocation; test denial with a fake.

## Acceptance criteria

- [x] A press sorts by distance, shows distances and brings the map to the person and the nearest Places, at 390, 768 and 1440
- [x] The map's button and the chip agree with each other in both directions
- [x] With Filters, Search, Open now and Favorites the nearest of them come first
- [x] Refusal, failure, timeout and a location far from Berlin each say what happened and leave the list as it was
- [x] Opening a shared `sort=near` never brings up the browser's question; Back from a Place keeps the order, the scroll and the view
- [x] No coordinates in the address, storage, requests or analytics
- [x] `CONTEXT.md` has the term
- [x] Tests cover the distance, the formats, the order and the failures

## Comments

- The distance stands on the line of the Neighborhood's badge at every width, on the card on the map too (`shared/ui/NeighborhoodLine`). Every Place has a Neighborhood now; a card without one would grow by that line.
- The dot is on the map only while Near me is on. After turning it off it would soon be wrong.
- "No Place within 30 km" means any Place, not only the shown ones; the check waits for the Places to load if it has to.
- With one Place shown (`?place=`) the map's button ends that view, as Search does.
- In Favorites the row of chips is hidden (ticket 03), so there Near me can only be turned on or renewed, by the map's button. Turning it off takes leaving Favorites or Back, which now keeps Favorites when it changes only Near me.
- "Reset Filters" in the panel and in the messages leaves Near me on: it isn't a Filter. "Clear all" also stops a search for the person that goes on.
- An address with `sort=near` and the permission given says what went wrong if the person isn't found, since the chip has said "Locating…".
- Failing while Near me is on keeps the last position and order.
- Leaving the page while the person is being found forgets the search. A Filter applied meanwhile stays, and Near me joins it.
- The 10 seconds are the browser's own timeout: they don't count while its question is on the screen, and the chip says "Locating…" until it is answered.
- The chip stays under the finger also when the position comes later than the press: `ChipRow` holds a chip that is `aria-busy`, unless the person scrolled the row.
- A screen reader hears "Locating…" and "Nearest places first".
- The maps of Collections keep the library's button: the ticket is about the main page.
- Checked in the built site at 390, 768 and 1440, with the clock at 11:00 on a Wednesday and with the real time at night. The browser's own question can't be answered by a script, so the location, the permission and every failure were played by a fake in the page. No layout shift beyond the map's buttons, which were there before.
- After the review: Back after turning it on in Favorites dropped them and moved the map; "Clear all" didn't stop the search for the person. Both are fixed, with tests.
