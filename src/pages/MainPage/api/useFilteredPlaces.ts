import { useMemo, useState } from 'react';
import { useFilteredPlacesQuery } from 'shared/generated/graphql';
import { type Filters, getMapPath, hasServerFilters } from 'shared/lib/mapAddress';
import { toFilteredPlacesVariables } from 'shared/stores/filters';
import { type Place } from 'shared/stores/places';
import { type FilterResult, type ShownFilterResult } from '../types';
import { useKnownFilters } from './useKnownFilters';

interface OnePlaceOptions {
  /** The one Place the address asks for. */
  place: Place | undefined;
  /** Whether it may still load. */
  isPending: boolean;
}

/**
 * The Places that match the Filters of the address as the server knows them, or the one Place it asks for. While they
 * load, `shown` stays what was last shown, with the Filters of its own, and is `null` when nothing was: every Place must
 * not pass for the answer.
 */
export const useFilteredPlaces = (addressFilters: Filters, { place, isPending }: OnePlaceOptions) => {
  const { filters, appliedValues, isChecking } = useKnownFilters(addressFilters);
  // Whether a Place is open now or in the area is worked out here, from what this leaves.
  const isFiltered = hasServerFilters(filters);

  // Asked before the check is over: nearly always the values are right, and the Places come without a wait.
  const { data, error } = useFilteredPlacesQuery({
    skip: !isFiltered,
    variables: toFilteredPlacesVariables(filters),
  });

  const onePlace = useMemo(() => place && [place], [place]);
  const placeId = place?.id ?? null;

  const getCurrent = (): FilterResult | null => {
    if (isPending) return null;
    if (onePlace) return onePlace;
    if (!isFiltered) return 'all';
    return isChecking ? null : data?.filteredPlaces.places ?? null;
  };
  const current = getCurrent();
  const [lastShown, setLastShown] = useState<ShownFilterResult | null>(null);
  const isSameChoice =
    lastShown !== null &&
    getMapPath({ ...filters, placeId }) === getMapPath({ ...lastShown.filters, placeId: lastShown.placeId });
  const isLastShown = isSameChoice && current === lastShown.result;
  if (current !== null && !isLastShown) setLastShown({ result: current, filters, placeId });

  // The answer that is shown may be asked for again, after a Rating: it stays, also when that fails.
  const isAnswered = current !== null || (isSameChoice && !isPending);
  const failure = isChecking || isAnswered ? undefined : error;
  return {
    filters,
    /** The same Filters value by value, with their names. */
    appliedValues,
    // A Place that may not exist is waited for with nothing: neither other Places nor the ordinary page is the answer.
    shown: isPending ? null : lastShown,
    isLoading: !isAnswered && !failure,
    error: failure,
  };
};
