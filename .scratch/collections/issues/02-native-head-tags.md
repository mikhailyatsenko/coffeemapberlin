# 02: Replace react-helmet, keeping the tags that came with the HTML

**What to build:** every page sets its own head tags with React 19's native ones, built by the shared tags module. The tab title is right from the first moment to the last navigation.

**Blocked by:** 01 (A Place page's HTML from a function)

**Status:** resolved

**Spec:** [The SEO base](../spec-1-seo-base.md)

Do [Replace react-helmet with React 19's native head tags](../../native-head-tags/issues/01-replace-react-helmet.md): its file list, decisions and acceptance criteria hold, with **one change**.

That ticket has `main.tsx` remove the static title and description before the first render. The function now puts the page's real tags there. Removing them early would leave no title while data loads, or none at all if the request fails. Instead, the tags that came with the HTML stay until the page's own are rendered, and go in the same step, before the browser paints.

Work on the stage 1 branch, `feat/seo-base`; it reaches `main` only in ticket 09, because a push to `main` deploys.

- [x] Every acceptance criterion of the linked ticket holds, except the one about removing tags in `main.tsx`
- [x] The tags from the HTML stay while a page loads and when its request fails; `noindex` isn't added on failure
- [x] After loading, and after moving between pages, there is one title, at most one description and one canonical
- [x] Place, Neighborhood and Article pages and the simple public pages take their tags from the shared module
- [x] The main page gets its canonical from React
- [x] Sign-in, email confirmation, password reset, profile, own reviews and the suggestion review page are `noindex`
- [x] The linked ticket is resolved in the same commit

## Comments

**2026-12-28, implemented.** `shared/ui/PageHead` renders a page's tags from the shared module and, in the same commit to the DOM, removes the ones that came with the HTML. `PendingPageHead` stands in while the page's data loads or after it failed. `main.tsx` only marks the HTML's tags with the address they belong to.

Decisions made on the way:

- The HTML's tags stay only at the address they came for. After a move to a page that is loading or failed, the tab says "Berlin Coffee Map" (a Neighborhood: its own title, known from the address), so one Place's tags never stand on another.
- So a Neighborhood opened directly keeps the title from the HTML while it loads. Until ticket 03 gives it HTML of its own, that is "Berlin Coffee Map"; before, it was the Neighborhood's title at once.
- `AppRouter` has a `Suspense` per route. A shared one kept the last page's tags, hidden, while the next page's code loaded: two titles for a moment. Found in the browser.
- An Article without SEO fields takes its description and image from itself, as the spec says. The linked ticket would have left them out.
- Neighborhoods, Articles and the simple pages get Open Graph tags too: the spec's module makes them, though the linked ticket had them out of scope. They are derived from title, description, canonical and image, so `PageTags` holds just those.
- Pages out of the index are all `noindex, nofollow`, as two of them already were.
- The main page's canonical is `https://3welle.com`, without a slash.
- A missing Article still says so in its own words, without `noindex`, until ticket 03 shows the Not found page there.

Checked in a browser on the built site with the function, against the local API: one title at every step, also with slow and failing requests, on the main page, a Neighborhood, Places, the Journal, an Article, a 404 and pages whose code loads on demand.

Debt notes: [14](../../architecture-debt/issues/14-place-and-reset-password-several-jobs.md) is new; [03](../../architecture-debt/issues/03-duplicated-place-test-fixtures.md) and [07](../../architecture-debt/issues/07-duplicated-place-path.md) have updates.
