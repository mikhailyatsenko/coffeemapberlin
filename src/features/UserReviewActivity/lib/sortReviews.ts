import { type UserReviewActivityQuery } from 'shared/generated/graphql';

type OwnReview = UserReviewActivityQuery['userReviewActivity'][number];

/** The orders to choose from; the first is the default. */
export const REVIEW_ORDERS = [
  { id: 'newest', label: 'Newest' },
  { id: 'highest', label: 'Highest rated' },
  { id: 'lowest', label: 'Lowest rated' },
] as const;

export type ReviewOrder = (typeof REVIEW_ORDERS)[number]['id'];

/** By Rating, Reviews without one last. `reviews` come with the latest first, and so stay among equals. */
export const sortReviews = (reviews: OwnReview[], order: ReviewOrder): OwnReview[] => {
  if (order === 'newest') return reviews;
  const direction = order === 'highest' ? -1 : 1;
  return [...reviews].sort((a, b) => {
    if (!a.userRating || !b.userRating) return Number(!a.userRating) - Number(!b.userRating);
    return direction * (a.userRating - b.userRating);
  });
};
