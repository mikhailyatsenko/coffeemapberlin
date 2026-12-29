# 08: Names on the map don't overlap, and the Popular row shows that it goes on

**What to build:** names on the map give way to each other and to the circles; the row of chips under Search fades at the edge where more is hidden.

**Blocked by:** 05 (the row of chips), 06 (the highlighted marker)

**Status:** resolved

## Why

- **29.** Names lie over circles ("westberlin", "Exclusive Coffee Heidestraße"): `text-allow-overlap: true` in `namesLayer`, `src/features/LoadMap/model/layers/layers.ts`.
- **31.** At 1440 the Popular row (`src/pages/MainPage/components/PopularRow`) is cut in the middle of "Dog-friend" by a hard edge, without an arrow or a fade; its scrollbar is hidden.

## Decisions
- Names may be placed at another side of their marker or left out when there is no room; circles and cluster counts are always drawn. No name lies on a circle or a cluster. The name of the highlighted Place wins over others. The higher rated Place wins otherwise.
- A name that isn't drawn appears on zooming in; markers stay clickable as now.
- The row fades on the side where more is hidden, on both sides in the middle, not at all when everything fits. On a wide screen with a mouse there are also arrow buttons, or the wheel scrolls it: choose the simpler one that works by keyboard too. The same behaviour for the row of applied Filters from ticket 05: one shared piece, not two copies.
- Chips under a fade stay readable once scrolled or focused.
- Circle layers take no part in label collision: turning `text-allow-overlap` off only separates names from each other. Reserve the room of circles and clusters with invisible symbols of their size, in a layer above the names (placement runs from the top layer down).

## Acceptance criteria

- [x] At 390 and 1440, zoom 12 to 16, no name overlaps a circle, a cluster or another name
- [x] The Popular row and the row of applied Filters show at 390, 768 and 1440 that there is more, and every chip can be reached by mouse, touch and keyboard
- [x] No layout shift
- [x] Tests cover the edges of the row

## Comments

2026-12-29, done early after the check before release (see the comments of 04 and 05):

- `ChipRow` already fades on the sides where more is hidden. What is left for the row: arrows or the wheel, and a chip that is only partly in sight, which Chrome doesn't scroll to when it takes the focus ("Treptow-Köpenick" at 768).
- `features/LoadMap/lib/nameSides.ts` puts a name on the left of its marker when the edge or a button would cut it on the right. Collision with circles and other names has to keep that: the map's own variable anchors don't know the edge.

2026-12-29, implementation:

- Names: `text-allow-overlap` is off, and a layer of invisible symbols, `taken-room`, stands over the names and takes the room of every circle, cluster and the highlighted marker (`lib/layers.ts`, moved from `model/`). Its image is one transparent pixel, given to the map before the layers ask for it (`useRoomImage`), so the circles don't wait for the map's own icons.
- Sides: a name takes the right of its marker, or the left when the right is taken. `lib/nameSides.ts` now says which names may take only one side because the edge, the list or a button would cut or cover them on the other. Above and below a marker weren't added: the card hangs below, and a name on two sides already has room in most cases.
- The highlighted Place's name goes first, then by Average rating. Circles are stronger than both: a highlighted Place with circles on both sides has no name on the map, but its card names it.
- The row: the wheel, not arrows. It needs no more room or controls, and the keyboard goes from chip to chip. A sideways swipe and a pinch on a touchpad are left to the browser.
- A chip that takes the focus from the keyboard comes wholly out from under the fade; one wider than the row (most of Popular at 768) shows its beginning. Not on a mouse press: the chip would move away before the click ends.
- `ChipRow` serves the Popular row, the applied Filters, the suggestions of Search and the one Place, so all of them got this.
- Measured in the browser on the dev server with the local API at 390, 768 and 1440: zoom 12 to 16 in three parts of the city, the boxes of all names against the circles, clusters and each other, no overlaps. Every chip was reached by wheel and by focus there and back. The map stays in its own lazy chunk of the build, which the page doesn't preload.
- The map's own labels of streets and districts give way to the circles too, as they already did to the names.
- Code review: a chip focused after a Filter was removed by keyboard could end under the fade, a chip a little narrower than the row stayed partly under it, and the row held the wheel at its end. All are fixed; the first and the last have tests.
