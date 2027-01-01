import { memo } from 'react';
import { useDeleteReview } from 'shared/api';
import { useHasProvenIdentity } from 'shared/hooks';
import { ReviewCard } from 'shared/ui/ReviewCard';
import { sortReviews } from '../lib/sortReviews';
import { type ReviewListProps } from '../types';
import cls from './ReviewList.module.scss';

const ReviewListComponent = ({
  reviews,
  placeId,
  isCompactView,
  setCompactView,
  onEditReview,
  onDeleteToggle,
  onWriteReview,
}: ReviewListProps) => {
  const { handleDeleteReview } = useDeleteReview(placeId);
  const canDelete = useHasProvenIdentity();

  const deleteReview = (reviewId: string) => {
    handleDeleteReview(reviewId, 'deleteAll', onDeleteToggle);
    onDeleteToggle?.();
  };

  if (reviews.length === 0)
    return (
      <div className={cls.noReviews}>
        <p>There are no reviews yet.</p>
        {onWriteReview && (
          <p>
            Be first to{' '}
            <button type="button" className={cls.writeOne} onClick={onWriteReview}>
              write one
            </button>
          </p>
        )}
      </div>
    );

  const sortedReviews = sortReviews(reviews);

  return (
    <div className={cls.reviewsContainer}>
      {isCompactView && (
        <h4
          onClick={() => {
            setCompactView(false);
          }}
          className={cls.reviewsTitle}
        >
          Reviews ({reviews.length})
        </h4>
      )}

      <div className={cls.reviewsList}>
        {sortedReviews.map((review, index) => (
          <ReviewCard
            key={`${review.id}-${review.createdAt}-${index}`}
            reviewId={review.id}
            isGoogleReview={review.isGoogleReview}
            placeId={placeId}
            rating={review.userRating ?? undefined}
            reviewText={review.text ?? undefined}
            userName={review.userName}
            isOwnReview={review.isOwnReview}
            canDelete={canDelete}
            userAvatar={review.userAvatar ?? undefined}
            handleDeleteReview={deleteReview}
            createdAt={review.createdAt}
            photoNumbers={review.photoNumbers}
            onEditReview={onEditReview}
            characteristics={review.characteristics ?? undefined}
          />
        ))}
      </div>
    </div>
  );
};

export const ReviewList = memo(
  ReviewListComponent,
  (prevProps, nextProps) =>
    prevProps.reviews === nextProps.reviews &&
    prevProps.onWriteReview === nextProps.onWriteReview &&
    prevProps.isCompactView === nextProps.isCompactView,
);
