# 17: The address of a Place's main.jpg is put together in seven places

**Status:** needs-triage

`${IMAGEKIT_CDN_URL}/places-main-img/<id>/main.jpg` is written by hand in `PlaceCard`, `FavoritesModal`, `CollectionPlaceCard`, `TooltipCardOnMap`, `NeighborhoodPlaceCard`, `NeighborhoodPlaceRow` and `ImageSlider` of `DetailedPlace`, with a different ImageKit transformation in most of them. The path of the placeholder, `/places-images/default-place-img.jpg`, is repeated too. A change of the folder has to be made in all of them.

Past the blast radius of ticket 01 of map-and-list: a shared helper touches slices in four layers that the ticket doesn't change.

**Update (place-and-reviews ticket 03):** `ReviewActivityCard` is the eighth; it takes the same size as `CollectionPlaceCard`.
