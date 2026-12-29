# 09: Release the SEO base

**What to build:** stage 1 in production, checked, with a week of quiet before Collections.

**Blocked by:** 02, 03, 04, 05, 06, 08; 07 is done right after the deploy

**Status:** ready-for-human

**Spec:** [The SEO base](../spec-1-seo-base.md), Rollout and Testing Decisions

The owner agrees to the push and works in Search Console; an agent can do the rest. This is the first time React and the function run together against the production API, so check at once. To undo it, promote the previous deployment in Vercel.

- [x] Stage 1 (`feat/seo-base`) is merged to `main` and deployed with the owner's consent
- [x] `curl` of a Place, a Neighborhood, an Article, a simple page, a closed Place, an unknown address and the sitemap gives the right status and tags
- [ ] In a browser: the title doesn't flicker, navigation keeps one title, sign-in and password reset work, the second visit comes from the cache
- [x] Rich Results Test passes on a Place, a Neighborhood and an Article
- [ ] LCP and CLS of a Place page are no worse than before the deploy
- [x] The owner has submitted the sitemap in Search Console
- [ ] After a week: no rise in errors of the function, and nothing unexpected in Search Console's page report; the result is noted in Comments

## Comments

**2026-12-28.** Deployed as `adea734`. A script checked every page type with `curl` and an agent checked the site in a browser at 1440 and 390 px: one title through navigation, map, Filters, the sign-in window. A Place page on a phone-sized screen, one computer, median of 3 loads: before LCP 924 ms, CLS 0, after LCP 1176 ms, CLS 0. Left for the owner: Rich Results Test, submitting the sitemap, signing in and resetting a password for real, the week of watching.

**2026-12-28, sitemap.** Submitted again in Search Console with the owner's consent; it was accepted. The new one lists 650 pages, the one read on 2026-12-24 had 698.

**2026-12-28, the owner's decisions for the second launch** (they override the spec and the tickets).

- Collections don't wait for the week after the SEO base: tickets 11–18 start now. This ticket stays open. Signing in and resetting a password for real, and the week of watching, remain the owner's.
- Pushing to `main` and deploying is allowed within this launch.
- After Collections are published, the sitemap is submitted again in Search Console and the Rich Results Test is run; nothing else is changed there.

**2026-12-29.** After the Collections were published, in Google's own tools:

- SITEMAP: PASS resubmitted, "Sitemap submitted"; status Success, submitted and last read 29 Dec 2026, 678 discovered pages
- RICH place: PASS Breadcrumbs (1 valid item), 0 errors, 0 warnings; overall verdict "URL is not available to Google" due to intentional noindex (permanently closed place), so CafeOrCoffeeShop markup is absent and untested
- RICH neighborhood: PASS Breadcrumbs (1 valid), Carousels (1 valid), 0 errors, 0 warnings
- RICH article: PASS Articles (1 valid), Breadcrumbs (1 valid), 0 errors; 1 warning: missing optional field "author"
- RICH collection: PASS Breadcrumbs (1 valid), Carousels (1 valid), 0 errors, 0 warnings

Still the owner's: signing in and resetting a password for real, and the week of watching.

**2026-12-29, signing in and resetting a password.** Checked in production in a clean browser profile, with a test account the owner gave for it:

- Signing in by email from a Collection works and keeps the page; signing out works; a wrong password shows "Invalid e-mail or password".
- A favorite added in a Collection survives a reload. A Rating on a Place page is saved. Both were removed afterwards, and the Place's rating is back to what it was.
- Password reset: the email arrives, its link opens the form, the old password stops working, the new one signs in, and the link can't be used twice.
- Rich Results Test on an open Place: 3 valid items (Breadcrumbs, Local businesses, Organization), no errors, minor remarks on Local businesses.

Not checked: signing in with Google, and the second visit coming from the cache. Still the owner's: the week of watching.
