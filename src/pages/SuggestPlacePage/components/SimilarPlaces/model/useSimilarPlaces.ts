import { useMemo } from 'react';
import { usePlaceNamesQuery } from 'shared/generated/graphql';
import { MAX_SIMILAR_PLACES, MIN_NAME_LENGTH } from '../constants';
import { filterPlacesByName } from '../lib/filterPlacesByName';

/** Existing Places whose name has `name` in it, whatever the case and diacritics. */
export const useSimilarPlaces = (name: string) => {
  const { data } = usePlaceNamesQuery();

  return useMemo(() => {
    const places = data?.places.places ?? [];
    if (name.trim().length < MIN_NAME_LENGTH) return [];
    return filterPlacesByName(places, name).slice(0, MAX_SIMILAR_PLACES);
  }, [data, name]);
};
