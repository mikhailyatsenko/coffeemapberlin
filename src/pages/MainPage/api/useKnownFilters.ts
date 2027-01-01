import { useMemo } from 'react';
import { useAvailableNeighborhoodsQuery, useFeatureGroupsQuery } from 'shared/generated/graphql';
import { type Filters, getAppliedValues } from 'shared/lib/mapAddress';
import { QUICK_FEATURES } from '../constants';

const QUICK_LABELS = new Map<string, string>(QUICK_FEATURES.map(({ id, label }) => [id, label]));

const keepKnown = (values: string[], known: string[] | undefined) =>
  known ? values.filter((value) => known.includes(value)) : values;

/**
 * The Filters of the address without the Neighborhoods and Features that don't exist: the server finds nothing for
 * those. Asks for the lists only when there is something to check, which the Features of the quick chips don't need;
 * until they load, or if that fails, the values stay.
 */
export const useKnownFilters = ({ openNow, minRating, neighborhood, selectedFeatureIds, area }: Filters) => {
  const neighborhoodsQuery = useAvailableNeighborhoodsQuery({ skip: neighborhood.length === 0 });
  const featuresQuery = useFeatureGroupsQuery({ skip: selectedFeatureIds.every((id) => QUICK_LABELS.has(id)) });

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
      area,
    };
    const featureLabels = new Map([...(features ?? []).map(({ id, label }) => [id, label] as const), ...QUICK_LABELS]);
    return { filters, appliedValues: getAppliedValues(filters, featureLabels) };
  }, [openNow, minRating, neighborhood, selectedFeatureIds, area, knownNeighborhoods, featureGroups]);

  return { ...known, isChecking: neighborhoodsQuery.loading || featuresQuery.loading };
};
