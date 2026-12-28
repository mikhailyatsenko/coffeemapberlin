# 16: A command that checks the intros

**What to build:** one command tells the owner which intros name a Place that has closed, is gone or has left its Collection.

**Blocked by:** 11 (The Collection page)

**Status:** ready-for-agent

**Spec:** [Collections](../spec-2-collections.md), Intros

Intros name a Place with a link to its page, so each has an id to check. The command reads the public API only. It isn't part of the test suite, which must not depend on live data.

- [ ] An npm script reads every intro, drafts included, and reports for each named Place: fine, closed, missing, or not in this Collection
- [ ] It also reports a published Collection with fewer than 8 Places, and named Articles that no longer exist
- [ ] It ends with an error when something is wrong, and says plainly when the API can't be reached instead of reporting Places as missing
- [ ] The logic is tested with a faked network
- [ ] The README says when to run it: before publishing a batch and after a places import
