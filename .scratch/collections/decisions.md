# Collections and the SEO base: decisions

Grilling session, 2026-12-28. Terms: `CONTEXT.md` (Collection, Ortsteil, Shortlist). Rendering: `docs/adr/0003-crawler-html-from-a-vercel-function.md`. Reverses "Standalone SEO work" in the Out of scope of `.scratch/engagement/map.md`.

## Goal

More people from search. Today: 59 Google clicks in 28 days (29 Nov – 26 Dec 2026), about 2 a day; Analytics counts ~7 users a day in all, probably many of them bots. Corrected on 2026-12-28: the decisions below were made on an estimate of ~30–40 visitors a day.

## Facts checked

- Every address returns the same `index.html` with status 200, unknown ones included (soft 404).
- 633 visible Places; the sitemap lists 695, 62 of them closed. The API does not expose a Place's closed status.
- `description` is on 92 of 633 Places, a photo on 632, opening hours on all 58 sampled. `filteredPlaces` returns neither hours nor Features.
- The map's Filters know Neighborhoods, not Ortsteile.
- `SEOPlacesList.tsx` structured data points at `berlincoffeemap.com` instead of `3welle.com`.
- `CoffeeShopSchema` sends `aggregateRating` built partly from Google reviews; Google's review snippet rules forbid aggregating ratings from other websites.
- `vite.config.ts` defines the whole `process.env` for client code. The live bundle holds only the values the code reads; a secret must never be read from client code.
- The site's top Search Console queries were not available; demand for Ortsteil names is an assumption.

Places with an Average rating ≥ 4.0, by the official Ortsteil boundaries:

| Ortsteil | All Places | laptopFriendly | breakfastBrunch | dogsAllowed | outdoorSeating |
|---|---|---|---|---|---|
| Mitte | 77 | 35 | 51 | 30 | 50 |
| Charlottenburg | 71 | 36 | 48 | 27 | 42 |
| Prenzlauer Berg | 67 | 32 | 49 | 37 | 52 |
| Kreuzberg | 64 | 26 | 43 | 36 | 39 |
| Friedrichshain | 50 | 19 | 35 | 27 | 31 |
| Neukölln | 47 | 19 | 26 | 26 | 26 |
| Schöneberg | 45 | 25 | 32 | 28 | 31 |

"All Places" is any rating.

## Decisions

1. **Geography.** 7 Ortsteile × 4 themes = 28 Collections. Neighborhood pages and Filters keep Neighborhoods. The Ortsteil is computed from coordinates against a boundary file in the backend, not stored: no production data write. Boundaries: Berlin's `alkis_ortsteile` WFS (gdi.berlin.de); check its licence before adding the file.
2. **HTML.** A Vercel function (ADR 0003) for Place, Neighborhood, Collection and Journal pages; simple pages take title and description from a table; unknown addresses get a real 404. HTML holds title, description, canonical, Open Graph, structured data, `<h1>`, text and Places as links. CDN cache of an hour, refreshed in the background. API failure: plain `index.html`, uncached. A Collection's data is embedded so React shows the list at once. One module builds the tags for both the function and React.
3. **Addresses, English only.** `/cafes/<ortsteil>/<theme>`. Ortsteile: `mitte`, `charlottenburg`, `prenzlauer-berg`, `kreuzberg`, `friedrichshain`, `neukoelln`, `schoeneberg`. `/cafes/<ortsteil>` alone is a 404 for now. German (`/de/...`) is reconsidered at the 8-week check.

   | Theme | Feature | H1 |
   |---|---|---|
   | `work` | laptopFriendly | Laptop-friendly cafes in Kreuzberg |
   | `breakfast-brunch` | breakfastBrunch | Breakfast & brunch in Kreuzberg |
   | `dog-friendly` | dogsAllowed | Dog-friendly cafes in Kreuzberg |
   | `outdoor-seating` | outdoorSeating | Cafes with outdoor seating in Kreuzberg |

   Title: H1 + `, Berlin | Berlin Coffee Map`. No "best". The count goes in the description and page text, not the title.
