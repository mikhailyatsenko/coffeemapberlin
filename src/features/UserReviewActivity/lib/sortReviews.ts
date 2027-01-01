import { type OwnReview } from 'shared/lib/reviewCache';
import { type ReviewOrder } from '../constants/reviewOrders';

/** By Rating, Reviews without one last. `reviews` come with the latest first, and so stay among equals. */
export const sortReviews = (reviews: OwnReview[], order: ReviewOrder): OwnReview[] => {
  if (order === 'newest') return reviews;
  const direction = order === 'highest' ? -1 : 1;
  return [...reviews].sort((a, b) => {
    if (!a.userRating || !b.userRating) return Number(!a.userRating) - Number(!b.userRating);
    return direction * (a.userRating - b.userRating);
  });
};
