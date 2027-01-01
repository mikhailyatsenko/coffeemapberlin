import { type ApolloCache, isReference } from '@apollo/client';
import {
  type AddRatingMutation,
  type CharacteristicCounts,
  type DeleteReviewMutation,
  type PlaceQuery,
  type PlaceReviewsQuery,
  PlaceReviewsDocument,
} from 'shared/generated/graphql';

export type DeleteOptions = 'deleteReviewText' | 'deleteRating' | 'deleteAll';

type Review = PlaceReviewsQuery['placeReviews']['reviews'][number];

/** Whether the Rating goes too. */
export const removesRating = (deleteOptions: DeleteOptions) => deleteOptions !== 'deleteReviewText';

/** Whether the person's marks go too: only with the whole Review. */
const removesMarks = (deleteOptions: DeleteOptions) => deleteOptions === 'deleteAll';

export interface ReviewDeletion {
  reviewId: string;
  deleteOptions: DeleteOptions;
}

/** The counts as the cache keeps them: with `__typename` next to the Characteristics. */
const withoutOwnMarks = (counts: CharacteristicCounts) =>
  Object.fromEntries(
    Object.entries(counts).map(([key, value]) => [
      key,
      typeof value === 'object' && value.pressed
        ? { ...value, pressed: false, count: Math.max(0, value.count - 1) }
        : value,
    ]),
  ) as unknown as CharacteristicCounts;

/** What the server leaves of a Review: Photos go together with the Review text. */
const withoutParts = (review: Review, deleteOptions: DeleteOptions): Review | null => {
  if (deleteOptions === 'deleteAll') return null;
  const rest =
    deleteOptions === 'deleteRating' ? { ...review, userRating: null } : { ...review, text: '', reviewImages: 0 };
  return rest.userRating || rest.text || rest.reviewImages > 0 ? rest : null;
};

/** The Reviews as they will be after the deletions. A Review that loses nothing stays the same object. */
export const hidePendingReviewParts = (reviews: Review[], deletions: ReviewDeletion[]): Review[] =>
  deletions.reduce(
    (shown, { reviewId, deleteOptions }) =>
      shown.flatMap((review) => {
        const isUntouched =
          (deleteOptions === 'deleteRating' && !review.userRating) ||
          (deleteOptions === 'deleteReviewText' && !review.text && !review.reviewImages);
        return review.id !== reviewId || isUntouched ? review : withoutParts(review, deleteOptions) ?? [];
      }),
    reviews,
  );

/** The counts as they will be after the deletions: a whole Review takes the person's marks along. */
export const hidePendingMarks = (
  counts: CharacteristicCounts,
  deletions: Array<Pick<ReviewDeletion, 'deleteOptions'>>,
): CharacteristicCounts =>
  deletions.some(({ deleteOptions }) => removesMarks(deleteOptions)) ? withoutOwnMarks(counts) : counts;

const updateReviews = (cache: ApolloCache<unknown>, placeId: string, update: (reviews: Review[]) => Review[]) => {
  cache.updateQuery<PlaceReviewsQuery>(
    { query: PlaceReviewsDocument, variables: { placeId } },
    (data) => data && { placeReviews: { ...data.placeReviews, reviews: update(data.placeReviews.reviews) } },
  );
};

/** Puts a saved Rating and the Place's new numbers everywhere the Place is shown. */
export const writeRating = (
  cache: ApolloCache<unknown>,
  placeId: string,
  { averageRating, ratingCount, reviewId, userRating }: AddRatingMutation['addRating'],
) => {
  cache.modify({
    id: cache.identify({ __typename: 'PlaceProperties', id: placeId }),
    fields: {
      averageRating: () => averageRating,
      ratingCount: () => ratingCount,
      ownRating: () => userRating,
    },
  });
  updateReviews(cache, placeId, (reviews) =>
    reviews.map((review) => (review.id === reviewId ? { ...review, userRating } : review)),
  );
};

/** Takes the removed parts of a Review out of the cache, and puts the Place's new numbers there. */
export const removeReviewParts = (
  cache: ApolloCache<unknown>,
  placeId: string,
  { averageRating, ratingCount, reviewId }: DeleteReviewMutation['deleteReview'],
  deleteOptions: DeleteOptions,
) => {
  cache.modify<PlaceQuery['place']['properties'] & { ownRating: number | null }>({
    id: cache.identify({ __typename: 'PlaceProperties', id: placeId }),
    fields: {
      averageRating: () => averageRating,
      ratingCount: () => ratingCount,
      ownRating: (rating: number | null) => (removesRating(deleteOptions) ? null : rating),
      characteristicCounts: (counts) =>
        // They have no id, so the cache never keeps them as a reference.
        removesMarks(deleteOptions) && counts && !isReference(counts) ? withoutOwnMarks(counts) : counts,
    },
  });
  updateReviews(cache, placeId, (reviews) =>
    reviews.flatMap((review) => (review.id === reviewId ? withoutParts(review, deleteOptions) ?? [] : review)),
  );
};
