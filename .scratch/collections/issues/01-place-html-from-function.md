# 01: A Place page's HTML from a function, proven on Preview

**What to build:** the address of a Place answers with that Place's own title, description, canonical address, Open Graph tags and readable content before any JavaScript runs. A Place that doesn't exist answers 404. For people the page works as before.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Spec:** [The SEO base](../spec-1-seo-base.md); [ADR 0003](../../../docs/adr/0003-crawler-html-from-a-vercel-function.md)

The first end-to-end path, and the proof of two things nobody has tried yet: that the function gets the `index.html` built in the same deployment, and that the shared tags module bundles for both Vercel and Vite. Prove these first, with the smallest possible page. If either fails, stop and report before building the rest.

**Preview limits.** Only `main` and `dev` deploy. `dev` is far behind `main` and has two commits of its own: merge `main` into it, don't reset it. The production API accepts browser requests only from `https://3welle.com`, so on Preview the function works, but React can't load data. Check the function there with `curl`; check React together with it locally, against the local API. Don't widen the API's CORS.

Structured data comes in 04, the closed mark in 05. Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [x] On Preview, `curl` of a Place's address shows its own title, description, canonical and Open Graph tags, `<h1>`, address, Average rating, Features, weekly hours and a link to its Neighborhood
- [ ] The HTML loads the scripts and styles of its own deployment
- [x] Tags are built by one pure module in `shared/`, imported by the function and usable by React, with no path aliases in what it imports
- [x] The Place's title is the same as today; its description is built from data only
- [x] An unknown id and a malformed one give 404; an API error and an answer slower than the limit give the plain `index.html` with 200, uncached
- [ ] A found page is cached on the CDN for an hour and refreshed in the background; a 404 for a shorter time; the second `curl` is a cache hit
- [x] Names with quotes, `<`, `&` and `</script>` are escaped
- [x] No Guest identity or cookie is sent to the API; no secret is needed or read
- [x] `index.html` has no canonical
- [x] `/details?id=…` works as before
- [x] There is a documented way to run the built site through the function locally
- [x] Tests call the function's handler with the network faked

## Comments

**2026-12-28, implemented.** The three open boxes need a deployment: the Preview `curl`, its own scripts and styles, and the cache hit.

Both unproven parts were tried first, with `vercel build` in a copy of the repo (nothing was deployed):

- `functions["api/place.ts"].includeFiles` in `vercel.json` puts the `dist/index.html` of the same build into the function. No dashboard setting or environment variable is needed.
- Vercel doesn't bundle the function: it compiles each file separately to ESM. So everything it imports uses relative paths **with a `.js` extension**. Tests and Vite accept imports without one, but on Vercel they fail when the function starts.

Decisions made on the way:

- One function, `api/place.ts`, with its helpers in `api/_lib/` and tests in `api/_tests/`; a leading `_` keeps files from becoming functions.
- The API address is a constant in the code. `PLACE_API_URL` replaces it for local runs only.
- Cache: `Vercel-CDN-Cache-Control` with an hour fresh and a day of stale copy while refreshing; a 404 is kept for 5 minutes; the browser always asks again.
- Any API error that comes together with a Place gives the plain page, so that half a Place is never cached.
- The description doesn't say "Berlin": Dahlwitz-Hoppegarten isn't in it.
- The 404 tags and text are those of the Not found page. React still shows "Something went wrong" for a missing Place until ticket 05.
- `react-helmet` still adds its own description next to the function's, as it did next to the static one, until ticket 02.
- The week's hours moved to `shared/lib/openingHours`, so that the page and the function list the same days.
- Local run: `npm run build && npm run preview:functions`, see README. Checked in a browser against the local API: React replaces the content, with one title and one `<h1>`.

**2026-12-28.** Checked on Preview by a script with `curl`.
