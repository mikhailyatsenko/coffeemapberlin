# 12: The Collection list on the first paint

**What to build:** a person who comes from search sees the list at once, not grey boxes, and their own Favorites a moment later.

**Blocked by:** 11 (The Collection page)

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md)

The function already loads the Collection's data; it passes it on inside the HTML. That data is anonymous and may be an hour old.

Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [x] On a direct visit the first render has every Place, with no skeleton and no jump
- [x] React refreshes the data in the background; Favorites and own Ratings come only from that refresh
- [x] Until then no card claims that a Place isn't a Favorite
- [x] On moving to a Collection from another page, React loads the data itself and shows a skeleton
- [x] Embedded data for one Collection is never used for another
- [x] `</script>` inside the data is harmless; a page without the data, or with broken data, still works
- [x] Tests cover each case above

## Comments

**2026-12-28, implemented.** Checked with a temporary draft through `npm run preview:functions` against the local API, at 390 px on a slow connection and at 1440 px. The HTML of Kreuzberg / Work (27 Places) goes straight to 27 cards: no empty screen, no skeleton, no layout shift; Favorites come with the refresh, and a move to Neukölln shows the skeleton. The Place with `</script>` in its name is harmless. The data makes that page 39 KB, 6 KB compressed. The compiled function also ran in plain Node. Nothing is published. Not checked: production.

How it works:

- `api/_lib/collectionApi.ts` asks for all that React's `GET_COLLECTION` does except `isFavorite`, and a test compares the two: ticket 13 adds a field for the map to both.
- The data is JSON in `<script id="collection-data">` after React's root, with the Collection's path. The page takes it only for that path, and only once.
- It never enters Apollo's cache, which would tell other pages that these Places aren't Favorites.
- React starts after the page's code has loaded (`preloadPage` in `src/main.tsx`), and until then the function's HTML stays on the screen. If the code fails to load, React starts anyway.

Small decisions:

- A card has no Favorite button until the refresh has come and it is known whether the visitor is a User; its place is kept. That goes for Guests too, although their Favorites are in the browser. If the refresh fails, the list stays, without the buttons.
- Own Ratings aren't on this page's cards, so there is nothing to refresh.
- `collection_view` waits for the refresh, so its count is current and it is likelier to be known who the visitor is. A click before that sends the view first.
- On a direct visit the page no longer scrolls to the top on start: people may have scrolled the HTML by then.
- The links at the end still load on their own: they are below the whole list.

Review: the scroll, views lost on an early click, reuse of the data on a return and the DOM read in `lib/` were fixed. Noted for later: [Favorites right after signing in by email](../../ui-quick-fixes/issues/11-favorites-after-email-sign-in.md).
