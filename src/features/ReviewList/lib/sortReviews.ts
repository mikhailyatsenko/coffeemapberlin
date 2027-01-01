import { type PlaceReview } from 'shared/lib/reviewCache';

export const sortReviews = (reviews: PlaceReview[]) => {
  return [...reviews].sort((a, b) => {
    if (a.isOwnReview) return -1;
    if (b.isOwnReview) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
};
