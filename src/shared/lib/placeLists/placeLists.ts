import { type ApolloClient, type ObservableQuery } from '@apollo/client';
import { refreshPlaces } from 'shared/stores/places';

/** The other lists of Places that the server puts in order; the map's own is `places`. */
const PAGE_LISTS = ['filteredPlaces', 'neighborhoodShortlists', 'collection'];

/** The pages in front of the person whose lists must stay as they are. */
const holds = new Set<symbol>();
let isPageListsRefreshDue = false;

/** Drops the lists from the cache. Those on the page are asked for again, and stay on it until the answer. */
const dropLists = (client: ApolloClient<object>, fieldNames: string[]) => {
  const shownQueries: ObservableQuery[] = [];
  client.refetchQueries({
    updateCache: (cache) => {
      fieldNames.forEach((fieldName) => cache.evict({ id: 'ROOT_QUERY', fieldName }));
    },
    onQueryUpdated: (query) => {
      if (query.options.fetchPolicy !== 'standby') shownQueries.push(query);
      // Otherwise Apollo tells the page that its list is gone.
      return false;
    },
  });
  shownQueries.forEach((query) => {
    query.refetch().catch((error) => {
      console.error('Error refreshing a list of Places:', error);
    });
  });
};

/**
 * To be called after any change of a Rating: the order of Places is the server's alone, so every list has to be asked
 * for again. Loads only what the page shows; the rest loads when it is next shown.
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
