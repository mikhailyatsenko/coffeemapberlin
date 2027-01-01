# 05: "Search this area" narrows the list to what the map shows

**What to build:** after the person moves the map, a button "Search this area" appears; it leaves in the list only the Places in the visible part of the map.

**Blocked by:** 03 (Quick chips). Runs after 04 (Near me). If 04 isn't resolved, leave out every rule and criterion about Near me and say so in Comments.

**Status:** resolved

## Why

**11.** Moving the map doesn't change the list. The map already fits itself to every new set of results (`features/LoadMap/model/useMapCamera.ts`, `pages/MainPage/lib/getMapTarget.ts`), so a list that followed the map by itself would push the map, and the map the list, in a circle. Hence a button, and one rule: **an area never moves the map.**

## Decisions

- The button appears when the person has moved the map by hand (drag, wheel, pinch, zoom buttons, a cluster) and the move has ended. Never after the map's own moves: a fit, the flight to a Place, the nudge for a card, Near me. It goes away once pressed, with a new set of Places, and while one Place or Favorites are shown. It isn't there when it would change nothing: every shown Place is in sight, or none is.
- It stands over the middle of the uncovered part of the map, near its top: under the row of chips at 390, in the part beside the list at 768 and 1440. Marked `MAP_BUTTON`, not `MAP_COVER`: a cover would count as a covered strip across the whole map; it covers no other button and not the open card's text.
- The area is the uncovered part of the map (without the list, the strip, Search and the row), measured at the moment of the press with `getFreeArea` (`features/LoadMap/lib/cardPlacement.ts`), without the margins of `getFitPadding`. It is the bounding box of the four unprojected corners, so it also works on a rotated map. Round it outwards to 4 decimals and filter by the rounded values, so that a reload gives the same list.
- It is a Filter: in the address as `area=west,south,east,north` with 4 decimals; a value that isn't four numbers in order, or lies nowhere near Berlin, is ignored. In the row: "In this area ×". Counted in the badge, part of "Clear all"; not in the panel, but Apply there keeps it. It is worked out in the browser, like Open now, and the counts of the panel and of the empty message include it.
- The camera: turning an area on or off, or replacing it by another, moves nothing. While an area is on, other Filters, Search and Open now narrow within it and don't move the map either. When the old and the new set differ only by the area, the camera settles the new key without moving, even if the new key is `/` and even if the change came from "Clear all". When another Filter or Search went away together with the area, the usual rule holds. An address opened with an area shows that area; Back from a Place shows the kept view.
- Browser Back between an area and no area moves nothing.
- Near me pressed while an area is on takes the area away: the nearest are asked for. An area applied while Near me is on keeps the order by distance.
- The map may be moved again: the button appears again and replaces the area. The list starts from the top with each new area.
- The set's key (`placesKey`) names the area, so the list resets; the camera has to tell a set that differs only by its area. Write the rule in `getMapTarget` or beside it, with tests, not as a flag spread over components.
- Clusters are of the shown Places only, as with other Filters.

## Acceptance criteria

- [x] Moving the map by hand brings the button; a press leaves in the list exactly the Places in the uncovered part of the map, and the map stands still
- [x] The map's own moves never bring it
- [x] Every combination above behaves as said: another Filter, Search, Open now, Near me, removing the chip, Clear all, Back, a reload, a shared link
- [x] No loop: one press is one change of the list and none of the map
- [x] At 390, 768 and 1440 the button overlaps nothing; it works by keyboard and is announced
- [x] `CONTEXT.md` has the term, distinct from Neighborhood
- [x] Tests cover the address, the narrowing, when the button shows, and the camera

## Comments

- While an area is on, "it would change nothing" is judged by what a press would give: the button is there when what Filters and Search leave in sight, the present area aside, is something and isn't the present list. Without an area that is the rule of the ticket word for word.
- The button isn't there while another set loads or a word is being typed: the map goes to that set.
- With the open card in its way the button stands near the bottom of the map instead, and isn't there when the card is in both places. A card that opens moves itself off the button, as off the others.
- Pressing it puts the focus on the Filters button, as the other buttons that go away do. A screen reader hears "Search this area" when it comes and the number of Places after a press.
- The rule of the camera is `keepsMap` in `shared/lib/placesKey`: the map stays when the sets differ only by the area, and while the same area stays. Near me turned off together with an area moves nothing either.
- Several steps of history at once that change the area and another Filter, and leaving Favorites with an area on, show the area.
- Two presses in a row, a Filter and then the chip of the area before the answer comes, count as both going together: the map goes to the results.
- Near me takes away the area that was on when it was pressed. One chosen while the person is being found stays.
- A Neighborhood taken from the suggestions of Search narrows within the area, as every Filter does. If nothing is left, the message offers to remove the area.
- "Reset Filters" in the panel takes the area away too. With nothing found, the panel says that only the area on the map counts.
- The library says nothing of the person after a single turn of a mouse wheel (no `originalEvent`), so the map's hook `useHandMoves` listens to the wheel too. That also keeps the view they chose that way while Places still load.
- Checked in the built site at 390, 768 and 1440, at 11:00 on a Wednesday, and at 1440 with the real time at night: drag, swipe, wheel, zoom button, arrow keys, Enter on the button, reload, Back, the card under the button, Near me (the location was played by a fake in the page).
- After the review: a sideways wheel could let the map's next own move bring the button, and one turn of the wheel while Places loaded didn't hold the view. Both are fixed, with tests.
