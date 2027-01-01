# 02: Editing a Review shows its Photos, and one of them can be removed

**What to build:** the Review form shows the Photos the Review has, each with a cross; what was crossed out goes when the change is saved.

**Blocked by:** 01; backend `.scratch/place-and-reviews/issues/02-remove-one-photo.md` (on the local backend already)

**Status:** ready-for-agent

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

- [ ] A Review with 3 Photos: remove the second, save; 1 and 3 stay in the card, the lightbox and after a reload
- [ ] Cancel and Undo change nothing
- [ ] 10 Photos: remove one, add one in the same edit
- [ ] A Review with Photos and no text can be edited
- [ ] A failed removal tells, and the Photo is still there
- [ ] The thumbnails shift nothing while loading; keyboard and names for screen readers ("Remove photo 2")
- [ ] 390, 768 and 1440
- [ ] Tests cover this

## Comments

- Local backend: ImageKit is a stand-in that accepts everything and stores nothing, so a newly uploaded Photo is a broken image there. The Photos of the seeded Reviews are real.
