import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { type EditReviewLinkState } from 'shared/lib/editReview';
import { type PlaceReview } from 'shared/lib/reviewCache';
import { REVIEW_TEXT_SELECTOR } from '../constants/reviewText';

interface EditOnArrivalOptions {
  /** Whether the Reviews of the Place have loaded, or failed to: then nothing opens, later neither. */
  isSettled: boolean;
  ownReview?: Partial<Pick<PlaceReview, 'text' | 'photoNumbers'>>;
  /** Opens the Review form with this text. */
  onEditReview: (text: string) => void;
  /** Takes the person to their Rating. */
  onEditRating: () => void;
}

/**
 * A person can come here to change their Review, as the link's state says: then the form opens, or the rate block when
 * the Review is a Rating alone. The state is taken out of the history at once, so a reload or Back opens nothing.
 */
export const useEditOnArrival = ({ isSettled, ownReview, onEditReview, onEditRating }: EditOnArrivalOptions) => {
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  const isAsked = Boolean((state as EditReviewLinkState | null)?.isEditWanted);
  const [isEditDue, setIsEditDue] = useState(isAsked);

  useEffect(() => {
    if (isAsked) navigate({ pathname, search, hash }, { replace: true, state: null });
  }, [isAsked, navigate, pathname, search, hash]);

  useEffect(() => {
    if (!isEditDue || !isSettled) return;
    setIsEditDue(false);
    if (!ownReview) return;
    if (!ownReview.text && !ownReview.photoNumbers?.length) {
      onEditRating();
      return;
    }
    onEditReview(ownReview.text ?? '');
    // The page keeps the scroll of the one before, and the form's focus doesn't scroll to a field half in sight.
    requestAnimationFrame(() => {
      document.querySelector(REVIEW_TEXT_SELECTOR)?.scrollIntoView({ block: 'center' });
    });
  }, [isEditDue, isSettled, ownReview, onEditReview, onEditRating]);
};
