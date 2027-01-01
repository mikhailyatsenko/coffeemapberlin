import { useMemo } from 'react';
import { useOpenPlaces } from 'shared/hooks/useOpenPlaces';
import { getMapPath } from 'shared/lib/mapAddress';
import { useAuthStore } from 'shared/stores/auth';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { type Place, setShowFavorites, usePlacesStore } from 'shared/stores/places';
import { searchPlaces } from '../lib/searchPlaces';
import { type ShownFilterResult } from '../types';

const NO_PLACES: Place[] = [];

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
  const serverPlaces = result === 'all' ? places : result ?? NO_PLACES;
  const openPlaces = useOpenPlaces(serverPlaces, Boolean(filterResult?.filters.openNow));
  const filterPlaces = filterResult?.filters.openNow ? openPlaces : serverPlaces;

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
    return filterPlaces;
  }, [showFavorites, filterPlaces, places, user, favoritePlaces, guestFavIds]);

  const shownPlaces = useMemo(() => searchPlaces(placesToDisplay, searchQuery), [placesToDisplay, searchQuery]);

  /** Whether the only Place of an address is shown, also while Filters that end this view load. */
  const isOnePlace = !showFavorites && Boolean(filterResult?.placeId);

  const getPlacesKey = () => {
    const search = { searchQuery: searchQuery.trim() };
    if (showFavorites) return places.length > 0 ? `favorites ${getMapPath(search)}` : null;
    const isLoaded = Array.isArray(result) || places.length > 0;
    return filterResult && isLoaded
      ? getMapPath({ ...filterResult.filters, ...search, placeId: filterResult.placeId })
      : null;
  };

  return {
    places,
    /** What the Filters leave, whatever Search and Favorites show; empty while it isn't known. */
    filterPlaces,
    shownPlaces,
    /** Names the choice these Places are the result of (Filters, Search, Favorites, one Place); `null` until they load. */
    placesKey: getPlacesKey(),
    isOnePlace,
    showFavorites,
    favoritesQuantity: favoritePlaces.length || (!user ? guestFavIds.length : 0),
  };
};
