# 01: Remove a Rating or a Review at once, with Undo, and see the right numbers after it

**What to build:** "remove" next to "change" in the rate block; deleting a Review without the system window, with an "Undo" in a toast.

**Blocked by:** 07; backend `.scratch/place-and-reviews/issues/01-delete-takes-the-whole-review.md` (on the local backend already)

**Status:** resolved

## Why

- **1.** A Rating without text can't be removed: the pencil and the bin are on the Review card, and `shared/ui/ReviewCard` draws nothing without Review text or Photos. `features/RateNow/ui/RateBlock.tsx` offers only "change".
- **37.** `ReviewCard` asks with `window.confirm('Deleting review. Continue?')`, and there is no way back.

## Decisions

**What is removed**
- "remove" next to "change" removes the Rating only (`deleteRating`): Review text, Photos and marks stay, each with its own way to go. The bin on the Review card removes the whole Review (`deleteAll`), marks included.
- "remove" shows for whoever could delete a Review (`useHasProvenIdentity`), and only when a Rating is saved, not while one is being saved.

**Undo**
- No question before. The Rating or the Review disappears at once, and a toast says "Rating removed" or "Review deleted" with an "Undo" button, for 7 seconds. The time stands still while the pointer or the focus is on the toast. The request goes out when the toast leaves; Undo before that sends nothing and brings everything back as it was, Photos included, which the server couldn't restore.
- The deletion waiting to be sent lives outside the components (a small store in `shared/stores/`), so moving to another page of the site neither loses nor hurries it. Leaving or closing the site (`pagehide`) sends it right away with `keepalive`; signing out sends it before the sign-out, and any way of signing in sends it and waits for it first: the Guest's Review belongs to the Guest until the Claim, and a request made as the User would get `NOT_FOUND`. Sent on `pagehide`, it counts as sent: the toast goes, and a page brought back by the browser (bfcache) neither sends it again nor offers Undo.
- At most one waits: a second deletion sends the first.
- While it waits, the page shows the Review as gone: not in the list, the form offered again, beans instead of the Rating and, for a whole Review, no marks of the person in the block and the counts. The Average rating and the number of Ratings change only with the server's answer, never by a guess.
- Something new for the same Place meanwhile: a new Rating replaces a waiting removal of the Rating (nothing is deleted, the toast goes); anything else, or a waiting deletion of the whole Review, sends the deletion first, waits for it, then saves.
- A failed deletion brings the Review back and says so in a toast. It must not be lost in the console.
- The toast is announced to screen readers, "Undo" is a real button reachable with the keyboard, and after a removal the focus goes to what took its place (the beans; the heading or form of the Reviews), not to the top of the page.

**After the server's answer** the cache and the lists are updated as ticket 07 built it; the deletion stops waiting only after that, so the old Review never flashes up. If the map is open by then, nothing of what the person sees there jumps.

## Acceptance criteria

- [x] Rating without text: remove, Undo; remove and wait; the Average rating and the number follow without a reload, on the page and in the list on the map
- [x] Review with text, Photos and marks: delete, Undo brings back everything; delete and wait removes everything, marks too, also after a reload
- [x] Nothing is sent before the toast leaves; on leaving the site it is sent at once
- [x] Moving to another page during the 7 seconds: Undo still works there, or the deletion happens once
- [x] A new Rating or text during the 7 seconds ends in the right state
- [x] A failed deletion restores and tells
- [x] Signing in and out during the 7 seconds: the deletion happens once, as the right person
- [x] The map opened during the 7 seconds: the new order comes without an empty list or a jump
- [x] No `window.confirm` left in the Review card
- [x] Keyboard and screen reader as above; 390, 768 and 1440
- [x] Tests cover all of this

## Comments

Implemented. The waiting deletion is in `shared/stores/pendingDeletions`, the toast in `features/UndoDeletion`. Until the server answers, the pages show the cached Review without what is being deleted; the cache itself isn't touched, so Undo has nothing to restore.

Small decisions:

- **Every deletion is sent with `keepalive`**, not only on `pagehide`: one already on its way when the person leaves is then safe too.
- **After an error the Place is asked for again first.** The message appears only if the Review is really still there: with a page that was left, the answer may be lost and not the deletion.
- **A new Rating instead of a removed one:** the old Rating stays hidden until the new one is saved. If that fails, the old one is back, with the error.
- **A mark tapped while a whole Review waits** is always set, never unset, also when the deletion fails and the old marks return.
- **"remove" is hidden while Photos are uploading:** the block has no Photos without a Rating, so they would be lost.
- **Undo by keyboard:** the toast is the last thing in the document, too far for 7 seconds. The first Tab after the removal goes to "Undo", where the time stands still, and the next one goes back. After a move to another page the first Tab does the same.
- **Beans that only get the focus no longer look filled**; the arrows still preview. Otherwise the removed Rating seemed to be there still.
- **The pencil and the bin** on the Review card are real buttons now. Focus after deleting a Review goes to the heading "Reviews", as the text field would open the phone's keyboard.
- **The Neighborhood cards** hide a Rating that waits for its removal as well. Deleting the account sends the waiting deletion first.
- **Boy-scout:** the sign-in handler moved from `ui/` to `model/useSignInWithEmail.ts`.

Known limit: "My reviews" still lists a deleted Review until a reload, as before; ticket 03 rebuilds that page and its query.

Checked in the browser with the local backend, as a User: remove and Undo at 390, 768 and 1440; the map opened during the wait (390); leaving the site (the server had deleted it); a new text during the wait; signing out during the wait; the keyboard at 1440. Only in tests: everything as a Guest (no reCAPTCHA key locally), signing in, a page brought back from bfcache (the dev server's socket prevents it), a failed deletion. Screen readers: roles, announcements and focus were checked, not a real screen reader.
