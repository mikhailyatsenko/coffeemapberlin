# Spec 1: The SEO base

Status: ready-for-agent
Decisions: [decisions.md](decisions.md). Rendering: [ADR 0003](../../docs/adr/0003-crawler-html-from-a-vercel-function.md). Includes: [Replace react-helmet](../native-head-tags/issues/01-replace-react-helmet.md). Next stage: [Collections](spec-2-collections.md), which starts only after this one is in production.

## Problem Statement

Almost everyone who finds 3welle.com comes from search, yet to a search engine every page looks the same until its JavaScript runs. A Place, a Neighborhood and an Article all return one HTML file with the title "Berlin Coffee Map", one description and no content. Bots that don't run JavaScript never see anything else. An address that doesn't exist answers 200, so search engines may treat it as a real, empty page.

The sitemap is a file updated by hand. It lists 62 closed Places and no Neighborhoods, Journal or Articles. The structured data names the wrong domain on the main page, and on Place pages it passes on an Average rating built partly from Google reviews, which Google's rules forbid.

A closed Place looks open. The server knows that Google reports it closed, but the page doesn't say so, and a person can walk to a locked door.

## Solution

Every public address answers with its own title, description, canonical address, structured data and readable content, before any JavaScript runs. Addresses that don't exist answer 404. The sitemap builds itself from the database and the Journal, and holds only what is worth finding. Structured data is correct and follows Google's rules. The page of a closed Place says that it is closed.

People using the site see the same pages as before, plus the closed marks and a proper Not found page for a Place that doesn't exist.

## User Stories

### Finding the site

1. As a person searching for a Place by name, I want the result to show that Place's name and a description of it, so that I know it is the right one.
2. As a person searching for coffee in a Neighborhood, I want the Neighborhood page to have its own description, so that I can tell it from other results.
3. As a person who shares a link to a Place in a messenger, I want the preview to show its name, description and photo, so that friends see what I mean.
4. As a person who shares an Article, I want the preview to show its title, description and cover, so that the link is worth opening.
5. As a search engine, I want the title, description and canonical address in the first response, so that I don't depend on running JavaScript.
6. As a search engine, I want a page's main content and its links in the first response, so that I can find other pages from it.
7. As a bot that doesn't run JavaScript, I want the same facts people see, so that I describe the page correctly.
8. As a search engine, I want one canonical address per page whatever the query string, letter case or trailing slash, so that I don't index duplicates.
9. As a search engine, I want pages for signing in, accounts and suggestion reviews kept out of the index, so that results hold only useful pages.

### Addresses that don't exist

10. As a person who follows a broken link, I want the Not found page, so that I know the address is wrong and where to go next.
11. As a person who opens a Place that was deleted, I want the Not found page instead of "Something went wrong", so that I don't keep refreshing.
12. As a search engine, I want status 404 for an unknown address, Place, Neighborhood or Article, so that I drop it.
13. As a person with an old `/details?id=…` link, I want it to work as it does today, so that my bookmark survives.

### Closed Places

14. As a visitor, I want "Permanently closed" at the top of a closed Place's page, so that I don't travel there.
15. As a visitor, I want "Temporarily closed" when the Place is expected to reopen, so that I can come back later.
16. As a visitor on a permanently closed Place, I want a link to its Neighborhood, so that I can find another Place nearby.
17. As a person who reviewed or saved a Place that closed, I want its page and my Review to stay, so that nothing of mine is lost.
18. As a screen-reader user, I want the closed mark read as text near the Place's name, so that I learn it as early as others do.
19. As a search engine, I want permanently closed Places marked `noindex` and all closed Places left out of the sitemap, so that I don't send people to them.

### Sitemap

20. As the owner, I want new Places in the sitemap without a deploy or a script, so that I can't forget them.
21. As the owner, I want Neighborhoods, the Journal and Articles in the sitemap, so that search engines find them.
22. As the owner, I want Neighborhoods with fewer than 8 Places left out, so that thin pages aren't promoted.
23. As a search engine, I want an error rather than an empty sitemap when the data can't be loaded, so that I keep the last good one.

### Structured data

24. As a search engine, I want breadcrumbs for Places, Neighborhoods and Articles, so that I can show where a page sits on the site.
25. As a search engine, I want a Place's address, coordinates, hours, phone and website as structured data, so that I understand the business.
26. As the owner, I want no Average rating in structured data, so that the site doesn't risk a manual action from Google.
27. As the owner, I want every address in structured data to be on 3welle.com, so that the site doesn't describe another domain.

### Reliability

