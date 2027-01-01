import { type ApolloCache, useApolloClient } from '@apollo/client';
import { ZERO_CHARACTERISTIC_COUNTS } from 'shared/constants';
import {
  useToggleCharacteristicMutation,
  type Characteristic,
  PlaceDocument,
  type PlaceQuery,
} from 'shared/generated/graphql';
import { ensureGuestIdentity } from 'shared/lib/guest';
import { getPlaceRequest, hidePendingMarks } from 'shared/lib/reviewCache';
import { useAuthStore } from 'shared/stores/auth';
import { settleDeletions, usePendingDeletions } from 'shared/stores/pendingDeletions';

export const useToggleCharacteristic = (placeId: string) => {
  const client = useApolloClient();
  const user = useAuthStore((s) => s.user);
  const deletions = usePendingDeletions(placeId);

  const [toggleCharacteristic, { error }] = useToggleCharacteristicMutation({
    optimisticResponse: {
      toggleCharacteristic: {
        success: true,
      },
    },
  });

  const readPlace = (cache: ApolloCache<unknown>, optimistic = false) =>
    cache.readQuery<PlaceQuery>({ query: PlaceDocument, variables: { placeId } }, optimistic)?.place;

  const updatePlaceCache = (cache: ApolloCache<unknown>, characteristic: Characteristic, pressed: boolean) => {
    const place = readPlace(cache);
    if (!place) return;

    // Same zero baseline the Place page renders from when characteristicCounts came back null,
    // so the toggle still lands in the cache instead of silently doing nothing.
    const characteristicCounts = place.properties.characteristicCounts ?? ZERO_CHARACTERISTIC_COUNTS;
    const currentCharacteristic = characteristicCounts[characteristic];
    // The Place may have been asked for again meanwhile, and have the change already.
    if (currentCharacteristic.pressed === pressed) return;
    cache.writeQuery<PlaceQuery>({
      query: PlaceDocument,
      variables: { placeId },
      data: {
        place: {
          ...place,
          properties: {
            ...place.properties,
            characteristicCounts: {
              ...characteristicCounts,
              [characteristic]: {
                ...currentCharacteristic,
                pressed,
                count: currentCharacteristic.count + (pressed ? 1 : -1),
              },
            },
          },
        },
      },
    });
  };

  /**
   * Rethrows on failure so the caller can show it. The optimistic toggle needs
   * no manual undo: Apollo drops the optimistic layer when the mutation fails.
   */
  const toggleChar = async (characteristic: Characteristic) => {
    try {
      // What the person saw when they tapped: a Review waiting for its deletion has no marks any more.
      const readCounts = () =>
        readPlace(client.cache, true)?.properties.characteristicCounts ?? ZERO_CHARACTERISTIC_COUNTS;
      const pressed = !hidePendingMarks(readCounts(), deletions)[characteristic].pressed;

      await settleDeletions(placeId);
      // The deletion failed and the mark is back: a toggle would take it away.
      if (deletions.length > 0 && readCounts()[characteristic].pressed === pressed) return;

      const guestCredentials = user ? {} : await ensureGuestIdentity();

      await toggleCharacteristic({
        variables: { placeId, characteristic, ...guestCredentials },
        update: (cache) => {
          updatePlaceCache(cache, characteristic, pressed);
        },
      });
      // The Place on its way may have been read before this change.
      void getPlaceRequest(placeId)?.then(() => {
        updatePlaceCache(client.cache, characteristic, pressed);
      });
    } catch (error) {
      console.error('Error toggling characteristic:', error);
      throw error;
    }
  };

  return { toggleChar, error };
};
