import { ApolloError } from '@apollo/client';
import { useCallback } from 'react';
import { useDeleteReviewPhotoMutation } from 'shared/generated/graphql';

interface RemovePhotosParams {
  reviewId: string;
  /** The numbers of all the Review's Photos, as last seen. */
  photoNumbers: number[];
  /** The numbers of those to remove. */
  removedPhotoNumbers: number[];
  signal: AbortSignal;
}

/** The server never had such a Photo in this Review, e.g. because the Review was deleted elsewhere and written anew. */
const isGone = (error: unknown) =>
  error instanceof ApolloError && error.graphQLErrors[0]?.extensions?.code === 'BAD_USER_INPUT';

/**
 * Removes Photos of the person's Review one after another: the server takes only one change of its Photos at a time.
 * Resolves with the numbers of those left, if any went, and of those that couldn't be removed. An abort lets the removal
 * on its way end, so that the result is known, and stops before the next one.
 */
export const useRemovePhotos = () => {
  const [deleteReviewPhoto] = useDeleteReviewPhotoMutation();

  return useCallback(
    async ({ reviewId, photoNumbers, removedPhotoNumbers, signal }: RemovePhotosParams) => {
      let left: number[] | undefined;
      const failedPhotoNumbers: number[] = [];
      let aborted = false;

      for (const photoNumber of removedPhotoNumbers) {
        if (signal.aborted) {
          aborted = true;
          break;
        }
        try {
          const { data } = await deleteReviewPhoto({ variables: { reviewId, photoNumber } });
          if (data) left = data.deleteReviewPhoto.photoNumbers;
        } catch (error) {
          if (isGone(error)) {
            left = (left ?? photoNumbers).filter((number) => number !== photoNumber);
          } else {
            failedPhotoNumbers.push(photoNumber);
            console.error('Error removing a photo:', error);
          }
        }
      }

      return { photoNumbers: left, failedPhotoNumbers, aborted };
    },
    [deleteReviewPhoto],
  );
};
