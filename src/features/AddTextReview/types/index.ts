export interface AddTextReviewFormProps extends React.HTMLAttributes<HTMLFormElement> {
  placeId: string;
  /** Whether the person is changing the Review they have; its Photos show in the form then. */
  isEditing?: boolean;
  /** The person's Review for the Place, if any. */
  reviewId?: string;
  /** The Review text being edited; empty for a Review without one. */
  initialValue?: string;
  /** The numbers of the Photos the Review already has; they count against its limit. */
  photoNumbers?: number[];
  className?: string;
  onSubmitted?: () => void;
  onCancel?: () => void;
}
