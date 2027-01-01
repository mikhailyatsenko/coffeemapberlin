import { type ApolloCache, useApolloClient } from '@apollo/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAddTextReviewMutation, PlaceReviewsDocument, type PlaceReviewsQuery } from 'shared/generated/graphql';
import { contributionCredentials } from 'shared/lib/guest';
import { type UploadResult, type UploadTarget } from 'shared/lib/photoUpload';
import { getPlaceRequest, writeReview } from 'shared/lib/reviewCache';
import { useAuthStore } from 'shared/stores/auth';
import { showGuestReviewSubmitted } from 'shared/stores/modal';
import { settleDeletions } from 'shared/stores/pendingDeletions';
import { useRemovePhotos } from '../api/useRemovePhotos';
import { useAddTextReviewDraftStore } from './draftStore';

interface UseSubmitReviewParams {
  placeId: string;
  /** The person's Review of the Place, if there is one already. */
  reviewId?: string;
  /** The numbers of the Photos it has. */
  photoNumbers: number[];
  /** Uploads the picked Photos to the saved Review. */
  uploadPhotos: (target: UploadTarget) => Promise<UploadResult>;
  onSubmitted?: () => void;
}

interface ReviewChange {
  /** Empty when the Review stays without Review text. */
  text: string;
  /** The numbers of the Photos to remove. */
  removedPhotoNumbers: number[];
}

/** Whether the Review still has any of these Photos, as far as the page knows. */
const hasAnyPhoto = (cache: ApolloCache<unknown>, placeId: string, reviewId: string, photoNumbers: number[]) => {
  const reviews = cache.readQuery<PlaceReviewsQuery>({ query: PlaceReviewsDocument, variables: { placeId } })
    ?.placeReviews.reviews;
  if (!reviews) return true;
  return !!reviews.find(({ id }) => id === reviewId)?.photoNumbers.some((number) => photoNumbers.includes(number));
};

/** Saves the Review text, if any, then removes Photos from that Review and uploads the picked ones to it. */
export const useSubmitReview = ({
  placeId,
  reviewId: ownReviewId,
  photoNumbers,
  uploadPhotos,
  onSubmitted,
}: UseSubmitReviewParams) => {
  const client = useApolloClient();
  const user = useAuthStore((s) => s.user);
  const clearDraft = useAddTextReviewDraftStore((s) => s.clearDraft);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addTextReview] = useAddTextReviewMutation();
  const removePhotos = useRemovePhotos();

  const submit = useCallback(
    async ({ text, removedPhotoNumbers }: ReviewChange) => {
      setError(null);
      setIsSubmitting(true);
      abortControllerRef.current = new AbortController();
      const { signal } = abortControllerRef.current;

      try {
        // It would take the new text along.
        await settleDeletions(placeId);

        // Guests review under an identity issued after a captcha check; the
        // captcha runs here, on the first guest action, not on every submit.
        const guestCredentials = await contributionCredentials(!!user);

        let reviewId = ownReviewId;
        if (text) {
          const result = await addTextReview({
            variables: { placeId, text, ...guestCredentials },
            context: { fetchOptions: { signal } },
          });
          reviewId = result.data?.addTextReview.reviewId;
        }

        const refreshReviews = async () => {
          // Asked for before the change was saved, so its answer must not come last.
          await getPlaceRequest(placeId);
          await client.refetchQueries({ include: [PlaceReviewsDocument] });
        };
        let reportFailedRemovals = () => {};

        if (reviewId) {
          const savedReviewId = reviewId;
          // First, as they make room for the new ones.
          const removal = await removePhotos({ reviewId, photoNumbers, removedPhotoNumbers, signal });
          const upload = removal.aborted ? null : await uploadPhotos({ reviewId, guestCredentials, signal });

          // At once, so that the card doesn't come back with the old text and Photos.
          const newPhotoNumbers = upload?.photoNumbers ?? removal.photoNumbers;
          writeReview(client.cache, placeId, reviewId, {
            ...(text && { text }),
            ...(newPhotoNumbers && { photoNumbers: newPhotoNumbers }),
          });
          // Apollo tells the page about it in a timeout of its own; the form closes after that one.
          await new Promise((resolve) => setTimeout(resolve));

          // Only after the Reviews have come again: a Photo may be gone although its removal failed here.
          reportFailedRemovals = () => {
            const { failedPhotoNumbers } = removal;
            if (failedPhotoNumbers.length && hasAnyPhoto(client.cache, placeId, savedReviewId, failedPhotoNumbers)) {
              toast.error('Some photos could not be removed');
            }
          };

          // Cancelled before everything was removed: the form stays, with what is still to do.
          if (!upload) {
            await refreshReviews().finally(reportFailedRemovals);
            return;
          }

          // The review itself is saved and consistent — it simply has fewer
          // photos than intended, so it is left in place either way.
          if (upload.failures.length > 0 && !upload.aborted) {
            toast.error('Some photos could not be uploaded');
          }
        }

        clearDraft(placeId);
        setIsSubmitting(false);
        onSubmitted?.();

        await refreshReviews().finally(reportFailedRemovals);

        if (!user && !signal.aborted) {
          showGuestReviewSubmitted();
        }
      } catch (err) {
        if (signal.aborted) return;

        setError(err instanceof Error ? err.message : 'Failed to submit review. Please try again.');
        console.error('Error adding or updating review:', err);
      } finally {
        setIsSubmitting(false);
        abortControllerRef.current = null;
      }
    },
    [
      user,
      addTextReview,
      removePhotos,
      placeId,
      ownReviewId,
      photoNumbers,
      uploadPhotos,
      clearDraft,
      onSubmitted,
      client,
    ],
  );

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      toast.error('Submission cancelled by user');
    }
  }, []);

  useEffect(
    () => () => {
      abortControllerRef.current?.abort();
    },
    [],
  );

  return { submit, cancel, isSubmitting, error, setError };
};
