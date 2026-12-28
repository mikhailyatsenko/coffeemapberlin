# 02: Replace react-helmet, keeping the tags that came with the HTML

**What to build:** every page sets its own head tags with React 19's native ones, built by the shared tags module. The tab title is right from the first moment to the last navigation.

**Blocked by:** 01 (A Place page's HTML from a function)

**Status:** ready-for-agent

**Spec:** [The SEO base](../spec-1-seo-base.md)

Do [Replace react-helmet with React 19's native head tags](../../native-head-tags/issues/01-replace-react-helmet.md): its file list, decisions and acceptance criteria hold, with **one change**.

That ticket has `main.tsx` remove the static title and description before the first render. The function now puts the page's real tags there. Removing them early would leave no title while data loads, or none at all if the request fails. Instead, the tags that came with the HTML stay until the page's own are rendered, and go in the same step, before the browser paints.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [ ] Every acceptance criterion of the linked ticket holds, except the one about removing tags in `main.tsx`
- [ ] The tags from the HTML stay while a page loads and when its request fails; `noindex` isn't added on failure
- [ ] After loading, and after moving between pages, there is one title, at most one description and one canonical
- [ ] Place, Neighborhood and Article pages and the simple public pages take their tags from the shared module
- [ ] The main page gets its canonical from React
- [ ] Sign-in, email confirmation, password reset, profile, own reviews and the suggestion review page are `noindex`
- [ ] The linked ticket is resolved in the same commit
