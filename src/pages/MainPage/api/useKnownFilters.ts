import { useAvailableNeighborhoodsQuery, useFeatureGroupsQuery } from 'shared/generated/graphql';
import { type Filters } from 'shared/lib/mapAddress';

const keepKnown = (values: string[], known: string[] | undefined) =>
  known ? values.filter((value) => known.includes(value)) : values;

/**
 * The Filters of the address without the Neighborhoods and Features that don't exist: the server finds nothing for
 * those. Asks for the lists only when there is something to check; until they load, or if that fails, the values stay.
 */
export const useKnownFilters = ({ minRating, neighborhood, selectedFeatureIds }: Filters) => {
  const neighborhoodsQuery = useAvailableNeighborhoodsQuery({ skip: neighborhood.length === 0 });
  const featuresQuery = useFeatureGroupsQuery({ skip: selectedFeatureIds.length === 0 });

  const filters: Filters = {
    minRating,
    neighborhood: keepKnown(neighborhood, neighborhoodsQuery.data?.availableNeighborhoods.neighborhoods),
    selectedFeatureIds: keepKnown(
      selectedFeatureIds,
      featuresQuery.data?.featureGroups.flatMap(({ features }) => features.map(({ id }) => id)),
    ),
  };
  return { filters, isChecking: neighborhoodsQuery.loading || featuresQuery.loading };
};
