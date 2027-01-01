import { useMemo } from 'react';
import { useOpenPlaces } from 'shared/hooks/useOpenPlaces';
import { isInArea } from 'shared/lib/area';
import { type Filters } from 'shared/lib/mapAddress';
import { usePlacesStore } from 'shared/stores/places';

/**
 * Counts the Places that are open now or in an area, as the Filters ask: among the given ids, or all of them. Gives
 * `undefined` until every Place has loaded. Which are open isn't worked out unless `needsOpen`.
 */
export const useLocalCount = (needsOpen: boolean) => {
  const places = usePlacesStore((state) => state.places);
  const isComplete = usePlacesStore((state) => state.hasInitialBatchLoaded && state.hasMoreBatchLoaded);
  const openPlaces = useOpenPlaces(places, needsOpen && isComplete);

  return useMemo(
    () =>
      ({ openNow, area }: Pick<Filters, 'openNow' | 'area'>, ids?: string[]) => {
        if (!isComplete) return undefined;
        const among = ids && new Set(ids);
        return (openNow ? openPlaces : places).filter(
          ({ id, geometry }) => (!among || among.has(id)) && (!area || isInArea(geometry.coordinates, area)),
        ).length;
      },
    [places, openPlaces, isComplete],
  );
};
