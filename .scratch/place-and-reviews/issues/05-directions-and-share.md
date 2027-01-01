# 05: Directions in one press, with the walking time, and sharing a Place or a Collection

**What to build:** "Directions" lets a person choose Google Maps or Apple Maps and see how long the walk is; "Share" on a Place page and a Collection page.

**Blocked by:** 04

**Status:** ready-for-agent

## Why

**42, 43.** The way to a Place is "Open on Google Maps" far down the page, for one map service only. Nothing on the site can be shared. Sharing Favorites is put off: not in this ticket.

## Decisions

**Directions** (the component of ticket 04, in the phone's bar and the wide header)
- A press opens a small menu with "Google Maps" and "Apple Maps": real links that open in a new tab, both with the Place as the destination and walking as the way. Google as in ticket 04 plus `travelmode=walking`; Apple `https://maps.apple.com/?daddr=<latitude>,<longitude>&q=<name>&dirflg=w`. Both are offered everywhere: no guessing of the device beyond putting Apple Maps first on Apple devices.
- The third line is the walk. Where the person is is asked only when they press "Show walking time", as Near me does, never on opening the page or the menu. If it is known already from Near me in this visit, the time is there at once. Position in memory only, never stored, sent or in the address.
- The time is an estimate: the way is the straight line (`getDistance` of `shared/lib/distance`) × 1.3, walked at 80 m a minute, and both numbers shown come from that way: "About 12 min on foot · 950 m" (`formatDistance`). From 90 minutes on, only the distance. Refused, not found, timed out: a short sentence as Near me has it, and the links keep working.
- `getPosition` (`pages/MainPage/lib/getPosition.ts`) and `locatedStore` (`pages/MainPage/model/locatedStore.ts`) are now needed by two slices: move them to `shared/lib/geolocation` and `shared/stores/located` without changing what they do. Near me works as before. Directions reads the position Near me found, but doesn't write its own there: Near me takes only a position near some Place (`checkIfFar`, which stays with the main page), and a far one in the store would pass unchecked. Directions keeps its own in memory of its slice.
- The menu closes with Escape, a press outside and a choice, gives the focus back, opens upwards from the phone's bar, and stays within the screen.
- The button "Open on Google Maps" in Place info stays: it shows the Place, not the way.

**Share**
- A button with an icon and the word "Share": in the facts of the Place page beside its name or address, and next to the heading of a Collection page. Not in the phone's bar.
- Where the browser can share (`navigator.share`), its own window opens with the title and the address; closing it is no error. Elsewhere the address is copied and a toast says "Link copied". If copying isn't allowed, show the address to copy by hand.
- The address shared is the clean one (`https://3welle.com` with the page's path), without parameters.
- One feature slice for both pages.
- Events through `trackEvent`: `directions_click` (`place_id`, `service`), `share_click` (`kind`: `place` or `collection`, and its id or path). Never the position.

Nothing of this may load before it is needed if it weighs more than a few KB, and the Collection's HTML from the server doesn't change.

## Acceptance criteria

- [ ] Both links lead to the right Place, with and without a Google id, with an apostrophe and an ampersand in the name
- [ ] The browser asks for the position only after "Show walking time"; allowed, refused, known from Near me, far away
- [ ] Near me on the map works as before, its tests pass
- [ ] Share: with and without `navigator.share`, cancelled, copying refused; Place and Collection
- [ ] Menu and buttons: keyboard, screen reader, 390, 768 and 1440
- [ ] Tests cover this

## Comments
