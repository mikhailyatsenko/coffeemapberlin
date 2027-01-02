import { type ApolloClient, type ObservableQuery } from '@apollo/client';
import { getMainDefinition } from '@apollo/client/utilities';
import { refreshPlaces } from 'shared/stores/places';

/** The other lists of Places that the server puts in order; the map's own is `places`. */
const PAGE_LISTS = ['filteredPlaces', 'neighborhoodShortlists', 'collection', 'nearbyPlaces'];

/** The pages in front of the person whose lists must stay as they are. */
const holds = new Set<symbol>();
let isPageListsRefreshDue = false;

const asksFor = ({ query, options }: ObservableQuery, fieldNames: string[]) =>
  options.fetchPolicy !== 'no-cache' &&
  getMainDefinition(query).selectionSet.selections.some(
    (selection) => selection.kind === 'Field' && fieldNames.includes(selection.name.value),
  );

const evictLists = ({ cache }: ApolloClient<object>, fieldNames: string[]) => {
  fieldNames.forEach((fieldName) => cache.evict({ id: 'ROOT_QUERY', fieldName, broadcast: false }));
};

/** Drops the lists from the cache. Those on the page are asked for again, and stay until the answer. */
const dropLists = (client: ApolloClient<object>, fieldNames: string[]) => {
  const { cache } = client;
  const shownLists = [...client.getObservableQueries('active').values()]
    .filter((observable) => asksFor(observable, fieldNames))
    .map(({ query, variables }) => ({ query, variables }));

  cache.performTransaction(() => {
    const kept = shownLists.map((list) => ({ ...list, data: cache.readQuery(list) }));
    evictLists(client, fieldNames);
    // The page sees no change, so it neither empties nor says that it loads.
    kept.forEach(({ data, ...list }) => data && cache.writeQuery({ ...list, data, broadcast: false }));
  });

  shownLists.forEach((list) => {
    client
      // A request already on its way may bring the order from before this change.
      .query({ ...list, fetchPolicy: 'network-only', context: { queryDeduplication: false } })
      .catch((error) => {
        // The old list stays on the page; the next visit asks again.
        evictLists(client, fieldNames);
        console.error('Error refreshing a list of Places:', error);
      });
  });
};

/**
 * The order of Places is the server's alone, so after any change of a Rating every list has to be asked for again.
 * Loads only what the page shows; the rest loads when it is next shown.
 */
export const refreshPlaceLists = (client: ApolloClient<object>) => {
  const isHeld = holds.size > 0;
  isPageListsRefreshDue = isHeld;
  dropLists(client, isHeld ? ['places'] : ['places', ...PAGE_LISTS]);
  refreshPlaces();
};

/** Keeps the lists of a page as the person sees them, until the returned function is called on leaving it. */
export const holdPlaceLists = (client: ApolloClient<object>) => {
  const hold = Symbol('hold');
  holds.add(hold);
  return () => {
    holds.delete(hold);
    if (holds.size > 0 || !isPageListsRefreshDue) return;
    isPageListsRefreshDue = false;
    // Apollo lets go of a page's queries a moment after it is gone; sooner, they would load for nobody.
    setTimeout(() => {
      dropLists(client, PAGE_LISTS);
    });
  };
};
