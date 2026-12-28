# 09: Release the SEO base

**What to build:** stage 1 in production, checked, with a week of quiet before Collections.

**Blocked by:** 02, 03, 04, 05, 06, 08; 07 is done right after the deploy

**Status:** ready-for-human

**Spec:** [The SEO base](../spec-1-seo-base.md), Rollout and Testing Decisions

The owner agrees to the push and works in Search Console; an agent can do the rest. This is the first time React and the function run together against the production API, so check at once. To undo it, promote the previous deployment in Vercel.

- [ ] Stage 1 (`feat/seo-base`) is merged to `main` and deployed with the owner's consent
- [ ] `curl` of a Place, a Neighborhood, an Article, a simple page, a closed Place, an unknown address and the sitemap gives the right status and tags
- [ ] In a browser: the title doesn't flicker, navigation keeps one title, sign-in and password reset work, the second visit comes from the cache
- [ ] Rich Results Test passes on a Place, a Neighborhood and an Article
- [ ] LCP and CLS of a Place page are no worse than before the deploy
- [ ] The owner has submitted the sitemap in Search Console
- [ ] After a week: no rise in errors of the function, and nothing unexpected in Search Console's page report; the result is noted in Comments
