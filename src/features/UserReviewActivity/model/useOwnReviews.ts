import { useApolloClient } from '@apollo/client';
import { useMemo } from 'react';
import { useUserReviewActivityQuery } from 'shared/generated/graphql';
import { hidePendingReviewParts } from 'shared/lib/reviewCache';
import { useAuthStore } from 'shared/stores/auth';
import { deleteLater, usePendingDeletionsStore } from 'shared/stores/pendingDeletions';
import { sortReviews } from '../lib/sortReviews';
import { useReviewOrder } from './useReviewOrder';

/** The User's own Reviews in the chosen order, without what they have just deleted. */
export const useOwnReviews = () => {
  const client = useApolloClient();
  const isSignedIn = useAuthStore((s) => Boolean(s.user));
  const deletions = usePendingDeletionsStore((s) => s.deletions);
  const { order, changeOrder } = useReviewOrder();
  const { data, error, refetch } = useUserReviewActivityQuery({
    skip: !isSignedIn,
    // A Review written a minute ago must be there.
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true,
  });

  const reviews = useMemo(
    () => data && sortReviews(hidePendingReviewParts(data.userReviewActivity, deletions), order),
    [data, deletions, order],
  );

  return {
    isSignedIn,
    reviews,
    // Reviews known from before are worth more than the message.
    hasFailed: Boolean(error) && !data,
    retry: () => {
      // The failure shows on the page.
      refetch().catch(() => {});
    },
    order,
    changeOrder,
    deleteReview: (placeId: string, reviewId: string, onUndo: () => void) => {
      deleteLater({ client, placeId, reviewId, deleteOptions: 'deleteAll', onUndo });
    },
  };
};
