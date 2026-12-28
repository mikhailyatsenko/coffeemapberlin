# 06: A sitemap that builds itself

**What to build:** `/sitemap.xml` always lists what is worth finding, with no script and no deploy.

**Blocked by:** 01 (A Place page's HTML from a function)

**Status:** ready-for-agent

**Spec:** [The SEO base](../spec-1-seo-base.md)

The static file has to be deleted, because Vercel serves files first. From then on the `places-import` skill must not write it: ticket 07.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [ ] It lists the main page, About, Contacts, the Journal, all published Articles, Neighborhoods with 8 or more visible Places, and visible Places
- [ ] No closed Places; no `priority`, `changefreq` or `lastmod`
- [ ] The threshold of 8 is one shared constant
- [ ] Articles are read past Strapi's default page size
- [ ] If the API or Strapi fails, the answer is 503, uncached
- [ ] Cached for an hour like the pages
- [ ] The static file is gone and `robots.txt` still points at the address
- [ ] Handler tests cover 7 and 8 Places, more Articles than one Strapi page, both failures and special characters; checked with `curl` on Preview
