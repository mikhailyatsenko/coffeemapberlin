import { useApolloClient } from '@apollo/client';
import { useEffect, useMemo, useRef, useState } from 'react';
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
  const { data, loading, error, refetch } = useUserReviewActivityQuery({
    skip: !isSignedIn,
    // A Review written a minute ago must be there.
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true,
    // A request made after a change mustn't join one made before it.
    context: { queryDeduplication: false },
  });

  // A list on its way may still have the Review that has just been deleted. Asking again throws that answer away.
  // `loading` can't tell whether one is: the deletion's own change of the cache ends it.
  const sendingCount = deletions.filter(({ status }) => status === 'sending').length;
  const lastSendingCountRef = useRef(sendingCount);
  useEffect(() => {
    const isOneDone = sendingCount < lastSendingCountRef.current;
    lastSendingCountRef.current = sendingCount;
    if (isOneDone) refetch().catch(() => {});
  }, [sendingCount, refetch]);

  // An empty list from an earlier visit says little: a first Review may have been written since.
  const [hasAnswer, setHasAnswer] = useState(false);
  if (data && !loading && !error && !hasAnswer) setHasAnswer(true);
  const isKnown = hasAnswer || Boolean(data?.userReviewActivity.length);

  const reviews = useMemo(
    () =>
      data && isKnown ? sortReviews(hidePendingReviewParts(data.userReviewActivity, deletions), order) : undefined,
    [data, isKnown, deletions, order],
  );

  return {
    isSignedIn,
    reviews,
    // Reviews known from before are worth more than the message.
    hasFailed: Boolean(error) && !isKnown,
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
