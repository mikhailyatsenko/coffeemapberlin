import { type Review } from 'shared/generated/graphql';
export interface ReviewListProps {
  reviews: Review[];
  placeId: string;
  isCompactView: boolean;
  setCompactView: (isCompact: boolean) => void;
  onEditReview?: (reviewText: string) => void;
  /** Called when the person's own Review goes or comes back with Undo, to take the focus from the button that did it. */
  onDeleteToggle?: () => void;
  /** Takes the person to the Review form. Without it, the "Be first to write one" prompt isn't shown. */
  onWriteReview?: () => void;
}
