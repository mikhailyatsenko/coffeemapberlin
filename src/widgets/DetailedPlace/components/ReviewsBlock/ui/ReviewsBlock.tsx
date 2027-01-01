import React, { useRef } from 'react';
import { AddTextReviewForm } from 'features/AddTextReview';
import { ReviewList } from 'features/ReviewList';
import { type PlaceReview } from 'shared/lib/reviewCache';
import { REVIEW_TEXT_SELECTOR } from '../../../constants/reviewText';
import cls from '../../../ui/DetailedPlace.module.scss';

interface ReviewsBlockProps {
  placeId: string;
  isEditingReview: boolean;
  /** The person's own Review of the Place, if any. */
  ownReview?: Pick<PlaceReview, 'id' | 'text' | 'photoNumbers'>;
  editInitialText: string;
  displayedReviews: PlaceReview[];
  onSubmitted: () => void;
  onCancel: () => void;
  onEditReview: (text: string) => void;
}

export const ReviewsBlock: React.FC<ReviewsBlockProps> = ({
  placeId,
  isEditingReview,
  ownReview,
  editInitialText,
  displayedReviews,
  onSubmitted,
  onCancel,
  onEditReview,
}) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isFormShown = isEditingReview || !ownReview?.text;

  const focusReviewText = () => {
    document.querySelector<HTMLTextAreaElement>(REVIEW_TEXT_SELECTOR)?.focus();
  };

  const focusHeading = () => {
    headingRef.current?.focus();
  };

  return (
    <div className={cls.block}>
      <h2 ref={headingRef} tabIndex={-1} className={cls.blockTitle}>
        Reviews
      </h2>

      {isFormShown && (
        <AddTextReviewForm
          id="review-form"
          placeId={placeId}
          isEditing={isEditingReview}
          reviewId={ownReview?.id}
          initialValue={isEditingReview ? editInitialText : ''}
          photoNumbers={ownReview?.photoNumbers}
          onSubmitted={onSubmitted}
          onCancel={() => {
            onCancel();
            // The button that was pressed goes with the form, or with its "Cancel".
            focusHeading();
          }}
        />
      )}

      <ReviewList
        reviews={displayedReviews}
        placeId={placeId}
        isCompactView={false}
        setCompactView={() => {}}
        onEditReview={onEditReview}
        onDeleteToggle={focusHeading}
        onWriteReview={isFormShown ? focusReviewText : undefined}
      />
    </div>
  );
};
