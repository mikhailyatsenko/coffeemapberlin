import { useMemo } from 'react';
import { useAvailableNeighborhoodsQuery, useFeatureGroupsQuery } from 'shared/generated/graphql';
import { type Filters, getAppliedValues } from 'shared/lib/mapAddress';

const keepKnown = (values: string[], known: string[] | undefined) =>
  known ? values.filter((value) => known.includes(value)) : values;

/**
 * The Filters of the address without the Neighborhoods and Features that don't exist: the server finds nothing for
 * those. Asks for the lists only when there is something to check; until they load, or if that fails, the values stay.
 */
export const useKnownFilters = ({ openNow, minRating, neighborhood, selectedFeatureIds }: Filters) => {
  const neighborhoodsQuery = useAvailableNeighborhoodsQuery({ skip: neighborhood.length === 0 });
  const featuresQuery = useFeatureGroupsQuery({ skip: selectedFeatureIds.length === 0 });

  const knownNeighborhoods = neighborhoodsQuery.data?.availableNeighborhoods.neighborhoods;
  const featureGroups = featuresQuery.data?.featureGroups;

  const known = useMemo(() => {
    const features = featureGroups?.flatMap((group) => group.features);
    const filters: Filters = {
      openNow,
      minRating,
      neighborhood: keepKnown(neighborhood, knownNeighborhoods),
      selectedFeatureIds: keepKnown(
        selectedFeatureIds,
        features?.map(({ id }) => id),
      ),
    };
    const featureLabels = new Map(features?.map(({ id, label }) => [id, label]));
    return { filters, appliedValues: getAppliedValues(filters, featureLabels) };
  }, [openNow, minRating, neighborhood, selectedFeatureIds, knownNeighborhoods, featureGroups]);

  return { ...known, isChecking: neighborhoodsQuery.loading || featuresQuery.loading };
};
