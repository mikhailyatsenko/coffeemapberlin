# 16: A command that checks the intros

**What to build:** one command tells the owner which intros name a Place that has closed, is gone or has left its Collection.

**Blocked by:** 11 (The Collection page)

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md), Intros

Intros name a Place with a link to its page, so each has an id to check. The command reads the public API only. It isn't part of the test suite, which must not depend on live data.

- [x] An npm script reads every intro, drafts included, and reports for each named Place: fine, closed, missing, or not in this Collection
- [x] It also reports a published Collection with fewer than 8 Places, and named Articles that no longer exist
- [x] It ends with an error when something is wrong, and says plainly when the API can't be reached instead of reporting Places as missing
- [x] The logic is tested with a faked network
- [x] The README says when to run it: before publishing a batch and after a places import

## Comments

**2026-12-29, implemented.** `npm run check:intros`. Checked with a temporary draft against the local API (closed for good, closed for now, missing, not in this Collection, Schöneberg / Work with 7 Places, an Article that doesn't exist), against the production API and against an address that doesn't answer. Nothing is published: today the command says that there is nothing to check.

Where things are: the logic is `scripts/_lib/introReport.ts`; it asks through the functions' own modules in `api/_lib`, so the command and the site agree on what is missing or closed. `scripts/_lib/moduleLoader.js` compiles the TypeScript for this script and for `preview:functions`.

Small decisions:

- It reads the intros of the working copy, not of the deployed site, and asks the production API; `HTML_API_URL` points it at another one.
- A draft is an intro whose Collection isn't published; it is marked "not published". The test of ticket 11 still wants the two lists to match, as the spec does, so a draft can be checked in the working copy but is committed together with its publication.
- Closed for now counts as a problem too: such a Place is not in the Collection's list.
- Every problem ends with exit code 1, also a Collection with fewer than 8 Places. When the API or Strapi gives no full answer, the command stops with exit code 2 and reports no Places at all.
- Strapi is asked only when a published Collection names Articles.

Review: names, comments and the README's order were corrected, and a malformed id got a test.
