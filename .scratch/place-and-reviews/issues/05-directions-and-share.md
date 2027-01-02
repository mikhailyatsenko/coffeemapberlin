# 05: Directions in one press, with the walking time, and sharing a Place or a Collection

**What to build:** "Directions" lets a person choose Google Maps or Apple Maps and see how long the walk is; "Share" on a Place page and a Collection page.

**Blocked by:** 04

**Status:** resolved

## Why

**42, 43.** The way to a Place is "Open on Google Maps" far down the page, for one map service only. Nothing on the site can be shared. Sharing Favorites is put off: not in this ticket.

## Decisions

**Directions** (the component of ticket 04, in the phone's bar and the wide header)
- A press opens a small menu with "Google Maps" and "Apple Maps": real links that open in a new tab, both with the Place as the destination and walking as the way. Google as in ticket 04 plus `travelmode=walking`; Apple `https://maps.apple.com/?daddr=<latitude>,<longitude>&q=<name>&dirflg=w`. Both are offered everywhere: no guessing of the device beyond putting Apple Maps first on Apple devices.
- The third line is the walk. Where the person is is asked only when they press "Show walking time", as Near me does, never on opening the page or the menu. If it is known already from Near me in this visit, the time is there at once. Position in memory only, never stored, sent or in the address.
- The time is an estimate: the way is the straight line (`getDistance` of `shared/lib/distance`) × 1.3, walked at 80 m a minute, and both numbers shown come from that way: "About 12 min on foot · 950 m" (`formatDistance`). The time is always shown, from an hour on in hours and minutes: "About 1 h 35 min on foot · 7.6 km" (changed 2027-01-02; before, only the distance from 90 minutes on). Refused, not found, timed out: a short sentence as Near me has it, and the links keep working.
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

- [x] Both links lead to the right Place, with and without a Google id, with an apostrophe and an ampersand in the name
- [x] The browser asks for the position only after "Show walking time"; allowed, refused, known from Near me, far away
- [x] Near me on the map works as before, its tests pass
- [x] Share: with and without `navigator.share`, cancelled, copying refused; Place and Collection
- [x] Menu and buttons: keyboard, screen reader, 390, 768 and 1440
- [x] Tests cover this

## Comments

Implemented. The menu is `components/Directions` of `widgets/DetailedPlace`, sharing is `features/Share`.

Small decisions:

- **The menu is a button that shows a group of links**, not an ARIA `menu`: the links stay real links for the keyboard and screen readers. It also closes when the focus leaves it by Tab. A press on another field leaves the focus there; any other press gives it back to "Directions".
- **After "Show walking time"** the button gives way to the walk and the focus goes to the menu. If the person isn't found, the button stays above the sentence and asks again. The sentence is gone when the menu is opened anew.
- **The position found by Directions** serves the next Places of the visit too. Near me's comes first when both are known.
- **A walk of an hour or more** is told by the rounded minutes, so "60 min" never shows; whole hours go without minutes: "About 2 h on foot".
- **On a wide screen the menu opens downwards**, and the page scrolls just enough when the window is too low for it.
- **The messages about the location** moved to `shared/lib/geolocation` with `getPosition`, as both slices say them. "Far from Berlin" stays with Near me.
- **Share stands beside the address**, at the start of its line, so it adds no line to the facts; it is there without an address too.
- **`navigator.share` refused** for another reason than being closed (or open already): the address is copied instead.
- **Copying by hand** is a small window with the address selected.
- **`share_click`** carries `place_id` for a Place and `path` for a Collection.
- Tests are at the map links and the walk's text, `Directions`, `ShareButton` and both pages.

Checked in the browser on the built site with the local backend: a Place and a Collection at 390, 768 and 1440; position allowed, refused, known from Near me, and a walk too long for a time (since 2027-01-02 it has one); the keyboard, presses outside, a middle click, a window 420 px high; "Link copied" and the window to copy by hand. No layout shift at 390 and 1440 on either page, and the Collection still loads no map code. `ShareButton` is 1.4 KB compressed.

Known limits:

- Not tried on real devices: the browser's own share window and a screen reader. Names, roles and order were checked.
- The shared `Modal` holds no focus, so Tab leaves the window for copying by hand, as with the site's other windows.
- Closing by a press outside is now written four times: `.scratch/architecture-debt/issues/19-duplicated-press-outside.md`.
