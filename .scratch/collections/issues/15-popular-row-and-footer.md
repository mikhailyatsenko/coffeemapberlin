# 15: The popular row and the footer

**What to build:** a visitor on the main page can start from an idea, and every other page leads to all Collections from its footer.

**Blocked by:** 11 (The Collection page)

**Status:** ready-for-agent

**Spec:** [Collections](../spec-2-collections.md); the variant chosen in [10](10-prototype-card-and-popular-row.md)

The top menu doesn't change. The footer isn't shown on the main page.

Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [ ] The main page shows "Popular" and up to six links above the list, as chosen in 10
- [ ] The row is hidden while Filters, Search or Favorites are on, and when no popular Collection can be shown
- [ ] The footer lists the Ortsteile with their themes, without unpublished or hidden Collections; with none, it looks as it does today
- [ ] The function's HTML for pages with a footer has the same links
- [ ] The row causes no jump in the list or map when it loads
- [ ] The source of the visit reaches the Collection's GA event
- [ ] Tests cover the row in each state and the footer; checked at phone and desktop sizes
