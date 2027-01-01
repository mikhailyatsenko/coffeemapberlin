/** The router state of a link to a Place page, asking it to open what the person's own Review is changed with. */
export interface EditReviewLinkState {
  isEditWanted?: boolean;
}

export const EDIT_REVIEW: EditReviewLinkState = { isEditWanted: true };
