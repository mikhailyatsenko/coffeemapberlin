import { normalizeText } from 'shared/lib/searchText';

export const filterPlacesByName = <T extends { properties: { name: string } }>(places: T[], query: string): T[] => {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) {
    return places;
  }
  return places.filter((place) => normalizeText(place.properties.name).includes(normalizedQuery));
};
