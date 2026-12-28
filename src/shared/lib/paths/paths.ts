export const getPlacePath = (placeId: string) => `/place/${placeId}`;

export const getNeighborhoodPath = (neighborhood: string) =>
  `/neighborhood/${encodeURIComponent(neighborhood.toLowerCase())}`;

export const getJournalPath = () => '/journal';

export const getArticlePath = (slug: string) => `/journal/${encodeURIComponent(slug)}`;
