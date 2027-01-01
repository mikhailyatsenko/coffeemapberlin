import { type CollectionLinkState } from 'shared/lib/collections';

/** Tells a Collection's page that the visit comes from the main page. */
export const COLLECTION_LINK_STATE: CollectionLinkState = { source: 'main' };

/** The Features with a quick chip, in its order, under names of our own; the ids are the server's. */
export const QUICK_FEATURES = [
  { id: 'laptopFriendly', label: 'Laptop-friendly' },
  { id: 'outdoorSeating', label: 'Outdoor seating' },
  { id: 'dogsAllowed', label: 'Dog-friendly' },
] as const;
