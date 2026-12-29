# 10: A Neighborhood card without a photo asks for a missing file forever

Status: needs-triage

`src/entities/NeighborhoodPlaceCard/ui/NeighborhoodPlaceCard.tsx` and `NeighborhoodPlaceRow.tsx` show `places-images/default-place.jpg` when a Place has no photo or it fails to load. There is no such file; the real one is `/places-images/default-place-img.jpg`. The fallback fails too, `ImgWithLoader` puts it back on each error, and the browser asks for it thousands of times while the page is open. Found while building the Collection page (collections ticket 11), whose card had copied the name.

To fix: the right file name in both cards, and `ImgWithLoader` should try the fallback once (setting `onerror = null` doesn't stop React's own handler).

## Comments

2026-12-29: `ImgWithLoader` tries the fallback once since ticket 01 of map-and-list. The right file name in both cards is still to do.
