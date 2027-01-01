import { useEffect, useState } from 'react';
import { useFilteredPlaceIdsQuery, useFilteredPlacesCountQuery } from 'shared/generated/graphql';
import { type Filters, hasServerFilters } from 'shared/lib/mapAddress';
import { toFilteredPlacesVariables } from 'shared/stores/filters';
import { useOpenCount } from '../model/useOpenCount';
import { type ResultCount } from '../types/resultCount';

const DEBOUNCE_MS = 300;

/**
 * Counts the Places the Filters chosen in the modal match, with the same variables "Apply Filters" fetches.
 * Asks at once when the modal opens, then 300 ms after the last change.
 */
export const useResultCount = (filters: Filters, isOpen: boolean): ResultCount => {
  const [debouncedFilters, setDebouncedFilters] = useState(filters);
  const [lastTotal, setLastTotal] = useState<number | null>(null);

  // On open: count the current Filters at once, and forget the count from the last time the modal was open
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setDebouncedFilters(filters);
      setLastTotal(null);
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    const timeout = setTimeout(() => {
      setDebouncedFilters(filters);
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timeout);
    };
  }, [isOpen, filters]);

  const { openNow } = debouncedFilters;
  const variables = toFilteredPlacesVariables(debouncedFilters);
  const isAmongAll = openNow && !hasServerFilters(debouncedFilters);

  // No cache: a partial result in the shared cache would overwrite the Places MainPage reads from it
  const count = useFilteredPlacesCountQuery({ skip: !isOpen || openNow, variables, fetchPolicy: 'no-cache' });
  // The server doesn't know which are open, so those are counted here.
  const ids = useFilteredPlaceIdsQuery({
    skip: !isOpen || !openNow || isAmongAll,
    variables,
    fetchPolicy: 'no-cache',
  });
  const countOpen = useOpenCount(isOpen && openNow);

  const { loading, error } = openNow ? ids : count;
  const getTotal = () => {
    if (isAmongAll) return countOpen();
    // Only a settled request counts: on reopen, Apollo hands back the last open's data while it asks again
    if (loading) return undefined;
    if (!openNow) return count.data?.filteredPlaces.total;
    return ids.data && countOpen(ids.data.filteredPlaces.places.map(({ id }) => id));
  };
  const total = getTotal();
  if (isOpen && total !== undefined && total !== lastTotal) {
    setLastTotal(total);
  }
  // A failed count leaves no total behind, so the next change reads "Counting places…", not a stale number
  const hasFailed = Boolean(error) && !loading && filters === debouncedFilters;
  if (hasFailed && lastTotal !== null) {
    setLastTotal(null);
  }

  if (hasFailed) return { status: 'unavailable' };
  if (lastTotal === null) return { status: 'counting' };
  return { status: 'ready', total: lastTotal, isUpdating: total === undefined || filters !== debouncedFilters };
};
