import { useQuery } from '@apollo/client';
import { useMemo } from 'react';
import { PlaceReviewsDocument, type PlaceReviewsQuery } from 'shared/generated/graphql';
import { hidePendingReviewParts } from 'shared/lib/reviewCache';
import { usePendingDeletions } from 'shared/stores/pendingDeletions';
import { mapPlaceReviews } from '../mappers';

/** The Place's Reviews, without what the person has just deleted. */
export const usePlaceReviews = (placeId: string | null) => {
  const { data, error, loading } = useQuery<PlaceReviewsQuery>(PlaceReviewsDocument, {
    variables: { placeId },
    skip: !placeId,
  });

  const deletions = usePendingDeletions(placeId);

  // avoid recreating reviews on every parent re-render
  // for proper memo ReviewList component
  const mappedData = useMemo(() => {
    if (!data) return undefined;
    if (!placeId) return undefined;
    const reviews = hidePendingReviewParts(data.placeReviews.reviews, deletions);
    return mapPlaceReviews({ ...data, placeReviews: { ...data.placeReviews, reviews } }, placeId);
  }, [data, placeId, deletions]);

  return { data: mappedData, error, loading };
};
