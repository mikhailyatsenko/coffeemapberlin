# 14: DetailedPlace and ResetPasswordPage do several jobs

Status: needs-triage

**Rule:** Component doing several jobs (`docs/agents/architecture.md`, SOLID heuristics).

**Where:**

- `src/widgets/DetailedPlace/ui/DetailedPlace.tsx`: loads the Place and its Reviews, derives the Reviews shown, handles both maps and holds the page's markup.
- `src/pages/ResetPasswordPage/ui/ResetPasswordPage.tsx`: two mutations, two effects, the token's and sign-out state, the form and its markup.

**Why not in collections ticket 02:** both predate it, and it changed only their head tags. Moving the logic into `model/` hooks would hide that change, and `ResetPasswordPage` has no tests of its own to hold the move.

**Update (collections ticket 05):** `DetailedPlace` also decides between the Not found page and the error now. The rules themselves are in `lib/isMissingPlace.ts` and `shared/lib/pageTags`; the hook is still to be made, for the reason above.
