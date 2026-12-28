# 17: Intros, batch 1: Kreuzberg and Prenzlauer Berg

**What to build:** the first 8 Collections are live, each with a text the owner stands behind.

**Blocked by:** 12, 13, 14, 15, 16; backend 02 (The Work Shortlist without Wi-Fi), deployed to production

**Status:** ready-for-agent

**Spec:** [Collections](../spec-2-collections.md), Intros

An agent drafts, the owner corrects and approves every text. Publishing is the moment people first see Collections and all links to them.

A draft uses only what the site's data holds. It must not claim a visit, an atmosphere or a detail that isn't there; mark the places where the owner's own knowledge would help. The 8 texts must differ in substance, not only in names: themes share many Places.

- [ ] 8 drafts, 60–100 words, in English, without numbers or the word "best", each saying how the area differs for the theme, which streets to look at, and naming one or two Places with links and reasons
- [ ] The owner has edited and approved each one
- [ ] The check command of 16 passes
- [ ] The six popular Collections are chosen by the owner; those not yet published stay hidden
- [ ] Published on `main` with the owner's consent
- [ ] In production: `curl` of all 8, the sitemap has them, the counts on Neighborhood pages match, Favorites and the map work, Rich Results Test passes on one
