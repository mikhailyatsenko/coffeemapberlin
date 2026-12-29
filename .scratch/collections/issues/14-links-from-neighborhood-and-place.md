# 14: Links from Neighborhood and Place pages

**What to build:** a visitor on a Neighborhood page can open the full lists behind a Shortlist, and a visitor on a Place page can find more Places like it.

**Blocked by:** 11 (The Collection page)

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md)

Counts come from the summary query; hidden and unpublished Collections are left out by the shared rule. A Shortlist's total is for the whole Neighborhood and a Collection's for one Ortsteil, so in Mitte the two differ by design.

Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [x] Under a Shortlist, below "See all N on the map": "Full lists: Kreuzberg (43) · Friedrichshain (35)"
- [x] No line where the Neighborhood has no Collection to show
- [x] "More like this in Kreuzberg" under a Place's Features, with the themes whose Feature it has, at most four, also for Places under 4.0
- [x] A Place with no Collection to offer gets a link to its Neighborhood; a Place without one gets nothing
- [x] If the summary fails, both pages work as before without the links
- [x] The links are real ones, and the function's HTML for both pages has them too
- [x] The source of the visit reaches the Collection's GA event
- [x] Tests cover each case; checked at phone and desktop sizes

## Comments

**2026-12-29, implemented.** Checked with a temporary draft through `npm run preview:functions` against the local API, at 390 and 1440 px: Friedrichshain-Kreuzberg, the Place with `</script>` in its name, a Place in Spandau, and by `curl` Schöneberg, whose Work with 7 Places is left out. The compiled function also ran in plain Node. Nothing is published. GA events are dropped outside production, so the source was checked by tests only. Not checked: production.

Until a Collection is published, every Place page shows only the link to its Neighborhood, and Neighborhood pages don't change.

Small decisions:

- Links read "Kreuzberg (26)" on a Neighborhood page and "Laptop-friendly (26)" on a Place page. Without a Collection it is "More places in Spandau". A Place that closed for good doesn't get that one: its header already says "Find another place in …". It does get "More like this".
- `COLLECTION_THEMES` now names each theme's Feature. The API owns that rule but doesn't tell it, so a change there has to be repeated here.
- While the counts load or when they fail, the link to the Neighborhood is left out too. The counts are requested together with the Place, not after it.
- The function asks for the counts apart from the page's data and waits a second at most. If they fail, the page is served without the links and the CDN keeps it for 5 minutes instead of an hour.
- In the function's HTML the lines of a Neighborhood stand under the theme's name ("Laptop-friendly"), not the Shortlist's ("Work"): the HTML has no Shortlists.
- Ticket 15 can use the same counts query and pass `state={{ source }}`; the footer's and the main row's links need no new rule.

Review: the CDN's time for a page without its links, the wait for the counts and the second link on a closed Place were fixed. Noted for later: [a failed query can break signing in](../../ui-quick-fixes/issues/12-sign-in-breaks-on-failed-refetch.md).
