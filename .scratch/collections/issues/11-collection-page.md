# 11: The Collection page

**What to build:** `/cafes/kreuzberg/dog-friendly` is a page: a heading, a text and every matching Place, for people and for search engines alike.

**Blocked by:** 09 (Release the SEO base), 10 (Prototype); backend 05 (The Collections queries), deployed to production

**Status:** ready-for-agent

**Spec:** [Collections](../spec-2-collections.md)

The first full path through stage 2: address, data, page, function, sitemap. The embedded data (12), map (13) and links from other pages (14, 15) come next.

Nothing is published here. Tests use fixture intros. To look at a real page, put a draft on a local branch and don't merge it.

Backend ticket: `../coffemap-server/.scratch/collections/issues/05-collections-queries.md`. Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [ ] One module lists Ortsteile, themes, slugs, wording, published Collections with their Article slugs, and the six popular ones
- [ ] Intros are kept apart and load only with this page; a test checks that published Collections and intros match, with 60–100 words each
- [ ] The page has breadcrumbs, H1, the line of facts, the intro, all the Places on the chosen card, other themes here, this theme elsewhere, the Neighborhood link and "From the Journal" when Articles are named
- [ ] H1s and titles are worded as in the spec; the count isn't in the title
- [ ] Today's hours follow the day in Berlin; unknown hours are left out; nowhere does it say "no Wi-Fi"
- [ ] The function returns tags, breadcrumbs, `ItemList`, the text, every Place and the Collection links, without today's hours
- [ ] Unpublished Collections, unknown themes and Ortsteile, and `/cafes/kreuzberg` alone are 404
- [ ] Under 8 Places the page is `noindex` and leaves links and the sitemap, and comes back at 8; React, the function and the sitemap share one rule
- [ ] Collection views (with their source), Place opens and moves to another Collection send GA events
- [ ] Tests cover the page, the function's handler and the sitemap's; works by keyboard; checked at phone and desktop sizes
