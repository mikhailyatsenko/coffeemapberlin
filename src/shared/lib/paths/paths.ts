export const getPlacePath = (placeId: string) => `/place/${placeId}`;

export const getNeighborhoodPath = (neighborhood: string) =>
  `/neighborhood/${encodeURIComponent(neighborhood.toLowerCase())}`;

/** Both parts are slugs from shared/constants/collections. */
export const getCollectionPath = (ortsteil: string, theme: string) => `/cafes/${ortsteil}/${theme}`;

export const getJournalPath = () => '/journal';

export const getArticlePath = (slug: string) => `/journal/${encodeURIComponent(slug)}`;
