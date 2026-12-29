import { useMemo } from 'react';
import { filterPlacesByName } from 'features/SearchPlaces';
import { useAuthStore } from 'shared/stores/auth';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { setShowFavorites, usePlacesStore, type Place } from 'shared/stores/places';

interface ShownPlacesOptions {
  /** What the Filters leave, `all` without Filters, `null` while that isn't known. */
  filterResult: Place[] | 'all' | null;
  searchQuery: string;
}

/** The Places in the list and on the map: Favorites or what the Filters leave, then Search. */
export const useShownPlaces = ({ filterResult, searchQuery }: ShownPlacesOptions) => {
  const places = usePlacesStore((state) => state.places);
  const showFavorites = usePlacesStore((state) => state.showFavorites);
  const user = useAuthStore((state) => state.user);
  const guestFavIds = useGuestFavoritesStore((s) => s.ids);

  const favoritePlaces = useMemo(() => places.filter((place) => place.properties.isFavorite), [places]);

  const placesToDisplay = useMemo(() => {
    if (showFavorites) {
      if (!user && guestFavIds.length) {
        const favIdsSet = new Set(guestFavIds);
        return places.filter((obj) => favIdsSet.has(obj.id));
      }
      if (favoritePlaces.length) {
        return favoritePlaces;
      }
      setShowFavorites(false);
    }
    return filterResult === 'all' ? places : filterResult ?? [];
  }, [showFavorites, filterResult, places, user, favoritePlaces, guestFavIds]);

  const shownPlaces = useMemo(() => filterPlacesByName(placesToDisplay, searchQuery), [placesToDisplay, searchQuery]);

  return {
    places,
    shownPlaces,
    showFavorites,
    favoritesQuantity: favoritePlaces.length || (!user ? guestFavIds.length : 0),
  };
};
