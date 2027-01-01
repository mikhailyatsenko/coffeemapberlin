# 06: Cards of the main page show Amenity icons

**What to build:** the small icons (work, dogs, outdoor seating, breakfast) that a Neighborhood's cards have, on the cards of the main page too.

**Blocked by:** 03 (Quick chips)

**Status:** resolved

## Why

**34.** 541 of 633 Places have no description, so their cards on the main page all look alike. A Neighborhood's cards have icons (`src/entities/NeighborhoodPlaceCard/components/AmenityIcons`), fed by `shortlistIds`; the API now fills that field in `places` too. Descriptions are out of scope.

## Decisions

- Not a copy: move `AmenityIcons` to `shared/ui/AmenityIcons`. A feature and two entities use it, and entities can't import each other. The generated `ShortlistId` may be imported there; only generated hooks are forbidden.
- The icons, their names and order stay the same as on a Neighborhood's page. The names agree with the quick chips of ticket 03 ("Laptop-friendly", "Outdoor seating", "Dog-friendly", "Breakfast & brunch"), on both pages.
- `GetPlaces` asks for `shortlistIds`. If the lists' types now agree, drop what worked around the difference.
- On the main page the icons fit into the present card: at 390 the strip doesn't grow and covers no more of the map. At ≤767 they lie over the bottom of the photo. A Place without any leaves no gap.
- The card on the map gets them too only if its size stays the same.
- A `title` on touch can't be read, so the icons need `role="img"` names, as now.

## Acceptance criteria

- [x] The icons are on the main page's cards at 390, 768 and 1440, in all lists: all, Filters, Search, Favorites, Near me (only if ticket 04 is resolved)
- [x] One Place has the same icons on the main page and on its Neighborhood's page
- [x] The strip's height at 390 and the scroll of the vertical list are as before; the longest combination (long name, status, distance, icons, badge) isn't cut or overlapped
- [x] The size of the start code grows by no more than the icons themselves
- [x] Tests cover a Place with all, some and none

## Comments

- The icons lie over the bottom of the photo at every width, not only at 767 and narrower: beside the text there is no room for four of them without a taller card, and the vertical list has to scroll as before.
- The names changed in `AmenityIcons` itself, so on a Neighborhood's page too: "Laptop-friendly" (was "Good for work") and "Dog-friendly" (was "Dog friendly"). The titles of that page's Shortlists stay as they were.
- The card on the map has them too, two by two over its photo, out of the flow, so its size can't change. They stand beside the photo's link, not in it, or the link would be named by them. On a touch screen a tap there goes through to the photo; with a mouse they show their names and don't open the Place.
- The code worked around no difference between the lists' types; only the tests added an empty `shortlistIds` to the filtered Places by hand, and that is gone.
- Checked in the built site. Every card's height is the same as in the build before: 135px in the strip at 390, the same total scroll at 1440 (99437px). Filters at 768 with the clock at 11:00 on a Wednesday; Search, Near me and Favorites at 390 with the real time (the location was played by a fake in the page). The server gives the same `shortlistIds` in `places` and `filteredPlaces` for all 637 Places.
- The start code is 0.16 KB larger gzipped.
- The longest combination was looked at on "Café LULO - Specialty Colombian Coffee & Roastery" at 390 with Near me: all four icons, the moving name, "only 2 ratings", the distance and the status, nothing cut or overlapped. Its page of Neukölln shows the same four icons. The full list was scrolled through at 390 and 1440. All lists draw the same card, so not every list was opened at every width.
- After the review: nothing to fix in the code. The names of the icons, of the quick chips and of the Collections agree but are written in three places; nothing but the tests holds them together.
