# 01: A Place page without a photo list shows main.jpg

**What to build:** when the API returns no photos for a Place, its page shows the Place's own `main.jpg` instead of the drawn placeholder.

**Blocked by:** none

**Status:** resolved

## Why

`src/widgets/DetailedPlace/components/ImageSlider/ui/ImageSlider.tsx` shows `/places-images/default-place-img.jpg` as soon as `images` is empty. The list comes empty when ImageKit's listing fails, while the file itself is on the CDN: on 2026-12-29 this hid the photos of 107 Places. The cards on the main page and on the map already ask for `${IMAGEKIT_CDN_URL}/places-main-img/<id>/main.jpg` without any list.

## Decisions
- With an empty list the slider shows `places-main-img/<placeId>/main.jpg` from the CDN. Only if that fails to load, the placeholder (`ImgWithLoader` has `errorFallbackUrl`).
- The single photo opens on the whole screen like any other; the placeholder doesn't. No arrows for one photo.
- Same size and place as the photo has now: no layout shift. Nothing is requested earlier than now.
- `ImgWithLoader` swallows `onError` when `errorFallbackUrl` is set: make it report the failure too, so that the slider turns the click off for the placeholder. Pass the Place's id through `components/Header`.

## Acceptance criteria

- [x] `images: []`, `main.jpg` exists: the page shows it
- [x] `images: []`, `main.jpg` is missing: the placeholder, as now
- [x] With photos in the list nothing changes, and `main.jpg` isn't requested additionally
- [x] Tests cover the three cases

## Comments

2026-12-29, implementation:

- `main.jpg` goes through the same slider as the photos of a list, so size, place, corners and the full-screen view are the same. The placeholder is drawn there too. Between 400 and 480px of width it now fills the width, as photos do; it used to stop at 400px.
- The path has no ImageKit transformation, the same as the photos of a list. `fetchPriority="high"` stays for the empty list, as the placeholder had.
- "No arrows for one photo" covers the full-screen view as well, also when the list holds a single photo: the arrows there led nowhere.
- A photo of a list that fails to load behaves as before: the placeholder in its place, and the click still opens the full-screen view.
- `ImageSlider` gets the Place's id as its `key`: going to a cached Place skips the skeleton, and the failure of one Place would otherwise turn the click off for the next.
- `ImgWithLoader` tries the fallback once. This is half of `ui-quick-fixes/issues/10-missing-default-photo-loops.md`; the wrong file name in the Neighborhood cards is still there.
- Checked in the browser at 390, 768 and 1440 on the dev server with the local API: a Place with `main.jpg` at all three, one without it at 390 and 1440, a list of two photos (put into the API's answer) at 1440. The photo fills the square reserved for it.
- Code review: no blocking findings. Left: `ImageSlider` still holds scrolling, the full-screen view and the choice of the photo in one component; the path of `main.jpg` is written by hand in seven places, see `architecture-debt/issues/17-duplicated-main-photo-path.md`.
