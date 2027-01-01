import { useMemo } from 'react';
import { useOpenPlaces } from 'shared/hooks/useOpenPlaces';
import { usePlacesStore } from 'shared/stores/places';

/**
 * Counts the Places open now, by the hours of every Place: among the given ids, or all of them. Gives `undefined` until
 * every Place has loaded. Works nothing out unless `isOn`.
 */
export const useOpenCount = (isOn: boolean) => {
  const places = usePlacesStore((state) => state.places);
  const isComplete = usePlacesStore((state) => state.hasInitialBatchLoaded && state.hasMoreBatchLoaded);
  const openPlaces = useOpenPlaces(places, isOn && isComplete);

  return useMemo(() => {
    const openIds = new Set(openPlaces.map(({ id }) => id));
    return (ids?: string[]) => {
      if (!isComplete) return undefined;
      return ids ? ids.filter((id) => openIds.has(id)).length : openIds.size;
    };
  }, [openPlaces, isComplete]);
};
