import { useEffect } from 'react';
import { type Place, setShowFavorites, usePlacesStore } from 'shared/stores/places';

interface PlaceToShowOptions {
  showFavorites: boolean;
  /** What the Filters leave; empty while it isn't known. */
  filterPlaces: Place[];
}

/**
 * The Place a card in the list asks the map for. Favorites give way to all its neighbours first, unless the Filters
 * leave the Place out: then only Favorites have it.
 */
export const usePlaceToShow = ({ showFavorites, filterPlaces }: PlaceToShowOptions) => {
  const placeToShow = usePlacesStore((state) => state.placeToShow);
  const isWithoutFavorites = placeToShow !== null && filterPlaces.some(({ id }) => id === placeToShow.id);
  const isLeavingFavorites = showFavorites && isWithoutFavorites;

  useEffect(() => {
    if (isLeavingFavorites) setShowFavorites(false);
  }, [isLeavingFavorites]);

  return isLeavingFavorites ? null : placeToShow;
};
