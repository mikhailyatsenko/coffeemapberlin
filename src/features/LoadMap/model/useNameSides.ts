import { useCallback, useEffect, useState } from 'react';
import { type MapRef } from 'react-map-gl/maplibre';
import { type PlacesDataWithGeo } from 'shared/types';
import { getLeftNameIds } from '../lib/nameSides';

/** Which names stand on the left of their markers, to be readable where the map stands now. */
export const useNameSides = (map: MapRef | null, places: PlacesDataWithGeo['features']) => {
  const [leftNameIds, setLeftNameIds] = useState<string[]>([]);

  const updateNameSides = useCallback(() => {
    if (!map) return;
    const next = getLeftNameIds(map, places);
    // The same list again would make the map lay out all names anew.
    setLeftNameIds((last) => (last.join() === next.join() ? last : next));
  }, [map, places]);

  useEffect(updateNameSides, [updateNameSides]);

  return { leftNameIds, updateNameSides };
};
