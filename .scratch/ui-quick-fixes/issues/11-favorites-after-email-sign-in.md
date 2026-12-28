# 11: Right after signing in by email, a User's Favorites look like none

Status: needs-triage

`src/features/SignInWithEmail/ui/SignInWithEmail.tsx` waits for `checkAuth()`, which sets the User, and only then calls `client.resetStore()`. Until the lists load again, their `isFavorite` is still the answer given to a Guest, so on any page with a list a saved Place looks unsaved, and pressing its button removes it from Favorites. Found by reading the code in the review of collections ticket 12; not reproduced.

To fix: reset the store before `checkAuth()`, as `src/features/ContinueWithGoogle/api/useWithGoogle.ts` does; `src/shared/hooks/useEmailConfirmation.ts` has the same order.
