import { useMemo } from 'react';
import { filterPlacesByName } from 'features/SearchPlaces';
import { getMapPath } from 'shared/lib/mapAddress';
import { useAuthStore } from 'shared/stores/auth';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { setShowFavorites, usePlacesStore } from 'shared/stores/places';
import { type ShownFilterResult } from '../types';

interface ShownPlacesOptions {
  /** `null` while it isn't known. */
  filterResult: ShownFilterResult | null;
  searchQuery: string;
}

/** The Places in the list and on the map: Favorites or what the Filters leave, then Search. */
export const useShownPlaces = ({ filterResult, searchQuery }: ShownPlacesOptions) => {
  const places = usePlacesStore((state) => state.places);
  const showFavorites = usePlacesStore((state) => state.showFavorites);
  const user = useAuthStore((state) => state.user);
  const guestFavIds = useGuestFavoritesStore((s) => s.ids);

  const result = filterResult?.result;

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
    return result === 'all' ? places : result ?? [];
  }, [showFavorites, result, places, user, favoritePlaces, guestFavIds]);

  const shownPlaces = useMemo(() => filterPlacesByName(placesToDisplay, searchQuery), [placesToDisplay, searchQuery]);

  const getPlacesKey = () => {
    const search = { searchQuery: searchQuery.trim() };
    if (showFavorites) return places.length > 0 ? `favorites ${getMapPath(search)}` : null;
    const isLoaded = Array.isArray(result) || places.length > 0;
    return filterResult && isLoaded ? getMapPath({ ...filterResult.filters, ...search }) : null;
  };

  return {
    places,
    shownPlaces,
    /** Names the choice these Places are the result of (Filters, Search, Favorites); `null` until they load. */
    placesKey: getPlacesKey(),
    showFavorites,
    favoritesQuantity: favoritePlaces.length || (!user ? guestFavIds.length : 0),
  };
};
