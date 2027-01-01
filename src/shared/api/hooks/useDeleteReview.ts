import { useApolloClient } from '@apollo/client';
import { useCallback } from 'react';
import { PlaceDocument, PlaceReviewsDocument, useDeleteReviewMutation } from 'shared/generated/graphql';
import { useHasProvenIdentity } from 'shared/hooks';
import { refreshPlaceLists } from 'shared/lib/placeLists';
import { type DeleteOptions, removeReviewParts } from 'shared/lib/reviewCache';
import { showLoginRequired } from 'shared/stores/modal';
import { setPlaceNumbers } from 'shared/stores/places';

export function useDeleteReview(placeId: string) {
  const client = useApolloClient();
  const hasProvenIdentity = useHasProvenIdentity();
  const [deleteReview, { loading, error }] = useDeleteReviewMutation();

  const handleDeleteReview = useCallback(
    async (reviewId: string, deleteOptions: DeleteOptions = 'deleteAll'): Promise<void> => {
      if (!hasProvenIdentity) {
        showLoginRequired();
        return;
      }
      try {
        const { data } = await deleteReview({
          variables: { reviewId, deleteOptions },
          // At once: until then the old Review would show, and a new mark, being a toggle, would turn the wrong way.
          update: (cache, result) => {
            if (result.data) removeReviewParts(cache, placeId, result.data.deleteReview, deleteOptions);
          },
          // In the background.
          refetchQueries: [
            { query: PlaceDocument, variables: { placeId } },
            { query: PlaceReviewsDocument, variables: { placeId } },
          ],
        });
        if (!data) return;
        setPlaceNumbers(placeId, data.deleteReview);
        refreshPlaceLists(client);
      } catch (err) {
        console.error('Error deleting review:', err);
        throw err;
      }
    },
    [client, hasProvenIdentity, deleteReview, placeId],
  );

  return { handleDeleteReview, loading, error };
}
