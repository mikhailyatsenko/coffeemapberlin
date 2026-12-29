import { useApolloClient } from '@apollo/client';
import { useEffect, useState } from 'react';
import {
  FilteredPlacesCountDocument,
  type FilteredPlacesCountQuery,
  type FilteredPlacesCountQueryVariables,
} from 'shared/generated/graphql';
import { type AppliedValue } from 'shared/lib/mapAddress';
import { toFilteredPlacesVariables } from 'shared/stores/filters';

/** A count that takes longer is given up: the message waits for all of them. */
const MAX_WAIT_MS = 3000;

interface Removal {
  value: AppliedValue;
  /** How many Places it would bring; `null` when that isn't known. */
  total: number | null;
}

/** What removing each value would bring; undefined until every answer is in. */
export const useRemovals = (appliedValues: AppliedValue[]) => {
  const client = useApolloClient();
  const [removals, setRemovals] = useState<Removal[]>();

  useEffect(() => {
    let isCurrent = true;

    const getTotal = async ({ without }: AppliedValue) => {
      try {
        // No cache: a total-only result in the shared cache would overwrite the Places MainPage reads from it
        const { data } = await client.query<FilteredPlacesCountQuery, FilteredPlacesCountQueryVariables>({
          query: FilteredPlacesCountDocument,
          variables: toFilteredPlacesVariables(without),
          fetchPolicy: 'no-cache',
        });
        return data.filteredPlaces.total;
      } catch {
        return null;
      }
    };

    let timeout: ReturnType<typeof setTimeout>;
    const limit = new Promise<null>((resolve) => {
      timeout = setTimeout(() => {
        resolve(null);
      }, MAX_WAIT_MS);
    });
    const requests = appliedValues.map(async (value) => ({
      value,
      total: await Promise.race([getTotal(value), limit]),
    }));
    void Promise.all(requests).then((results) => {
      clearTimeout(timeout);
      if (isCurrent) setRemovals(results);
    });

    return () => {
      isCurrent = false;
      clearTimeout(timeout);
    };
  }, [client, appliedValues]);

  return removals;
};