28. As a visitor, I want the site to open as it does today when the API or the Journal is down for the function, so that search work never breaks the site.
29. As a visitor, I want pages to open as fast as before, so that I don't pay for what bots need.
30. As a visitor moving between pages without a reload, I want the tab title to follow, so that I can find the tab.
31. As the owner, I want a change in the database to reach the crawler HTML in about an hour, so that I don't deploy for it.
32. As a developer, I want one place that decides a page's tags, so that the function and React can't disagree.

## Implementation Decisions

### Backend (`../coffemap-server`, separate session, deployed first)

- A Place's properties gain a nullable business status with three values: operational, closed temporarily, closed permanently. The `place` query fills it. A Place with no stored status is operational. Lists hold only visible Places, so they leave the field null, as other single-Place fields do.
- `place` keeps returning closed Places, and keeps its error codes: `NOT_FOUND` for an unknown id and `BAD_USER_INPUT` for a malformed one. The function relies on both, so they become part of the contract.
- The field is added, nothing is removed or renamed: the frontend in production keeps working.
- No data migration. The status is already stored by the Google sync.

### Frontend: page tags module

- One module turns a page's data into its tags: title, description, canonical, robots, Open Graph and structured data. The function and React both call it. It is pure: no React, Apollo, browser API or styles.
- It lives in `shared/`. The function is built by Vercel, not Vite, so the module and everything it imports use relative imports, not the project's path aliases.
- Titles don't change. New descriptions are built from data and never invent anything:
  - Place: name, Neighborhood, Average rating with its count when there is one, up to three Features, then the address. A permanently closed Place says so first.
  - Neighborhood: how many Places it has and what the page offers.
  - Article: its SEO fields, then its own title and description.
  - Main, About, Contacts, Journal, Suggest, Privacy, Disclaimer: a fixed table.
- Canonical addresses are always `https://3welle.com`, without a query string or trailing slash, with a lowercase Neighborhood slug. An Article's own canonical address wins when set.
- `noindex` goes on: permanently closed Places, Not found, sign-in, email confirmation, password reset, profile, own reviews and the suggestion review page.
- Structured data:
  - `BreadcrumbList` on Places (main page → Neighborhood → Place; without the middle step when the Place has no Neighborhood), Neighborhoods and Articles.
  - `CafeOrCoffeeShop` on Places: name, address, coordinates, hours, phone, website, image. No `aggregateRating`. Left out for a permanently closed Place.
  - `ItemList` on Neighborhoods, for every Place: position, name, link.
  - `Article` on Articles.
  - The main page keeps its `ItemList`, with addresses on 3welle.com.
- Hours are stored as text such as "8 AM to 6 PM". A day whose text can't be read with certainty is left out of the structured data rather than guessed.

### Frontend: the HTML function

- A Vercel function answers Place, Neighborhood and Article pages, the simple public pages in the table and every unknown address. It takes the `index.html` of the same deployment, puts the tags in the head and a plain HTML version of the content in the root element. React replaces that content when it starts.
- The plain content holds:
  - Place: name as `<h1>`, closed mark, address, Average rating and count, description, Features, weekly hours, a link to the Neighborhood. No today's hours.
  - Neighborhood: `<h1>` and every Place as a link with its address.
  - Article: `<h1>` and the text.
- The content must be true of what React shows. It is never hidden from people.
- Files and static assets are served before the function. The main page `/` is therefore the static `index.html`; React adds its canonical and structured data. `index.html` itself must carry no canonical, because it is also the template and the fallback.
- App pages that need no crawler HTML (sign-in, email confirmation, password reset, profile, own reviews, suggestion review) are an explicit list and get the static `index.html`. Their addresses can carry tokens, so they never pass through the function or its cache.
- Status:

  | Case | Response |
  |---|---|
  | Page found | 200, cached |
  | Unknown address; Place `NOT_FOUND` or `BAD_USER_INPUT`; Neighborhood with no Places; no such Article | 404 with the Not found tags; React shows the Not found page |
  | API or Strapi error, or no answer in time | 200 with the plain `index.html`, not cached |

- An API failure must never turn into a 404. The time limit is short enough that a person doesn't notice a hanging API; start at 3 seconds.
- CDN cache: one hour fresh, then the old copy is served while a new one is made. 404s are cached for a shorter time, so that a new Place doesn't stay missing.
- The function sends no Guest identity or cookies, so cached HTML never holds anyone's own data.
- Everything taken from the database or Strapi is escaped for where it goes: HTML text, attributes and the JSON inside a script element.
- The existing `/details` redirects stay as they are and come first.
- The function needs no secrets. The Vite config exposes `process.env` to client code, so nothing secret may be read there.
- How the function gets the built `index.html`, and that the shared module bundles, are the two unproven parts. The first frontend ticket proves both on a Preview deployment (the `dev` branch deploys) with one page type, before the others are built.

