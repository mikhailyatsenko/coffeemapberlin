# 03: HTML for Neighborhoods, the Journal and simple pages, and real 404s

**What to build:** every public address answers with its own tags and content, and every address that doesn't exist answers 404.

**Blocked by:** 01 (A Place page's HTML from a function)

**Status:** resolved

**Spec:** [The SEO base](../spec-1-seo-base.md)

Extends the function of 01. The main page stays the static `index.html`, which Vercel serves before the function.

Addresses of app pages can carry tokens (password reset, email confirmation, suggestion review), so they must never reach the function, its cache or its logs.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [x] A Neighborhood's HTML has its `<h1>` and every visible Place as a link with its address
- [x] An Article's HTML has its title, text and SEO fields; its own canonical address wins when set
- [x] The Journal, About, Contacts, Suggest, Privacy and Disclaimer have their own title and description from one table
- [x] An unknown address, a Neighborhood with no Places and a missing Article give 404, and React shows the Not found page
- [x] A Neighborhood's canonical is lowercase, whatever the case in the address; no canonical has a query string or trailing slash
- [x] App pages are an explicit list served as the static `index.html`
- [x] A Strapi failure behaves like an API failure: plain `index.html`, 200, uncached, never a 404
- [x] Assets, `robots.txt`, `/details` and the 404 for old ids work as before
- [x] Handler tests cover each page type and each kind of 404; checked with `curl` on Preview

## Comments

**2026-12-28, implemented.** The open box waits for its second half, `curl` on Preview; the handler tests are there.

One function, `api/page.ts` (it was `api/place.ts`), answers everything that is no file, no app page and no `/details?id=…`. `api/_lib/pages.ts` lists the pages it knows; anything else is a 404.

Decisions made on the way:

- App pages are listed in `vercel.json`, exactly as the backend's emails spell them. React Router also accepts other spellings, such as `/Login`; those do reach the function, which answers with the plain `index.html`, uncached and without a log line. One with `?token=` never does: `vercel.json` sends any address with a token to the static `index.html`.
- The function reads addresses as React Router does (any letter case, slashes at the end), so that the two never disagree about what exists. An address that can't be decoded is a 404.
- The Journal's HTML also lists its Articles as links, the same ones React shows, so that search engines can reach them. So a Strapi failure gives the plain `index.html` there too.
- The simple pages have their heading and their description as content. Copying the full texts would make a second version to keep up to date.
- An Article's Markdown goes through the same library as in React, loaded only for Articles. Pictures are left out: without styles they would open at full size for a moment.
- An Article's own canonical address is used exactly as Strapi has it.
- A missing asset now gives 404 instead of `index.html` with 200. The `/assets/` rule gave that old answer a year of browser cache; on Preview, see with `curl -I /assets/nope.js` whether the 404 gets it too.
- `PLACE_API_URL`, for local runs only, is now `HTML_API_URL`.
- A Neighborhood address with a percent sign (`/neighborhood/100%25`) crashed React, which decoded it twice; it shows the Not found page now.
- `sortPlaces` moved from the Neighborhood page to `shared/lib`, so that the HTML lists Places in the page's order.
- A missing Place still shows "Something went wrong" in React until ticket 05.

Checked locally: `vercel build` in a copy of the repo (nothing deployed) and the compiled function run in Node; the built site with the function against the local API, with `curl` and in a browser.

**2026-12-28.** Checked on Preview by a script with `curl`.
