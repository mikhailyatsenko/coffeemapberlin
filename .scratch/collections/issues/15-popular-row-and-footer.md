# 15: The popular row and the footer

**What to build:** a visitor on the main page can start from an idea, and every other page leads to all Collections from its footer.

**Blocked by:** 11 (The Collection page)

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md); the variant chosen in [10](10-prototype-card-and-popular-row.md)

The top menu doesn't change. The footer isn't shown on the main page.

Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [x] The main page shows "Popular" and up to six links above the list, as chosen in 10
- [x] The row is hidden while Filters, Search or Favorites are on, and when no popular Collection can be shown
- [x] The footer lists the Ortsteile with their themes, without unpublished or hidden Collections; with none, it looks as it does today
- [x] The function's HTML for pages with a footer has the same links
- [x] The row causes no jump in the list or map when it loads
- [x] The source of the visit reaches the Collection's GA event
- [x] Tests cover the row in each state and the footer; checked at phone and desktop sizes

## Comments

**2026-12-29, implemented.** Row A of ticket 10, chips under Search. Checked with a temporary draft (all 28 published, six popular) through `npm run preview:functions` against the local API at 390, 800 and 1440 px: the row, Search, Favorites, a move from the row and from the footer, the footer's HTML by `curl`; Schöneberg / Work with 7 Places is left out. No layout shift was recorded while the main page loaded on a phone-sized screen. Nothing is published, `POPULAR_COLLECTIONS` is empty: ticket 17 chooses them. GA events are dropped outside production, so the source was checked up to the router's state and by tests. Not checked: production.

Small decisions:

- The row keeps the order of `POPULAR_COLLECTIONS`, skips those that aren't published or have under 8 Places, and shows six at most. Chips have no counts, as in the mockup.
- On a phone the Favorites button stands 40 px lower as soon as one popular Collection is published, even while the row loads or is hidden, so that it never moves under a finger.
- The footer's links have no counts; the Ortsteile are its headings.
- The function's HTML has the footer's links on every page it answers with 200. A 404 doesn't: search engines don't follow links from it, and an unknown address is answered without asking the API. App pages (sign-in and so on) and the main page are the static `index.html`.
- About, Contacts, Journal and the like now ask for the counts too: a second at most, and without an answer the CDN keeps the page for 5 minutes instead of an hour. While nothing is published, the function doesn't ask at all.
- A footer link on a Collection's page sends no `collection_nav_click`; the next `collection_view` has the source `footer`.

Review: the needless question about the counts was fixed.
