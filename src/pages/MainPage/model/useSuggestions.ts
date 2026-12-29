import { useMemo } from 'react';
import { useCollectionTotalsQuery } from 'shared/generated/graphql';
import { type Place } from 'shared/stores/places';
import { canSuggest, getSuggestions } from '../lib/getSuggestions';

interface SuggestionsOptions {
  /** Whether the person is busy with Search: only then is anything suggested or asked for. */
  isSearchActive: boolean;
  searchQuery: string;
  /** Every Place: they know the Neighborhoods there are. */
  places: Place[];
  appliedNeighborhoods: string[];
}

export const useSuggestions = ({ isSearchActive, searchQuery, places, appliedNeighborhoods }: SuggestionsOptions) => {
  const isAsked = isSearchActive && canSuggest(searchQuery);
  const { data } = useCollectionTotalsQuery({ skip: !isAsked });

  const neighborhoods = useMemo(
    () => [...new Set(places.flatMap(({ properties }) => properties.neighborhood ?? []))].sort(),
    [places],
  );

  return useMemo(
    () =>
      isAsked
        ? getSuggestions({ query: searchQuery, neighborhoods, appliedNeighborhoods, totals: data?.collections ?? [] })
        : [],
    [isAsked, searchQuery, neighborhoods, appliedNeighborhoods, data],
  );
};
