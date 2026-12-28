# 14: Links from Neighborhood and Place pages

**What to build:** a visitor on a Neighborhood page can open the full lists behind a Shortlist, and a visitor on a Place page can find more Places like it.

**Blocked by:** 11 (The Collection page)

**Status:** ready-for-agent

**Spec:** [Collections](../spec-2-collections.md)

Counts come from the summary query; hidden and unpublished Collections are left out by the shared rule. A Shortlist's total is for the whole Neighborhood and a Collection's for one Ortsteil, so in Mitte the two differ by design.

Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [ ] Under a Shortlist, below "See all N on the map": "Full lists: Kreuzberg (43) · Friedrichshain (35)"
- [ ] No line where the Neighborhood has no Collection to show
- [ ] "More like this in Kreuzberg" under a Place's Features, with the themes whose Feature it has, at most four, also for Places under 4.0
- [ ] A Place with no Collection to offer gets a link to its Neighborhood; a Place without one gets nothing
- [ ] If the summary fails, both pages work as before without the links
- [ ] The links are real ones, and the function's HTML for both pages has them too
- [ ] The source of the visit reaches the Collection's GA event
- [ ] Tests cover each case; checked at phone and desktop sizes
