import { type PlaceQuery, useCollectionTotalsQuery } from 'shared/generated/graphql';
import { getPlaceCollections } from 'shared/lib/collections';

type PlaceProperties = NonNullable<PlaceQuery['place']['properties']>;

/**
 * The Collections to link to from a Place; undefined while the Place or their counts load, and when that fails.
 * Call it before the Place has loaded: the counts then load beside it, not after.
 */
export const usePlaceCollections = (place: Pick<PlaceProperties, 'ortsteil' | 'features'> | undefined) => {
  const { data, loading } = useCollectionTotalsQuery();
  return {
    collections: place && data ? getPlaceCollections(place, data.collections) : undefined,
    isLoading: loading,
  };
};
