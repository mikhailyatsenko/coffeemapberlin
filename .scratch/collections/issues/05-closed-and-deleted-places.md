# 05: Closed and deleted Places

**What to build:** a visitor sees at once that a Place is closed, for now or for good, and gets the Not found page for a Place that no longer exists.

**Blocked by:** 02 (Replace react-helmet); backend 01 (A Place says whether it is closed), deployed to production

**Status:** ready-for-agent

**Spec:** [The SEO base](../spec-1-seo-base.md)

Closed Places keep their pages, Reviews and Favorites; rating and reviewing stay available. A missing Place shows "Something went wrong" today.

Backend ticket: `../coffemap-server/.scratch/collections/issues/01-place-business-status.md`. Run codegen after it is deployed.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [ ] "Permanently closed" or "Temporarily closed" stands by the name, as text a screen reader reads with it, on the page and in the function's HTML
- [ ] A permanently closed Place links to its Neighborhood, is `noindex`, says so first in its description, and has no `CafeOrCoffeeShop` data (coordinate with 04, whichever lands second)
- [ ] A temporarily closed Place stays indexable
- [ ] `NOT_FOUND` and `BAD_USER_INPUT` show the Not found page; other errors still show "Something went wrong"
- [ ] An open Place's page looks the same as before
- [ ] Page tests and handler tests cover both kinds of closed Place and the missing one; checked in a browser at phone and desktop sizes
