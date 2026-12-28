# 04: Correct structured data

**What to build:** search engines get breadcrumbs and correct facts about Places, Neighborhoods and Articles, all on 3welle.com and within Google's rules.

**Blocked by:** 02 (Replace react-helmet), 03 (HTML for all public pages)

**Status:** resolved

**Spec:** [The SEO base](../spec-1-seo-base.md)

Two faults to fix: the main page's `ItemList` points at `berlincoffeemap.com`, and Place pages send an `aggregateRating` built partly from Google reviews, which Google's rules forbid. Losing any stars Google shows today is accepted.

Hours are stored as text such as "8 AM to 6 PM", with variants for closed days, split hours and round the clock.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [x] `BreadcrumbList` on Places, Neighborhoods and Articles; no Neighborhood step for a Place without one
- [x] `CafeOrCoffeeShop` on Places with name, address, coordinates, hours, phone, website and image; empty values are left out
- [x] A day whose hours can't be read with certainty is left out; parsing has its own tests on real examples
- [x] `ItemList` on Neighborhoods: position, name and link of every Place
- [x] `Article` on Articles
- [x] No `aggregateRating` anywhere; no address on another domain
- [x] Each piece appears once, in the HTML and after React starts and after navigation
- [x] `</script>` in a name is harmless
- [ ] Google's Rich Results Test accepts the HTML of a Place, a Neighborhood and an Article

## Comments

**2026-12-28, implemented.** The open box needs the HTML on Preview or production.

A page's structured data is part of its tags in `shared/lib/pageTags`, so the function and `PageHead` write the same pieces. The ones that came with the HTML go together with its other tags.

Decisions made on the way:

- A Place's own website is in `sameAs`; `url` and `@id` are its page on 3welle.com. So the data describes no other site, and the website is still there. Pictures stay at their hosts.
- Hours: "1 to 6 PM" is read as both in the afternoon; "11 to 2 PM" is left out, because it could be read two ways. A closed day is sent as 00:00–00:00 and round the clock as 00:00–23:59, as Google asks. All 4417 hours texts of the 633 Places in the public API can be read.
- An address that isn't "street, postcode" or "street, postcode town" stays whole in `streetAddress`, with no guess at the town. Before, everything after the first comma was taken for the postcode.
- The main page's `ItemList` now has the same shape as a Neighborhood's: position, name and link. The old one repeated each Place's address and a picture at an ImageKit address that isn't ours. It lists every loaded Place, not only those that Filters or Search leave.
- An Article has no `author`: the page doesn't show one. Its date is the one on the page. Its addresses are on 3welle.com even when its canonical address is elsewhere.
- Breadcrumbs of an Article: main page → Journal → Article.
- `CafeOrCoffeeShop` is still sent for a permanently closed Place: ticket 05 lands second and takes it away.

Checked in a browser on the built site with the function, against the local API: on Places, a Neighborhood and an Article the data React writes equals the function's, one of each piece, also after moves between pages. That includes the test Place with `</script>` in its name.
