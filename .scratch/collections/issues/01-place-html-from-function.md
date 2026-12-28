# 01: A Place page's HTML from a function, proven on Preview

**What to build:** the address of a Place answers with that Place's own title, description, canonical address, Open Graph tags and readable content before any JavaScript runs. A Place that doesn't exist answers 404. For people the page works as before.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Spec:** [The SEO base](../spec-1-seo-base.md); [ADR 0003](../../../docs/adr/0003-crawler-html-from-a-vercel-function.md)

The first end-to-end path, and the proof of two things nobody has tried yet: that the function gets the `index.html` built in the same deployment, and that the shared tags module bundles for both Vercel and Vite. Prove these first, with the smallest possible page. If either fails, stop and report before building the rest.

**Preview limits.** Only `main` and `dev` deploy. `dev` is far behind `main` and has two commits of its own: merge `main` into it, don't reset it. The production API accepts browser requests only from `https://3welle.com`, so on Preview the function works, but React can't load data. Check the function there with `curl`; check React together with it locally, against the local API. Don't widen the API's CORS.

Structured data comes in 04, the closed mark in 05. Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [ ] On Preview, `curl` of a Place's address shows its own title, description, canonical and Open Graph tags, `<h1>`, address, Average rating, Features, weekly hours and a link to its Neighborhood
- [ ] The HTML loads the scripts and styles of its own deployment
- [ ] Tags are built by one pure module in `shared/`, imported by the function and usable by React, with no path aliases in what it imports
- [ ] The Place's title is the same as today; its description is built from data only
- [ ] An unknown id and a malformed one give 404; an API error and an answer slower than the limit give the plain `index.html` with 200, uncached
- [ ] A found page is cached on the CDN for an hour and refreshed in the background; a 404 for a shorter time; the second `curl` is a cache hit
- [ ] Names with quotes, `<`, `&` and `</script>` are escaped
- [ ] No Guest identity or cookie is sent to the API; no secret is needed or read
- [ ] `index.html` has no canonical
- [ ] `/details?id=…` works as before
- [ ] There is a documented way to run the built site through the function locally
- [ ] Tests call the function's handler with the network faked
