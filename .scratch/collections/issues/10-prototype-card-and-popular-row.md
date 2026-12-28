# 10: Prototype: the Collection card and the popular row

**What to build:** the owner sees and picks how a Collection's card and page look, and where the row of popular Collections sits on the main page.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md)

A throwaway prototype (`/mattpocock-skills:prototype`) with real Places, on a branch of its own. The main page is a full-screen map with an endless list and no footer, so on a phone every line costs something.

To settle:
- the card: photo, name, Average rating and count, address, today's hours, description, up to three Features;
- which Features help on Breakfast & brunch and Outdoor seating (Work: Wi-Fi, Quiet; Dog friendly: Outdoor seating);
- the order and look of the intro, the "Show on map" button and the links;
- the row: position, height and scrolling on a phone.

- [x] Two or three variants of the card and of the row, at 390 and 1440 px wide, in the site's own type and colours
- [x] Shown with a long name, a long description, no description and unknown hours
- [x] The owner has chosen; the choice and its reasons are in Comments, with a pointer to the branch
- [x] No prototype code is merged

## Comments

### 2026-12-28: the mockups are ready, the choice is the owner's

Branch: `prototype/collections`. It is never merged: ticket 11 and ticket 15 build the chosen variants anew.

**How to open.** `npm run dev` on this branch, no backend needed (Place photos and map tiles come from the internet). The purple bar flips the variants, so do the `←` and `→` keys; `&bar=0` hides it.

- Row on the main page: <http://localhost:5173/?variant=A>, `B`, `C`
- Collection page: <http://localhost:5173/cafes/kreuzberg/work?variant=A>, `B`, `C`. The bar also has "Features 1 / 2" (`&features=2`) and "Hard cases" (`&edge=on`: a 120-character name, the longest description, unknown hours without a description).
- Feature sets differ on `/cafes/prenzlauer-berg/breakfast-brunch` and `/cafes/prenzlauer-berg/outdoor-seating`.

Screenshots at 390 and 1440 are in the owner's `coffeemap-data/tools/collections/mockups`: `row-<variant>-<width>`, `collection-<variant>-<width>-<1 first screen, 2 hard cases, 3 map open, 4 links>`, `features-<theme>-set<1|2>-390`.

**The Collection page and card** (Kreuzberg, Work, 26 Places; heights at 390 px)

| | A: Rows | B: Photo cards | C: Guide + map |
|---|---|---|---|
| Card | small photo on the left, Features as outlined pills | large photo, hours lie on it, Features as tinted pills; three columns on a desktop | no box, text first, small photo on the right, Features as a line of text |
| Card height, average | 155 px | 354 px | 147 px |
| Whole page | 5,600 px | 11,000 px | 4,800 px |
| First card starts at | 552 px | 550 px | 437 px |
| Long name | cut after two lines | cut after two lines | shown in full |
| Intro | in full, left-aligned | in full, centred | three lines and "Read more" on a phone, in full on a desktop |
| "Show on map" | button under the intro, the map opens in place | floating button, the map covers the screen | panel with the Places as dots; beside the list on a desktop, a strip on a phone |
| Links | lists at the end | themes as tabs above the list, the rest at the end | compact lines at the end |

Only A keeps the spec's order exactly: B moves the themes above the list, C puts the map beside it on a desktop. No description and unknown hours leave no gap or placeholder in any variant.

**The row**

| | A: Chips under Search | B: Photo tiles on the list | C: First card of the list |
|---|---|---|---|
| Phone | one line under Search, scrolls sideways, covers 44 px of the map | tiles right above the cards, scroll sideways, cover 64 px of the map | takes no height, all six visible at once, but the first Place is one swipe away |
| Desktop | on the map beside Search, takes nothing from the list | above the list, pushes it down 96 px | first card, scrolls away with the list |
| Shows | theme and Ortsteil | the same, with a photo and the count; no visible "Popular" on a phone | theme and Ortsteil |

C departs from the spec's "one row, scrolling sideways". In all three the row disappears while Filters, Search or Favorites are on.

**Features for the two open themes** (share of the Places in Kreuzberg and Prenzlauer Berg together)

| Theme | Set 1 | Set 2 |
|---|---|---|
| Breakfast & brunch | Vegan options 52%, Takes reservations 15%, Outdoor seating 84% | Vegan options 52%, Kid-friendly 73%, Great desserts 17% |
| Outdoor seating | Dogs allowed 66%, Wine, beer & cocktails 37%, Kid-friendly 65% | Good for laptops 59%, Breakfast & brunch 85%, Lunch 49% |

**Recommendation:** card and page A, row A, Features set 1. A is compact and follows the spec, so ticket 11 needs no new decisions; from C the folded intro on a phone is worth taking. Row A keeps the first Place in view and costs the least of the two that do. Set 1 answers what people ask before going (can I book, can the dog come) and leaves the fewest cards without a Feature.

**Small decisions made here**

- Data: `src/shared/lib/collectionsPrototype/data.json`, 186 real Places from the public API on 2026-12-28 (85 KB), with the Collections of Kreuzberg and Prenzlauer Berg only. Other Ortsteile show a note, and the main map shows 185 Places instead of 633.
- All 342 Places in the 28 Collections have hours, so the "unknown hours" case is a real Place with its hours removed. The long name and long description are real, from outside Kreuzberg.
- The intro is a stand-in of the right length, put together from the data. The six popular links are examples from the first batch, and so are the two Articles.
- A Place page opened from a mockup needs a backend. Favorites work for a Guest, in the browser only.
- The mockups exist only under `npm run dev`; a build doesn't have the route or the row.

**The owner's choice, 2026-12-28**

- Card and page: A, with the intro folded on a phone as in C (three lines and "Read more"), in full on a desktop. The whole intro stays in the HTML.
- Row: A, chips under Search.
- Features: set 1. Breakfast & brunch: Vegan options, Takes reservations, Outdoor seating. Outdoor seating: Dogs allowed, Wine, beer & cocktails, Kid-friendly.
- Why: A is compact and keeps the spec's order; row A covers little of the map and keeps the first Place in view; in A the full intro fills most of a phone's first screen; set 1 answers what people ask before going.
