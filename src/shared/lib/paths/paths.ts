export const getPlacePath = (placeId: string) => `/place/${placeId}`;

export const getNeighborhoodPath = (neighborhood: string) =>
  `/neighborhood/${encodeURIComponent(neighborhood.toLowerCase())}`;
