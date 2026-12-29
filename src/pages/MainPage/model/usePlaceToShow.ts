import { useEffect } from 'react';
import { setShowFavorites, usePlacesStore } from 'shared/stores/places';
import { type FilterResult } from '../types';

interface PlaceToShowOptions {
  showFavorites: boolean;
  /** What the Filters leave; `undefined` while it isn't known. */
  filterResult: FilterResult | undefined;
}

/**
 * The Place a card in the list asks the map for. Favorites give way to all its neighbours first, unless the Filters
 * leave the Place out: then only Favorites have it.
 */
export const usePlaceToShow = ({ showFavorites, filterResult }: PlaceToShowOptions) => {
  const placeToShow = usePlacesStore((state) => state.placeToShow);
  const isWithoutFavorites =
    placeToShow !== null && (filterResult === 'all' || Boolean(filterResult?.some(({ id }) => id === placeToShow.id)));
  const isLeavingFavorites = showFavorites && isWithoutFavorites;

  useEffect(() => {
    if (isLeavingFavorites) setShowFavorites(false);
  }, [isLeavingFavorites]);

  return isLeavingFavorites ? null : placeToShow;
};
