# 12: The Collection list on the first paint

**What to build:** a person who comes from search sees the list at once, not grey boxes, and their own Favorites a moment later.

**Blocked by:** 11 (The Collection page)

**Status:** ready-for-agent

**Spec:** [Collections](../spec-2-collections.md)

The function already loads the Collection's data; it passes it on inside the HTML. That data is anonymous and may be an hour old.

Safe to merge to `main` on its own: until a Collection is published, its address is a 404 and nothing links to it. A push to `main` deploys, so push with the owner's consent.

- [ ] On a direct visit the first render has every Place, with no skeleton and no jump
- [ ] React refreshes the data in the background; Favorites and own Ratings come only from that refresh
- [ ] Until then no card claims that a Place isn't a Favorite
- [ ] On moving to a Collection from another page, React loads the data itself and shows a skeleton
- [ ] Embedded data for one Collection is never used for another
- [ ] `</script>` inside the data is harmless; a page without the data, or with broken data, still works
- [ ] Tests cover each case above
