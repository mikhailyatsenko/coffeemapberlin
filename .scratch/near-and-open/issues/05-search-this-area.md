# 05: "Search this area" narrows the list to what the map shows

**What to build:** after the person moves the map, a button "Search this area" appears; it leaves in the list only the Places in the visible part of the map.

**Blocked by:** 03 (Quick chips). Runs after 04 (Near me). If 04 isn't resolved, leave out every rule and criterion about Near me and say so in Comments.

**Status:** ready-for-agent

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

- [ ] Moving the map by hand brings the button; a press leaves in the list exactly the Places in the uncovered part of the map, and the map stands still
- [ ] The map's own moves never bring it
- [ ] Every combination above behaves as said: another Filter, Search, Open now, Near me, removing the chip, Clear all, Back, a reload, a shared link
- [ ] No loop: one press is one change of the list and none of the map
- [ ] At 390, 768 and 1440 the button overlaps nothing; it works by keyboard and is announced
- [ ] `CONTEXT.md` has the term, distinct from Neighborhood
- [ ] Tests cover the address, the narrowing, when the button shows, and the camera
