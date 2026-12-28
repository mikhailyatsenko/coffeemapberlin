# 04: Correct structured data

**What to build:** search engines get breadcrumbs and correct facts about Places, Neighborhoods and Articles, all on 3welle.com and within Google's rules.

**Blocked by:** 02 (Replace react-helmet), 03 (HTML for all public pages)

**Status:** ready-for-agent

**Spec:** [The SEO base](../spec-1-seo-base.md)

Two faults to fix: the main page's `ItemList` points at `berlincoffeemap.com`, and Place pages send an `aggregateRating` built partly from Google reviews, which Google's rules forbid. Losing any stars Google shows today is accepted.

Hours are stored as text such as "8 AM to 6 PM", with variants for closed days, split hours and round the clock.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [ ] `BreadcrumbList` on Places, Neighborhoods and Articles; no Neighborhood step for a Place without one
- [ ] `CafeOrCoffeeShop` on Places with name, address, coordinates, hours, phone, website and image; empty values are left out
- [ ] A day whose hours can't be read with certainty is left out; parsing has its own tests on real examples
- [ ] `ItemList` on Neighborhoods: position, name and link of every Place
- [ ] `Article` on Articles
- [ ] No `aggregateRating` anywhere; no address on another domain
- [ ] Each piece appears once, in the HTML and after React starts and after navigation
- [ ] `</script>` in a name is harmless
- [ ] Google's Rich Results Test accepts the HTML of a Place, a Neighborhood and an Article
