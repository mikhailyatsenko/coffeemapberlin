# 03: HTML for Neighborhoods, the Journal and simple pages, and real 404s

**What to build:** every public address answers with its own tags and content, and every address that doesn't exist answers 404.

**Blocked by:** 01 (A Place page's HTML from a function)

**Status:** ready-for-agent

**Spec:** [The SEO base](../spec-1-seo-base.md)

Extends the function of 01. The main page stays the static `index.html`, which Vercel serves before the function.

Addresses of app pages can carry tokens (password reset, email confirmation, suggestion review), so they must never reach the function, its cache or its logs.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [ ] A Neighborhood's HTML has its `<h1>` and every visible Place as a link with its address
- [ ] An Article's HTML has its title, text and SEO fields; its own canonical address wins when set
- [ ] The Journal, About, Contacts, Suggest, Privacy and Disclaimer have their own title and description from one table
- [ ] An unknown address, a Neighborhood with no Places and a missing Article give 404, and React shows the Not found page
- [ ] A Neighborhood's canonical is lowercase, whatever the case in the address; no canonical has a query string or trailing slash
- [ ] App pages are an explicit list served as the static `index.html`
- [ ] A Strapi failure behaves like an API failure: plain `index.html`, 200, uncached, never a 404
- [ ] Assets, `robots.txt`, `/details` and the 404 for old ids work as before
- [ ] Handler tests cover each page type and each kind of 404; checked with `curl` on Preview
