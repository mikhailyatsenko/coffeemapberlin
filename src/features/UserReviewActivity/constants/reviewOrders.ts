/** The orders to choose from; the first is the default. */
export const REVIEW_ORDERS = [
  { id: 'newest', label: 'Newest' },
  { id: 'highest', label: 'Highest rated' },
  { id: 'lowest', label: 'Lowest rated' },
] as const;

export type ReviewOrder = (typeof REVIEW_ORDERS)[number]['id'];
