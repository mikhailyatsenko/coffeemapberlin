# 05: Closed and deleted Places

**What to build:** a visitor sees at once that a Place is closed, for now or for good, and gets the Not found page for a Place that no longer exists.

**Blocked by:** 02 (Replace react-helmet); backend 01 (A Place says whether it is closed), deployed to production

**Status:** resolved

**Spec:** [The SEO base](../spec-1-seo-base.md)

Closed Places keep their pages, Reviews and Favorites; rating and reviewing stay available. A missing Place shows "Something went wrong" today.

Backend ticket: `../coffemap-server/.scratch/collections/issues/01-place-business-status.md`. Run codegen after it is deployed.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [x] "Permanently closed" or "Temporarily closed" stands by the name, as text a screen reader reads with it, on the page and in the function's HTML
- [x] A permanently closed Place links to its Neighborhood, is `noindex`, says so first in its description, and has no `CafeOrCoffeeShop` data (coordinate with 04, whichever lands second)
- [x] A temporarily closed Place stays indexable
- [x] `NOT_FOUND` and `BAD_USER_INPUT` show the Not found page; other errors still show "Something went wrong"
- [x] An open Place's page looks the same as before
- [x] Page tests and handler tests cover both kinds of closed Place and the missing one; checked in a browser at phone and desktop sizes

## Comments

**2026-12-28, implemented.** Preview and production are checked in ticket 09.

Decisions made on the way:

- The mark stands inside the `<h1>`, so a screen reader reads it with the name, also when moving by headings. The function writes the same heading.
- A closed Place, for now or for good, shows no opening hours: not on the page, not in the function's HTML, not in the structured data. Of the 56 closed Places the public API returned (from the old sitemap), 53 still have stored hours, and "Today open: 8 AM to 6 PM" would stand below "Permanently closed". The rule is `getCurrentHours` in `shared/lib/pageTags`.
- A permanently closed Place is `noindex` without `nofollow`, unlike the other pages out of the index: its page links to its Neighborhood. It keeps its canonical address, share preview and breadcrumbs.
- The link reads "Find another place in Mitte"; a Place without a Neighborhood has none. If every Place of a Neighborhood closed, it would lead to the Not found page.
- A temporarily closed Place's description doesn't mention it, as the spec asks for that only when it closed for good.
- `NOT_FOUND` and `BAD_USER_INPUT` are one shared constant for the function and React.
- Codegen also brought in the backend's Collections types; nothing uses them yet.

Checked in a browser on the built site with the function, against the local API, at 390 and 1280 px: both closed Places, a missing and a malformed id, and an open Place.
