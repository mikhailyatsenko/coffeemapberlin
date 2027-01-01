export interface AddPhotosProps {
  placeId: string;
  /** The Review the Photos go to; missing while the first Rating is still saving. */
  reviewId?: string;
  /** The numbers of the Review's Photos, as the caller last fetched them. */
  reviewPhotoNumbers: number[];
  /** Whether the Review has Review text, as sent with `photos_uploaded`. */
  hasReviewText: boolean;
  /** Tells whether Photos are on their way. */
  onBusyChange: (isBusy: boolean) => void;
}