4. **Work** means laptopFriendly only, in Collections and in the Shortlist (drop Wi-Fi there). Wi-Fi is a mark on the card; its absence is never shown as "no Wi-Fi". Order everywhere: Average rating, then Rating count.
5. **Shortlist links.** "See all N on the map" stays. Below it, "Full lists: Kreuzberg (43) · Friedrichshain (35)" as real links; no line where the Neighborhood has no Collection. One backend query lists the Collections with their counts, for the sitemap and every link.
6. **Page**, top to bottom: breadcrumbs, H1, a line of facts from the database; an intro of 60–100 words; all Places (photo, name link, rating and count, address, today's hours, description if any, up to three useful Features); a map of just these Places, loaded on "Show on map"; links to other themes, other Ortsteile, the Neighborhood page and chosen Articles. Today's hours are rendered by React only, never in the cached HTML.
7. **Intros** are drafted by Claude, edited and approved by the owner, stored in the frontend repo, without numbers. No approved intro, no page. A separate check command reports a Place named in an intro that has closed or left the Collection.
8. **Threshold.** 15 Places to open a new Collection (a manual guideline). A published one under 8 stays at 200 but gets `noindex` and leaves the sitemap and all link blocks; it returns by itself at 8. A Collection dropped for good redirects (301) to the Neighborhood page.
9. **Sitemap** is a function at `/sitemap.xml`, cached for an hour; the static file is deleted. Contents: main, About, Contacts, Journal, published Articles, Neighborhoods with 8+ Places, published Collections with 8+ Places, open Places. No `priority`, `changefreq` or `lastmod`. API failure: 503.
10. **Closed Places.** Permanently closed: page stays with a "Permanently closed" mark and a link to the Neighborhood, `noindex`. Temporarily closed: "Temporarily closed" mark, stays indexable. Neither is in the sitemap. Deleted: 404.
11. **Structured data**, built in one place and output once: `BreadcrumbList` on all inner content pages; `ItemList` (position, name, link) on Collections and Neighborhoods; `CafeOrCoffeeShop` without `aggregateRating` on Places; `Article` in the Journal; the main page's `ItemList` with the right domain. Accepted cost: any stars Google shows today disappear.
12. **Links to Collections.** Place page: "More like this in Kreuzberg" under Features, only themes the Place has, at most four; a link to the Neighborhood page where there is no Collection. Main page: one row of six hand-picked links above the list, hidden while Filters, Search or Favorites are on; mock it up on mobile first. Footer: the seven Ortsteile with their themes. Journal: ordinary links in Articles; a Collection may name Article slugs, shown as "From the Journal". Nothing in the top menu.
13. **Measuring**, in Search Console, against a 28-day export taken before the stage 1 deploy. Eight weeks after the last batch of Collections:

    | Measure | Success | Investigate |
    |---|---|---|
    | Google clicks on `/cafes/...` per day, average of the last two weeks | ≥ 2 | < 1 |
    | Collections indexed, of 28 | ≥ 22 | < 14 |
    | Clicks on Place and Neighborhood pages | down by no more than 20% | down by more |

    A technical check after three weeks. GA events: Collection view, Place open, map open, move to another Collection, with the source of the visit (Neighborhood, Place, main page, footer, Collection).

## Stages

Backend goes first in each stage and only adds fields. A push to main deploys. Backend work is done in a separate session from ready tickets in `../coffemap-server/.scratch/`.

1. **Base.** Backend: a Place's closed status. Frontend: `.scratch/native-head-tags/issues/01-replace-react-helmet.md`, the shared tag module, the HTML function, 404s, sitemap, structured data fixes, closed marks. Place and Neighborhood titles do not change; every page gains a description and canonical. The owner exports the baseline before the deploy and submits the sitemap after it. Watch for errors for a week.
2. **Collections.** Backend: Ortsteil, the Collections query with counts, hours and Features in the list, Work without Wi-Fi. Frontend: the page, its map, all links. Intros in batches: Kreuzberg and Prenzlauer Berg (8), then the other 20.

## Tests

- **Backend:** a point near a boundary gets the right Ortsteil; closed Places and those under 4.0 are left out; count equals list length; the Work Shortlist and the map's Filter agree.
- **Function:** own title, description and canonical; every Place of the list in the HTML; 404 for an unknown address; API failure gives an uncached plain `index.html`; special characters in names are escaped.
- **Rules:** `noindex` and no links at 7 Places, back at 8; no page without an intro.
- **Sitemap:** no closed Places; 503 on API failure.
- **React:** one `<title>` and one description, also after navigation.
- **After deploy:** `curl` on one address of each type and Google's Rich Results Test.

## Out of scope

Writing Articles, new kinds of Places, German pages, Ortsteil hub pages, Ortsteile in Filters.
