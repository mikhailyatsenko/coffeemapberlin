import { useMemo } from 'react';
import { useOpenPlaces } from 'shared/hooks/useOpenPlaces';
import { type Area, isInArea } from 'shared/lib/area';
import { getMapPath } from 'shared/lib/mapAddress';
import { getNearKey } from 'shared/lib/placesKey';
import { useAuthStore } from 'shared/stores/auth';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { type Place, setShowFavorites, usePlacesStore } from 'shared/stores/places';
import { searchPlaces } from '../lib/searchPlaces';
import { sortByDistance } from '../lib/sortByDistance';
import { type ShownFilterResult } from '../types';
import { type Located } from './locatedStore';

const NO_PLACES: Place[] = [];

const keepInArea = (places: Place[], area: Area | null) =>
  area ? places.filter(({ geometry }) => isInArea(geometry.coordinates, area)) : places;

interface ShownPlacesOptions {
  /** `null` while it isn't known. */
  filterResult: ShownFilterResult | null;
  searchQuery: string;
  /** Where the person is, when the nearest come first. */
  near: Located | null;
}

/** The Places in the list and on the map: Favorites or what the Filters leave, then Search, then their order. */
export const useShownPlaces = ({ filterResult, searchQuery, near }: ShownPlacesOptions) => {
  const places = usePlacesStore((state) => state.places);
  const showFavorites = usePlacesStore((state) => state.showFavorites);
  const user = useAuthStore((state) => state.user);
  const guestFavIds = useGuestFavoritesStore((s) => s.ids);

  const result = filterResult?.result;
  const serverPlaces = result === 'all' ? places : result ?? NO_PLACES;
  const openPlaces = useOpenPlaces(serverPlaces, Boolean(filterResult?.filters.openNow));
  /** What the Filters leave, those outside the area too. */
  const widePlaces = filterResult?.filters.openNow ? openPlaces : serverPlaces;
  const area = filterResult?.filters.area ?? null;
  const filterPlaces = useMemo(() => keepInArea(widePlaces, area), [widePlaces, area]);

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
    return widePlaces;
  }, [showFavorites, widePlaces, places, user, favoritePlaces, guestFavIds]);

  const foundPlaces = useMemo(() => searchPlaces(placesToDisplay, searchQuery), [placesToDisplay, searchQuery]);
  const position = near?.position;
  const shownArea = showFavorites ? null : area;
  const shownPlaces = useMemo(() => {
    const places = keepInArea(foundPlaces, shownArea);
    return position ? sortByDistance(places, position) : places;
  }, [foundPlaces, shownArea, position]);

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

  const choiceKey = getPlacesKey();
  // The order that really applies, not the one the address asks for.
  const placesKey = choiceKey !== null && near && !isOnePlace ? getNearKey(choiceKey, near.count) : choiceKey;

  return {
    places,
    /** What the Filters leave, whatever Search and Favorites show; empty while it isn't known. */
    filterPlaces,
    /** What Filters and Search leave, those outside the area too. */
    foundPlaces,
    shownPlaces,
    /** The part of the map they are in, when one is chosen. */
    shownArea,
    /** Names the choice these Places are the result of (Filters, Search, Favorites, one Place, Near me); `null` until they load. */
    placesKey,
    isOnePlace,
    showFavorites,
    favoritesQuantity: favoritePlaces.length || (!user ? guestFavIds.length : 0),
  };
};
