import { useApolloClient } from '@apollo/client';
import { useEffect } from 'react';
import { GetPlacesDocument, type GetPlacesQuery } from 'shared/generated/graphql';
import { endPlacesRefresh, replacePlaces, usePlacesStore } from 'shared/stores/places';

/**
 * After a Rating has changed the order: loads every Place again while the old ones stay, and puts the new list in
 * their place in one go. If that fails, they stay, and the next visit to the map tries again.
 */
export const useRefreshedPlaces = () => {
  const client = useApolloClient();
  const refreshId = usePlacesStore((state) => state.refreshId);
  const hasPlaces = usePlacesStore((state) => state.places.length > 0);

  // The map opens without Places, so they load for the first time anyway.
  useEffect(() => {
    if (usePlacesStore.getState().places.length === 0) endPlacesRefresh();
  }, []);

  useEffect(() => {
    if (refreshId === null || !hasPlaces) return;
    let isCurrent = true;
    client
      .query<GetPlacesQuery>({
        query: GetPlacesDocument,
        // Only for the store: in the cache it would undo a heart tapped meanwhile.
        fetchPolicy: 'no-cache',
        // A request already on its way may bring the order from before this change.
        context: { queryDeduplication: false },
      })
      .then(({ data }) => {
        if (isCurrent) replacePlaces(data.places.places);
      })
      .catch((error) => {
        console.error('Error refreshing the Places:', error);
      });
    return () => {
      isCurrent = false;
    };
  }, [client, refreshId, hasPlaces]);
};
