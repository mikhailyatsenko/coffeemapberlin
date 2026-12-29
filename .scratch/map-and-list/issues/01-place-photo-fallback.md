# 01: A Place page without a photo list shows main.jpg

**What to build:** when the API returns no photos for a Place, its page shows the Place's own `main.jpg` instead of the drawn placeholder.

**Blocked by:** none

**Status:** ready-for-agent

## Why

`src/widgets/DetailedPlace/components/ImageSlider/ui/ImageSlider.tsx` shows `/places-images/default-place-img.jpg` as soon as `images` is empty. The list comes empty when ImageKit's listing fails, while the file itself is on the CDN: on 2026-12-29 this hid the photos of 107 Places. The cards on the main page and on the map already ask for `${IMAGEKIT_CDN_URL}/places-main-img/<id>/main.jpg` without any list.

## Decisions
- With an empty list the slider shows `places-main-img/<placeId>/main.jpg` from the CDN. Only if that fails to load, the placeholder (`ImgWithLoader` has `errorFallbackUrl`).
- The single photo opens on the whole screen like any other; the placeholder doesn't. No arrows for one photo.
- Same size and place as the photo has now: no layout shift. Nothing is requested earlier than now.
- `ImgWithLoader` swallows `onError` when `errorFallbackUrl` is set: make it report the failure too, so that the slider turns the click off for the placeholder. Pass the Place's id through `components/Header`.

## Acceptance criteria

- [ ] `images: []`, `main.jpg` exists: the page shows it
- [ ] `images: []`, `main.jpg` is missing: the placeholder, as now
- [ ] With photos in the list nothing changes, and `main.jpg` isn't requested additionally
- [ ] Tests cover the three cases
