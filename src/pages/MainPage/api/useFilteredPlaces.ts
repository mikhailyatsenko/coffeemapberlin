import { useState } from 'react';
import { useFilteredPlacesQuery } from 'shared/generated/graphql';
import { type Filters, getMapPath, hasFilters } from 'shared/lib/mapAddress';
import { toFilteredPlacesVariables } from 'shared/stores/filters';
import { type FilterResult, type ShownFilterResult } from '../types';
import { useKnownFilters } from './useKnownFilters';

/**
 * The Places that match the Filters of the address. While they load, `shown` stays what was last shown, with the
 * Filters of its own, and is `null` when nothing was: every Place must not pass for the answer.
 */
export const useFilteredPlaces = (addressFilters: Filters) => {
  const { filters, appliedValues, isChecking } = useKnownFilters(addressFilters);
  const isFiltered = hasFilters(filters);

  // Asked before the check is over: nearly always the values are right, and the Places come without a wait.
  const { data, error } = useFilteredPlacesQuery({
    skip: !isFiltered,
    variables: toFilteredPlacesVariables(filters),
  });

  const getCurrent = (): FilterResult | null => {
    if (!isFiltered) return 'all';
    return isChecking ? null : data?.filteredPlaces.places ?? null;
  };
  const current = getCurrent();
  const [lastShown, setLastShown] = useState<ShownFilterResult | null>(null);
  const isLastShown = current === lastShown?.result && getMapPath(filters) === getMapPath(lastShown.filters);
  if (current !== null && !isLastShown) setLastShown({ result: current, filters });

  const failure = isChecking ? undefined : error;
  return {
    filters,
    /** The same Filters value by value, with their names. */
    appliedValues,
    shown: lastShown,
    isLoading: current === null && !failure,
    error: failure,
  };
};
