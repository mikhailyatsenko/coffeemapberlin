import { useApolloClient } from '@apollo/client';
import { useRef, useState } from 'react';
import { useAddRatingMutation } from 'shared/generated/graphql';
import { trackEvent } from 'shared/lib/analytics';
import { contributionCredentials } from 'shared/lib/guest';
import { refreshPlaceLists } from 'shared/lib/placeLists';
import { askPlaceAgain, writeRating } from 'shared/lib/reviewCache';
import { getSaveErrorMessage, getSaveErrorReason } from 'shared/lib/saveError';
import { useAuthStore } from 'shared/stores/auth';
import { replaceRatingDeletion, settleDeletions } from 'shared/stores/pendingDeletions';
import { setPlaceNumbers } from 'shared/stores/places';

import { getActor } from '../lib/getActor';
import { trackContributionFailed } from '../lib/trackContributionFailed';
import { type OneTapRatingProps } from '../types';

/**
 * Saves a Rating on one tap. The tapped Rating shows at once; a failure puts the
 * previous one back and returns a message. Needs no Place page query in the cache.
 */
export const useOneTapRating = ({ placeId, rating, surfaceParams, onRate, onSaved, onFailed }: OneTapRatingProps) => {
  const user = useAuthStore((s) => s.user);
  const client = useApolloClient();
  const [pendingRating, setPendingRating] = useState<number | null>(null);
  const [savedRating, setSavedRating] = useState<number | null>(null);
  // Once the caller passes a different current Rating (refetched, or changed elsewhere), it wins.
  const [ratingFromCaller, setRatingFromCaller] = useState(rating);
  if (rating !== ratingFromCaller) {
    setRatingFromCaller(rating);
    setSavedRating(null);
  }
  const [error, setError] = useState<string | null>(null);
  // A ref, not state: taps arriving in the same tick must see the save as started.
  const isSavingRef = useRef(false);
  const [addRating] = useAddRatingMutation();

  const confirmedRating = savedRating ?? rating ?? null;

  const saveRating = async (newRating: number) => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;
    setPendingRating(newRating);
    onRate?.(newRating);
    const actor = getActor(user);
    const endReplacing = replaceRatingDeletion(placeId);
    try {
      // A deletion on its way, or of the whole Review, would take the new Rating along.
      await settleDeletions(placeId);
      // Guests rate too; the captcha runs once, when the identity is issued.
      const guestCredentials = await contributionCredentials(!!user);

      const isPlacePage = surfaceParams.surface === 'place_page';
      const { data } = await addRating({
        variables: { placeId, rating: newRating, ...guestCredentials },
        update: (cache, { data: answer }) => {
          if (isPlacePage && answer) writeRating(cache, placeId, answer.addRating);
        },
      });
      if (isPlacePage) {
        void askPlaceAgain(client, placeId);
      } else {
        // Elsewhere the Place page's data is dropped rather than refetched, so the Place page loads fresh on the
        // next visit while the new Average rating stays out of this page view.
        client.cache.evict({ id: 'ROOT_QUERY', fieldName: 'place', args: { placeId } });
        client.cache.evict({ id: 'ROOT_QUERY', fieldName: 'placeReviews', args: { placeId } });
      }
      if (data) {
        setPlaceNumbers(placeId, data.addRating);
        refreshPlaceLists(client);
      }
      setSavedRating(newRating);
      setError(null);
      trackEvent('rating_saved', {
        place_id: placeId,
        actor,
        rating: newRating,
        is_change: confirmedRating !== null,
        ...surfaceParams,
      });
      const reviewId = data?.addRating.reviewId;
      if (reviewId) onSaved?.(newRating, reviewId);
    } catch (saveError) {
      console.error('Error adding rating:', saveError);
      setError(getSaveErrorMessage(saveError));
      trackContributionFailed(placeId, actor, surfaceParams, { kind: 'rating', reason: getSaveErrorReason(saveError) });
      onFailed?.();
    } finally {
      setPendingRating(null);
      isSavingRef.current = false;
      endReplacing?.();
    }
  };

  return { shownRating: pendingRating ?? confirmedRating, isSaving: pendingRating !== null, error, saveRating };
};
