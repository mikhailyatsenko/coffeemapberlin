# 07: The places-import skill stops touching the sitemap

**What to build:** a places import no longer has a sitemap step, and can't bring the deleted file back.

**Blocked by:** 09 (its deploy step: the static file is live until then)

**Status:** ready-for-agent

**Spec:** [The SEO base](../spec-1-seo-base.md), Further Notes

The skill lives in the owner's own Claude folder (`~/.claude/skills/places-import`), outside this repo, so there is nothing to commit here except this ticket. Change it when ticket 09 is deployed, not earlier: until then the static file is still live.

- [ ] The sitemap step and its script are removed; no other script of the skill needs it
- [ ] The publishing step says that new Places appear in the sitemap within about an hour, with no commit, deploy or resubmission
- [ ] The rest of the skill is unchanged
