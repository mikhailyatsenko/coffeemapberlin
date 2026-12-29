import { useCallback, useEffect, useState } from 'react';
import { type MapRef } from 'react-map-gl/maplibre';
import { type PlacesDataWithGeo } from 'shared/types';
import { getNameSides, type NameSides } from '../lib/nameSides';

const isSame = (one: NameSides, other: NameSides) =>
  one.onlyLeft.join() === other.onlyLeft.join() && one.onlyRight.join() === other.onlyRight.join();

/** Which names have only one side of their markers to be readable on where the map stands now. */
export const useNameSides = (map: MapRef | null, places: PlacesDataWithGeo['features']) => {
  const [nameSides, setNameSides] = useState<NameSides>({ onlyLeft: [], onlyRight: [] });

  const updateNameSides = useCallback(() => {
    if (!map) return;
    const next = getNameSides(map, places);
    // The same sides again would make the map lay out all names anew.
    setNameSides((last) => (isSame(last, next) ? last : next));
  }, [map, places]);

  useEffect(updateNameSides, [updateNameSides]);

  return { nameSides, updateNameSides };
};
