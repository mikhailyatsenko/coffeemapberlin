import { useApolloClient } from '@apollo/client';
import { useCallback } from 'react';
import { useHasProvenIdentity } from 'shared/hooks';
import { type DeleteOptions } from 'shared/lib/reviewCache';
import { showLoginRequired } from 'shared/stores/modal';
import { deleteLater } from 'shared/stores/pendingDeletions';

/** Deletes the person's Review of a Place, or a part of it, once the time to undo it is over. */
export function useDeleteReview(placeId: string) {
  const client = useApolloClient();
  const hasProvenIdentity = useHasProvenIdentity();

  const handleDeleteReview = useCallback(
    (reviewId: string, deleteOptions: DeleteOptions = 'deleteAll', onUndo?: () => void) => {
      if (!hasProvenIdentity) {
        showLoginRequired();
        return;
      }
      deleteLater({ client, placeId, reviewId, deleteOptions, onUndo });
    },
    [client, hasProvenIdentity, placeId],
  );

  return { handleDeleteReview };
}
