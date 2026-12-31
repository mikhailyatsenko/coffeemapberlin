# 06: Cards of the main page show Amenity icons

**What to build:** the small icons (work, dogs, outdoor seating, breakfast) that a Neighborhood's cards have, on the cards of the main page too.

**Blocked by:** 05 (Search this area)

**Status:** ready-for-agent

## Why

**34.** 541 of 633 Places have no description, so their cards on the main page all look alike. A Neighborhood's cards have icons (`src/entities/NeighborhoodPlaceCard/components/AmenityIcons`), fed by `shortlistIds`; the API now fills that field in `places` too. Descriptions are out of scope.

## Decisions

- Not a copy: `AmenityIcons` becomes shared by both cards, at the place `docs/agents/architecture.md` gives it (an entity's private component can't be imported from outside).
- The icons, their names and order stay the same as on a Neighborhood's page. The names agree with the quick chips of ticket 03 ("Laptop-friendly", "Outdoor seating", "Dog-friendly", "Breakfast & brunch"), on both pages.
- `GetPlaces` asks for `shortlistIds`. If the lists' types now agree, drop what worked around the difference.
- On the main page the icons fit into the present card: at 390 the strip doesn't grow and covers no more of the map. If there is no free room, they share a line with another short element. A Place without any leaves no gap.
- The card on the map gets them too only if its size stays the same.
- A `title` on touch can't be read, so the icons need `role="img"` names, as now.

## Acceptance criteria

- [ ] The icons are on the main page's cards at 390, 768 and 1440, in all lists: all, Filters, Search, Favorites, Near me
- [ ] One Place has the same icons on the main page and on its Neighborhood's page
- [ ] The strip's height at 390 and the scroll of the vertical list are as before; the longest combination (long name, status, distance, icons, badge) isn't cut or overlapped
- [ ] The size of the start code grows by no more than the icons themselves
- [ ] Tests cover a Place with all, some and none