### Frontend: React head tags

- Carry out the native head tags ticket, with one change forced by the function. The ticket has `main.tsx` remove the static title and description before the first render. The function now puts better tags there, and removing them early would leave a page without a title while its data loads, or for good if its request fails. So the tags that came with the HTML stay until the page's own tags are rendered, and are removed in the same step, before the browser paints. Everything else in the ticket stands: one owner per tag, `App` renders no head tags, title is a single string.
- After any navigation there is exactly one title, at most one description, one canonical and one copy of each piece of structured data.
- A page whose data fails to load doesn't add `noindex`.
- `react-helmet` and its types are removed.

### Frontend: pages

- The Place page shows the closed mark by the name. Permanently closed also shows the link to the Neighborhood. Rating and reviewing stay available.
- The Place page shows the Not found page for `NOT_FOUND` and `BAD_USER_INPUT`, and "Something went wrong" for other errors.

### Frontend: sitemap

- `/sitemap.xml` is a function with the same hour of cache. The static file is deleted, because Vercel would serve it first.
- It lists the main page, About, Contacts, the Journal, all published Articles, Neighborhoods with 8 or more visible Places, and visible Places. No `priority`, `changefreq` or `lastmod`.
- Strapi returns a limited page of results by default, so Articles are read until there are no more.
- If the API or Strapi fails, it answers 503, uncached.
- The threshold of 8 is one shared constant; Collections use it in stage 2.

### Rollout

1. The backend field is deployed.
2. The owner exports 28 days of Search Console data: clicks and impressions by page and by query. The export stays out of the public repo.
3. The function is checked on `dev` with `curl`. React can't load data there, because the production API accepts browser requests only from `https://3welle.com`; React together with the function is checked locally against the local API. Then everything is deployed from `main` at once and checked in a browser straight away.
4. The owner submits the sitemap in Search Console.
5. For a week, watch Search Console's page report and the function's errors. Stage 2 is deployed after that.

## Testing Decisions

A good test here asks for an address and looks at the answer, or renders a page and looks at the document. It doesn't check which helper built a tag.

Seams, highest first:

1. **The function's handler** (new seam): a request goes in; status, headers and HTML come out. Only the network to the API and Strapi is faked. It covers the tags module, the plain content, escaping and the cache rules, so the module needs no tests of its own beyond hours parsing.
   - Each page type has its own title, description and canonical; every Place of a Neighborhood is in the HTML.
   - 404 for an unknown address, an unknown Place, a malformed id, an empty Neighborhood and a missing Article.
   - An API error and a timeout each give the plain `index.html` with 200 and no caching.
   - A name with quotes, `<`, `&` and `</script>` breaks neither the HTML nor the structured data.
   - A permanently closed Place has `noindex` and the mark; a temporarily closed one has the mark only.
   - No `aggregateRating` anywhere; every address is on 3welle.com.
2. **The sitemap's handler** (same kind of seam): no closed Places, a Neighborhood with 7 Places absent and one with 8 present, more Articles than one Strapi page, 503 when either source fails, valid XML with special characters.
3. **Pages rendered with a mocked Apollo provider** (existing seam; prior art: the `NeighborhoodPage` and `DetailedPlace` tests): closed marks, Not found for a missing Place, one title and one description after loading and after navigation, tags from the HTML kept while loading and after a failed request.
4. **Backend resolver tests against a throwaway mongod** (existing seam; prior art: `filteredPlaces` and `neighborhoodShortlists` tests): `place` returns each status, a missing status reads as operational, error codes for unknown and malformed ids.

After each deploy, by hand: `curl` one address of each type and an unknown one; Google's Rich Results Test on a Place, a Neighborhood and an Article; the browser for a title that doesn't flicker and a second visit that comes from the cache. Compare LCP and CLS on a Place page before and after.

## Out of Scope

- Collections, Ortsteile and every link to them: [stage 2](spec-2-collections.md).
- Server rendering of React, or data embedded in Place and Neighborhood pages.
- Review texts in the crawler HTML.
- Crawler HTML for the main page beyond the static file.
- New titles, German pages, dates in the sitemap.
- Removing closed Places from people's Favorites or Reviews.

## Further Notes

- Any stars Google shows today for Place pages will disappear with `aggregateRating`. This cost is accepted.
- The owner's `places-import` skill edits the static sitemap as one of its steps. That step has to go when the file does, or it will bring the file back.
- When the head tags work is done, resolve the native head tags ticket in the same commit.
