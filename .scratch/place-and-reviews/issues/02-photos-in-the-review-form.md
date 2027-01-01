# 02: Editing a Review shows its Photos, and one of them can be removed

**What to build:** the Review form shows the Photos the Review has, each with a cross; what was crossed out goes when the change is saved.

**Blocked by:** 01; backend `.scratch/place-and-reviews/issues/02-remove-one-photo.md` (on the local backend already)

**Status:** resolved

## Why

**19.** While a Review is edited its card is hidden, and the form (`features/AddTextReview`) knows only how many Photos there are: "up to 9". They can't be seen, and none can be removed without deleting the whole Review.

## Decisions

- The backend now has `Review.photoNumbers` (the numbers of the Photos that are there, e.g. `[1, 3]`) and `deleteReviewPhoto(reviewId, photoNumber)`. Ask for `photoNumbers` in `PlaceReviews` and build the addresses from it everywhere a Review's Photos are shown (`shared/ui/ReviewCard/utils/getReviewImages.ts`). `reviewImages` counts for nothing any more: with a removed Photo it is not the number of Photos. Every reader of it moves over, the limit in the rate block's "Add a photo" included. Run `npm run codegen` against the local backend.
- In the form the saved Photos come first, then the newly picked ones, in the look of `shared/ui/PhotoThumbnails`, loaded at thumbnail size as on the card (`?tr=...`).
- The cross marks a saved Photo for removal: it stays in its place, faded, with "Undo" on it. Nothing is sent until "Update review"; "Cancel" forgets it. This way no second confirmation is needed.
- A marked Photo frees its place for a new one at once in the form.
- On saving: text, then removals one after another, then uploads. If a removal fails, the rest goes on, and a toast says that some photos could not be removed. A Photo already gone counts as removed.
- The form opened from a Review without text (a Review with only Photos or with a Rating and Photos) can save removals and additions without a text: the text is sent only if there is one, and a required mark isn't shown then. It also has "Cancel": today that appears only with an initial text. Emptying an existing text is still not a way to delete it: the button stays off.
- "Update review" is off while nothing has changed.
- A waiting deletion of ticket 01 for the same Place is settled first, as decided there.
- `AddTextReviewForm` is wrapped in a `memo` that compares only `placeId` and `existingPhotoCount`; a form already open for a Review without text then never learns that it is being edited, nor that one Photo took another's place. That comparison goes, or takes in every prop. Whether a Review is being edited is passed explicitly, not guessed from `initialValue`, and so is the Review's id, which today is known only from the answer of `addTextReview`.
- Users and Guests alike; the Guest identity goes in the headers.

## Acceptance criteria

- [x] A Review with 3 Photos: remove the second, save; 1 and 3 stay in the card, the lightbox and after a reload
- [x] Cancel and Undo change nothing
- [x] 10 Photos: remove one, add one in the same edit
- [x] A Review with Photos and no text can be edited
- [x] A failed removal tells, and the Photo is still there
- [x] The thumbnails shift nothing while loading; keyboard and names for screen readers ("Remove photo 2")
- [x] 390, 768 and 1440
- [x] Tests cover this

## Comments

- Local backend: ImageKit is a stand-in that accepts everything and stores nothing, so a newly uploaded Photo is a broken image there. The Photos of the seeded Reviews are real.

Implemented. The form's logic moved from `ui/` to `model/useReviewForm.ts`, `usePhotoRemoval.ts` and `api/useRemovePhotos.ts`.

Small decisions:

- **The addresses** are built in `shared/lib/reviewPhotos` now, as the form needs them as well as the card; `getReviewImages.ts` is gone.
- **Undo when the freed place is taken** by a new Photo is refused, with "Remove a new photo first: 10 photos are the most allowed".
- **"Remove photo 2" counts the place in the row**, not the Photo's number, which may have gaps.
- **"Remove all" becomes "Remove all new"** next to saved Photos, as it only takes the picked ones.
- **Cancel** also forgets the picked Photos. In a Review without text the form stays open for a text; what was typed there stays, as the draft it is. The focus goes to the heading "Reviews".
- **The card comes back only with the new text and Photos**: the cache gets them before the form closes.
- **"Cancel Upload" during the removals** lets the one on its way end, so that its result is known, and keeps the form open with the rest still marked. A Guest isn't told "review submitted" after cancelling.
- **The toast about a failed removal** comes after the Reviews were asked for again, and only if the Photo is really still there: it may be gone with a lost answer or from another tab.
- **The rate block** drops the thumbnail of a Photo added there and then removed in the form. For that an upload now remembers the number its Photo got.

Checked in the browser with the local backend, as a User: a Review without text at 390 and 768 (remove, add, save, reload, lightbox); a Review with text at 1440 (7 Photos filled up to 10, one replaced, Undo refused, the keyboard, a removal that fails on the network); cancelling during the removals at 390. Only in tests: a waiting deletion of ticket 01 settled first, a Photo already gone. As a Guest, only the text and uploads are tested as such with the form; the removal sends no credentials of its own, as they go in the headers of every request.
