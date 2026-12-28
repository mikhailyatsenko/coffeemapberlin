# 06: A sitemap that builds itself

**What to build:** `/sitemap.xml` always lists what is worth finding, with no script and no deploy.

**Blocked by:** 01 (A Place page's HTML from a function)

**Status:** resolved

**Spec:** [The SEO base](../spec-1-seo-base.md)

The static file has to be deleted, because Vercel serves files first. From then on the `places-import` skill must not write it: ticket 07.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [x] It lists the main page, About, Contacts, the Journal, all published Articles, Neighborhoods with 8 or more visible Places, and visible Places
- [x] No closed Places; no `priority`, `changefreq` or `lastmod`
- [x] The threshold of 8 is one shared constant
- [x] Articles are read past Strapi's default page size
- [x] If the API or Strapi fails, the answer is 503, uncached
- [x] Cached for an hour like the pages
- [x] The static file is gone and `robots.txt` still points at the address
- [x] Handler tests cover 7 and 8 Places, more Articles than one Strapi page, both failures and special characters; checked with `curl` on Preview

## Comments

**2026-12-28, implemented.** The open box waits for its second half, `curl` on Preview; the handler tests are there.

The function is `api/sitemap.ts`; `vercel.json` sends `/sitemap.xml` to it. The threshold is `MIN_PLACES_FOR_SEARCH` in `shared/constants/site.ts`.

Decisions made on the way:

- The API leaves closed Places out of every list and doesn't say in a list which are closed, so the function has nothing to filter and a handler test could only repeat that. Checked against the local API instead: neither closed test Place is in the sitemap.
- The function waits 10 seconds for each answer, not 3 as for pages: nobody is watching, and the list of all Places took up to 2.4 seconds from production.
- An API that answers with no Places at all is a failure too: 503.
- Articles are asked for until a page comes back empty, so a limit set in Strapi can't cut the list short.
- An Article is listed at its own address even if its SEO fields name another canonical one. None does today.
- Neighborhoods are counted by address, so two spellings that differ only in letter case are one page.
- The main page is listed as `https://3welle.com`, the same as its canonical address.
- The Journal page itself, in React and in the function's HTML, still shows only Strapi's first page of Articles. That is not part of this ticket; there are 3 Articles now.

Checked locally on the built site with the functions, against the local API and the public Strapi: valid XML, Eight is listed and Seven is not, `robots.txt` still points at the address. With the API unreachable the answer is 503, uncached.

**2026-12-28.** Checked on Preview by a script with `curl`.
