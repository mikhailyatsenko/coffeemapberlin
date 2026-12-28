# 13: The map of a Collection

**What to build:** "Show on map" opens a map of just this Collection's Places on the same page.

**Blocked by:** 11 (The Collection page)

**Status:** ready-for-agent

**Spec:** [Collections](../spec-2-collections.md)

The main map's Filters know Neighborhoods, not Ortsteile, so a link to it can't show the same Places. The existing map feature reads the main page's store: reuse it only if it can take its Places from outside without a flag for this page.

Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [ ] The map library isn't requested until the button is pressed
- [ ] The map shows exactly the Collection's Places, fitted to them; a marker leads to the Place page
- [ ] The main map, its Filters and position are unchanged afterwards
- [ ] The button works by keyboard and says whether the map is open; the list stays usable
- [ ] If the map fails to load, the page says so and the list stays
- [ ] Opening the map sends a GA event
- [ ] Tests cover the button and the Places passed on; checked on a phone-sized screen
