# 04: A Place page starts with what matters, and has no holes on a wide screen

**What to build:** name, Rating, Open status and address right under the photo on a phone; photo and facts side by side on a wide screen, with the rate block filling the column; a bar with Directions, Save and Rate at the bottom of the phone's screen.

**Blocked by:** none (it meets 01-03 in the same widget: keep what they did)

**Status:** resolved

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

- [x] 390×844: name, Rating, Open status and address are seen without scrolling, for a name of one line and of two
- [x] 1440: no holes beside the photo, with little and with much known; 768 and 1024 look right
- [x] The bar: all three actions, Guest and User, saved and rated states, keyboard, screen reader; it covers nothing that matters
- [x] No "Rate place" above the rate block
- [x] A closed Place, a Place without hours, without Ratings, without a description
- [x] The Open status isn't shown twice
- [x] LCP element and CLS before and after are written in Comments
- [x] `rate_block_view`, `rate_place_click` still come once each
- [x] Tests cover the order of the facts, the bar and the missing parts

## Comments

Implemented. The facts are `components/PlaceFacts`, the buttons `components/PlaceActions`, the way there `components/Directions` of `widgets/DetailedPlace`.

**LCP and CLS**, the built site with its functions, one computer, no cache, a Guest. The LCP element is the Place photo (`main.jpg`), before and after, with the same address and priority.

| | before | after |
|---|---|---|
| 390×844 | LCP 548-1144 ms, 128,164 px² | LCP 516-612 ms (the last 6 loads), 96,123 px² |
| 1440×900 | LCP 544-768 ms, 322,624 px² | LCP 544-600 ms (the last 6 loads), 322,624 px² |
| CLS at 390 | 0 | 0 |
| CLS at 1440 | 0.12-0.14 | 0 |

The very first load of each build at 390 was the slowest: 1144 ms before, 1276 ms after (left out of the row above). The spread is the local machine's, so the times say "no worse", not "faster". CLS is the same with `placeReviews` late by 2-3 s, and at 768 and 1024. As a User with a Rating the page itself adds 0 as well, also when `placeReviews` and the answer about the User are both late; the Navbar's avatar adds 0.0003, as before.

Small decisions:

- **One set of buttons**, a row among the facts on a wide screen; CSS makes it the bar on a phone, and only there "Rate" shows. In the document it follows the address.
- **The bar hides** for a text field by CSS alone (`:has()`), and comes back a quarter of a second later, so that a press that takes the focus away still lands. The toasts' place is a CSS variable that the bar sets.
- **The blocks under the rate block wait for it** when the person can have a Rating (a User, a Guest identity, or not known yet): with a Rating the block is higher than its placeholder and would push them down. They keep their place, unseen, until `placeReviews` answers or fails. Nobody else waits.
- **"Rate" before the block is there** takes to the beans as soon as it shows.
- **The Footer** came into sight while the page's code loaded: that was most of the CLS at 1440. The page keeps the screen's height meanwhile.
- **On a wide screen the rate block stretches** to the bottom of the photo.
- **Directions with a Google id** has the name and address as the destination in words, which Google falls back on.
- **Save** reads "Saved" once it is.

Known limits:

- `env(safe-area-inset-bottom)` is 0 as long as the page's `viewport` has no `viewport-fit=cover`. The bar is ready for it, but turning it on concerns every page (a phone on its side), so it isn't done here. To look at on an iPhone.
- Twice in some twenty loads at 1440 there was a shift of 0.06-0.08 before React started: the HTML from the server was painted before its styles. That HTML isn't touched here.
- `useHasProvenIdentity` keeps its first answer while a component stays, as React Compiler remembers the read of the Guest identity. It was so before; it may mean that a Guest's first Rating has no "remove" until a reload.

Checked in the browser with the local backend: 390, 768, 1024 and 1440, 320 for overflow; names of one line, two lines and 120 letters; Guest and User, saved and rated; toasts, the sign-in and report windows, the lightbox, the phone's menu, a text field, the end of the page, the Tab order; one rate block that survives a change of width. With a changed answer, as there is no such Place locally: closed for good, two Place photos. The events only in tests, as they aren't sent outside production. Screen readers: names, roles and order were checked, not a real screen reader.
