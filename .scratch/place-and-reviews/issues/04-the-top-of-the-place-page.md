# 04: A Place page starts with what matters, and has no holes on a wide screen

**What to build:** name, Rating, Open status and address right under the photo on a phone; photo and facts side by side on a wide screen, with the rate block filling the column; a bar with Directions, Save and Rate at the bottom of the phone's screen.

**Blocked by:** none (it meets 01-03 in the same widget: keep what they did)

**Status:** ready-for-agent

## Why

- **16.** At 390 the name starts at about 610 px: a square photo, then a box with the Average rating, then the name. Hours and address come two blocks later, Reviews after six. "Rate place" stands right above "Been here? Rate it".
- **25.** At 1440 a card with the name hangs in the middle next to a large photo, with empty space above and below (`.header` in `widgets/DetailedPlace/ui/DetailedPlace.module.scss`: two equal columns, `align-items: center`).
- The Open status exists (`shared/ui/OpenStatus`, now inside `entities/OpeningHours` in the Sidebar). It is moved up, not made anew.

## Decisions

**The facts**, in this order, left-aligned at every width: name (`h1`, with the closed mark), Average rating in one line with the number of Ratings (`shared/ui/RatingSummary`), Open status with today's hours, address with Neighborhood, description, the counts of Characteristics. The box `AverageRating` goes. The Neighborhood's badge leaves the photo and becomes a link to its page next to the address. For a Place closed for good the link "Find another place in …" stays and there is no Open status (`getCurrentHours` decides that already).

**Phone (up to 768)**
- The photo is less high than wide (4:3), so that at 390×844 the name, Rating, status and address are all seen without scrolling.
- Then: the rate block, Place info with Opening hours, Reviews, Features and the rest.
- A bar stays at the bottom of the screen: "Directions", "Save" (the Favorite, showing whether it is saved) and "Rate". It respects `safe-area-inset-bottom`; covers neither the end of the page, nor toasts (they appear above it), nor windows and the lightbox (they lie over it); and hides while a text field has the focus. It appears with the page's content, not over the skeleton, and shifts nothing. "Rate" takes to the beans as `RateBlockHandle.focusBeans` does and keeps sending `rate_place_click`; with a Rating it says so ("Your rating: 4").
- No second row of the same buttons in the header.

**Wide (above 768)**
- Photo on the right as now, facts on the left, both starting at the top. The rate block stands in the left column under the facts, so the space beside the photo is used, and "Rate place" isn't needed: the button goes. Directions and Save are a row under the address. When the left column is longer than the photo (questions open), the page simply grows.
- It looks right with little known (no description, no Ratings, no hours) and with a lot (a name of 120 letters, a long description). 769-1023 too.
- There is one rate block in the document, in one place; CSS decides where it stands. It must not be unmounted by a change of width.

**Directions** is for now a link to Google Maps with the Place as its destination (`https://www.google.com/maps/dir/?api=1&destination=…&destination_place_id=…`, by coordinates without a Google id), in a new tab. Ticket 05 makes more of it: build it as a component of its own.

**Blocks below**: Opening hours keeps today's hours and the button for all days but doesn't repeat the status. Place info keeps the address, phone and links.

The order on a phone needs the Sidebar in two parts: Place info with Opening hours, and the rest. On a wide screen they stand in one column without a hole between them. The order in the document is the phone's order.

**Speed.** The rate block waits for the Reviews, which are asked for after the Place (`useShowsRateBlock`). On a phone it is now within the first screen, so a placeholder of its height stands there, in the skeleton and after the Place has come, until it shows. The photo is the page's LCP: it must not load later, larger or with a lower priority than now. The skeleton gets the new shape, so that nothing moves when the content comes: CLS stays 0 at 390 and 1440, also with a slow answer of `placeReviews`: measure it with that one delayed. No new dependency, no script that measures the layout.

The HTML the server renders (`api/_lib/content.ts`) and `buildPlaceTags` don't change.

## Acceptance criteria

- [ ] 390×844: name, Rating, Open status and address are seen without scrolling, for a name of one line and of two
- [ ] 1440: no holes beside the photo, with little and with much known; 768 and 1024 look right
- [ ] The bar: all three actions, Guest and User, saved and rated states, keyboard, screen reader; it covers nothing that matters
- [ ] No "Rate place" above the rate block
- [ ] A closed Place, a Place without hours, without Ratings, without a description
- [ ] The Open status isn't shown twice
- [ ] LCP element and CLS before and after are written in Comments
- [ ] `rate_block_view`, `rate_place_click` still come once each
- [ ] Tests cover the order of the facts, the bar and the missing parts

## Comments
