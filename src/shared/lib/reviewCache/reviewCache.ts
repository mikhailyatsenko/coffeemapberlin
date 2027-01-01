import { type ApolloCache, isReference } from '@apollo/client';
import {
  type AddRatingMutation,
  type CharacteristicCounts,
  type DeleteReviewMutation,
  type PlaceQuery,
  type PlaceReviewsQuery,
  PlaceReviewsDocument,
  UserReviewActivityDocument,
  type UserReviewActivityQuery,
} from 'shared/generated/graphql';

export type DeleteOptions = 'deleteReviewText' | 'deleteRating' | 'deleteAll';

/** A Review as the Place page gets it. */
export type PlaceReview = PlaceReviewsQuery['placeReviews']['reviews'][number];

/** A Review as "My reviews" gets it: with the Place it is about. */
export type OwnReview = UserReviewActivityQuery['userReviewActivity'][number];

/** What can be deleted of a Review, alike on the Place page and among the person's own Reviews. */
type ReviewParts = Pick<PlaceReview, 'id' | 'text' | 'userRating' | 'photoNumbers'>;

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
const withoutParts = <Review extends ReviewParts>(review: Review, deleteOptions: DeleteOptions): Review | null => {
  if (deleteOptions === 'deleteAll') return null;
  const rest =
    deleteOptions === 'deleteRating' ? { ...review, userRating: null } : { ...review, text: '', photoNumbers: [] };
  return rest.userRating || rest.text || rest.photoNumbers.length > 0 ? rest : null;
};

/** The Reviews as they will be after the deletions. A Review that loses nothing stays the same object. */
export const hidePendingReviewParts = <Review extends ReviewParts>(
  reviews: Review[],
  deletions: ReviewDeletion[],
): Review[] =>
  deletions.reduce(
    (shown, { reviewId, deleteOptions }) =>
      shown.flatMap((review) => {
        const isUntouched =
          (deleteOptions === 'deleteRating' && !review.userRating) ||
          (deleteOptions === 'deleteReviewText' && !review.text && !review.photoNumbers.length);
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

const updateReviews = (
  cache: ApolloCache<unknown>,
  placeId: string,
  update: (reviews: PlaceReview[]) => PlaceReview[],
) => {
  cache.updateQuery<PlaceReviewsQuery>(
    { query: PlaceReviewsDocument, variables: { placeId } },
    (data) => data && { placeReviews: { ...data.placeReviews, reviews: update(data.placeReviews.reviews) } },
  );
};

const updateMyReviews = (cache: ApolloCache<unknown>, update: (reviews: OwnReview[]) => OwnReview[]) => {
  cache.updateQuery<UserReviewActivityQuery>(
    { query: UserReviewActivityDocument },
    (data) => data && { userReviewActivity: update(data.userReviewActivity) },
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
  updateMyReviews(cache, (reviews) =>
    reviews.map((review) => (review.id === reviewId ? { ...review, userRating } : review)),
  );
};

/** Puts what a person has just saved in their Review on the page, if the page knows that Review. */
export const writeReview = (
  cache: ApolloCache<unknown>,
  placeId: string,
  reviewId: string,
  saved: Partial<Pick<PlaceReview, 'text' | 'photoNumbers'>>,
) => {
  updateReviews(cache, placeId, (reviews) =>
    reviews.map((review) => (review.id === reviewId ? { ...review, ...saved } : review)),
  );
  updateMyReviews(cache, (reviews) =>
    reviews.map((review) => (review.id === reviewId ? { ...review, ...saved } : review)),
  );
};

/** Takes the removed parts of a Review out of "My reviews", if that has been loaded. */
export const removeFromMyReviews = (cache: ApolloCache<unknown>, deletion: ReviewDeletion) => {
  updateMyReviews(cache, (reviews) => hidePendingReviewParts(reviews, [deletion]));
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
  removeFromMyReviews(cache, { reviewId, deleteOptions });
};
