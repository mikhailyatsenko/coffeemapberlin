# 12: One failed query on the page can break signing in

Status: needs-triage

`client.resetStore()` asks again for everything the page shows and rejects when any of it fails. `src/features/ContinueWithGoogle/api/useWithGoogle.ts` sets the User only after it, so with one failed answer (the Shortlists, the Reviews, the Collections' counts) the server has signed the person in, but the page still treats them as a Guest until a reload. `src/features/SignInWithEmail/ui/SignInWithEmail.tsx` shows an error in the same case. Found by a test in collections ticket 14, not reproduced in a browser. Fixing it there would have been past the ticket: it is in the sign-in features.

To fix: don't let a failed refetch stop signing in, in both places and in `src/shared/hooks/useEmailConfirmation.ts`. Best done with [11](11-favorites-after-email-sign-in.md).
