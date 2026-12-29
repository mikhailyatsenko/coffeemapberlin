import { useState } from 'react';
import { useFilteredPlacesQuery } from 'shared/generated/graphql';
import { type Filters, hasFilters } from 'shared/lib/mapAddress';
import { toFilteredPlacesVariables } from 'shared/stores/filters';
import { type FilterResult } from '../types';
import { useKnownFilters } from './useKnownFilters';

/**
 * The Places that match the Filters of the address. While they load, `result` stays what was last shown, and is
 * `null` when nothing was: every Place must not pass for the answer.
 */
export const useFilteredPlaces = (addressFilters: Filters) => {
  const { filters, isChecking } = useKnownFilters(addressFilters);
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
  const [lastShown, setLastShown] = useState(current);
  if (current !== null && current !== lastShown) setLastShown(current);

  const failure = isChecking ? undefined : error;
  return {
    filters,
    result: current ?? lastShown,
    isLoading: current === null && !failure,
    error: failure,
  };
};
