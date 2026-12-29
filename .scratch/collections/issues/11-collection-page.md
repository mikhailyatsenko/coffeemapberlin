# 11: The Collection page

**What to build:** `/cafes/kreuzberg/dog-friendly` is a page: a heading, a text and every matching Place, for people and for search engines alike.

**Blocked by:** 09 (Release the SEO base), 10 (Prototype); backend 05 (The Collections queries), deployed to production

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md)

The first full path through stage 2: address, data, page, function, sitemap. The embedded data (12), map (13) and links from other pages (14, 15) come next.

Nothing is published here. Tests use fixture intros. To look at a real page, put a draft on a local branch and don't merge it.

Backend ticket: `../coffemap-server/.scratch/collections/issues/05-collections-queries.md`. Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [x] One module lists Ortsteile, themes, slugs, wording, published Collections with their Article slugs, and the six popular ones
- [x] Intros are kept apart and load only with this page; a test checks that published Collections and intros match, with 60–100 words each
- [x] The page has breadcrumbs, H1, the line of facts, the intro, all the Places on the chosen card, other themes here, this theme elsewhere, the Neighborhood link and "From the Journal" when Articles are named
- [x] H1s and titles are worded as in the spec; the count isn't in the title
- [x] Today's hours follow the day in Berlin; unknown hours are left out; nowhere does it say "no Wi-Fi"
- [x] The function returns tags, breadcrumbs, `ItemList`, the text, every Place and the Collection links, without today's hours
- [x] Unpublished Collections, unknown themes and Ortsteile, and `/cafes/kreuzberg` alone are 404
- [x] Under 8 Places the page is `noindex` and leaves links and the sitemap, and comes back at 8; React, the function and the sitemap share one rule
- [x] Collection views (with their source), Place opens and moves to another Collection send GA events
- [x] Tests cover the page, the function's handler and the sitemap's; works by keyboard; checked at phone and desktop sizes

## Comments

**2026-12-28, implemented.** `PUBLISHED_COLLECTIONS`, `POPULAR_COLLECTIONS` and the intros are empty, so every address under `/cafes/` answers 404 for now. Checked with a temporary draft through `npm run preview:functions` against the local API, at 390 and 1440 px and by keyboard: status codes, tags, the test Place with `</script>` in its name, Schöneberg / Work with 7 Places (`noindex`, not in the sitemap or links), a move to another Collection. The compiled functions also ran in plain Node. Not checked: production and the Rich Results Test.

Where things are:

- `src/shared/constants/collections.ts`: Ortsteile, themes, wording, published and popular Collections; no imports, so scripts can build it alone. The texts are next to it in `collectionIntros.ts`, an array of text and `{ placeId, name }` pieces, by `<ortsteil>/<theme>`. Only the lazy page chunk and the function load them.
- `src/shared/lib/collections`: finding a published Collection, the rule of 8, the links to show, the facts line. React, the function and the sitemap all use it.
- A link to a Collection passes `state={{ source }}` (`CollectionLinkState`): tickets 14 and 15 do the same.

Small decisions:

- The popular list is empty rather than filled with examples: ticket 17 chooses it.
- The published list and the intros must match both ways, drafts included: a draft adds both on its branch. Ticket 16 may need to loosen this.
- GA events: `collection_view` (ortsteil, theme, count, source), `collection_card_click` (with `place_id` and `section`: list or intro), `collection_nav_click` (with `to_ortsteil`, `to_theme`), all with `actor`, like the Neighborhood page's. Links in Articles load the page anew, so that source is read from the browser's referrer. A reload or a return with Back counts as `none`, not as the link again; after a visit from an Article it can still count twice.
- The Ortsteil's Neighborhood is written in our module, so breadcrumbs don't wait for the API or depend on it.
- Addresses are found in any letter case, with one lowercase canonical, as for Neighborhoods.
- When Wi-Fi is known of none of the Places, the facts line doesn't mention it. A day missing from a Place's hours is unknown, so left out.
- The function takes the Collection and the totals in one query; if it fails, the plain `index.html` is served. "From the Journal" is in React only, so the page doesn't depend on Strapi.
- "Read more" turns into "Show less" instead of disappearing, so that keyboard focus isn't lost; reaching a link in the folded lines unfolds the text.
- The whole card opens the Place page (story 11), Favorite lies above that link.
- No "Show on map" button until ticket 13.

For ticket 12: the page's code is a chunk of its own, and until it loads React shows an empty page. The first paint needs that solved as well as the embedded data.

Review: `MoreLinks` was split by the rules for `components/`, its data moved to a hook. Noted for later: [the visitor's time zone on the Place page](../../architecture-debt/issues/15-opening-hours-visitor-time-zone.md), [a missing default photo in Neighborhood cards that is requested without end](../../ui-quick-fixes/issues/10-missing-default-photo-loops.md).

**2026-12-29.** Tickets 11–16 deployed as `d872bb6` with nothing published: the site was checked with `curl` and in a browser at 1440 and 390 px, `/cafes/…` answers 404. Phone-sized screen, one computer, median of 5 loads. Before: main не измерено;place не измерено. After: main не измерено;place не измерено.
