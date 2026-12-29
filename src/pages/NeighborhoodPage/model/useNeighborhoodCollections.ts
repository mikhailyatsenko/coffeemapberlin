import { useCollectionTotalsQuery } from 'shared/generated/graphql';
import { getNeighborhoodCollections } from 'shared/lib/collections';

/** The Collections to link to from a Neighborhood; none while their counts load or when that fails. */
export const useNeighborhoodCollections = (neighborhood: string) => {
  const { data } = useCollectionTotalsQuery();
  return getNeighborhoodCollections(neighborhood, data?.collections ?? []);
};
