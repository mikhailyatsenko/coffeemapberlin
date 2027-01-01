import { useApolloClient } from '@apollo/client';
import { useEffect, useMemo, useState } from 'react';
import {
  FilteredPlaceIdsDocument,
  type FilteredPlaceIdsQuery,
  type FilteredPlaceIdsQueryVariables,
  FilteredPlacesCountDocument,
  type FilteredPlacesCountQuery,
  type FilteredPlacesCountQueryVariables,
} from 'shared/generated/graphql';
import { type AppliedValue, type Filters, hasLocalFilters, hasServerFilters } from 'shared/lib/mapAddress';
import { toFilteredPlacesVariables } from 'shared/stores/filters';
import { useLocalCount } from '../model/useLocalCount';

/** A count that takes longer is given up: the message waits for all of them. */
const MAX_WAIT_MS = 3000;

/** What the server says about the Filters that stay: a number, or the Places to count among here. */
type Answer = { total: number } | { among: string[] | 'all' } | null;

interface Removal {
  value: AppliedValue;
  /** How many Places it would bring; `null` when that isn't known. */
  total: number | null;
}

/** What removing each value would bring; undefined until every answer is in. */
export const useRemovals = (appliedValues: AppliedValue[]): Removal[] | undefined => {
  const client = useApolloClient();
  const [answers, setAnswers] = useState<Array<{ value: AppliedValue; answer: Answer }>>();
  const countHere = useLocalCount(appliedValues.some(({ without }) => without.openNow));

  useEffect(() => {
    let isCurrent = true;

    // No cache: a partial result in the shared cache would overwrite the Places MainPage reads from it
    const ask = async (filters: Filters): Promise<Answer> => {
      const variables = toFilteredPlacesVariables(filters);
      if (!hasLocalFilters(filters)) {
        const { data } = await client.query<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>({
          query: FilteredPlacesCountDocument,
          variables,
          fetchPolicy: 'no-cache',
        });
        return { total: data.filteredPlaces.total };
      }
      if (!hasServerFilters(filters)) return { among: 'all' };
      const { data } = await client.query<FilteredPlaceIdsQuery, FilteredPlaceIdsQueryVariables>({
        query: FilteredPlaceIdsDocument,
        variables,
        fetchPolicy: 'no-cache',
      });
      return { among: data.filteredPlaces.places.map(({ id }) => id) };
    };

    let timeout: ReturnType<typeof setTimeout>;
    const limit = new Promise<null>((resolve) => {
      timeout = setTimeout(() => {
        resolve(null);
      }, MAX_WAIT_MS);
    });
    const requests = appliedValues.map(async (value) => ({
      value,
      answer: await Promise.race([ask(value.without).catch(() => null), limit]),
    }));
    void Promise.all(requests).then((results) => {
      clearTimeout(timeout);
      if (isCurrent) setAnswers(results);
    });

    return () => {
      isCurrent = false;
      clearTimeout(timeout);
    };
  }, [client, appliedValues]);

  return useMemo(() => {
    if (!answers) return undefined;
    const removals: Removal[] = [];
    for (const { value, answer } of answers) {
      if (!answer) {
        removals.push({ value, total: null });
        continue;
      }
      const total =
        'total' in answer ? answer.total : countHere(value.without, answer.among === 'all' ? undefined : answer.among);
      // Not every Place has loaded.
      if (total === undefined) return undefined;
      removals.push({ value, total });
    }
    return removals;
  }, [answers, countHere]);
};
