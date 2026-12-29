import { type AnonymousPlace, type EmbeddedCollection } from 'shared/lib/collections';

/** Enough for the page not to break; the rest comes from the function as the API gave it. */
const hasIdNameAndCoordinates = (place: AnonymousPlace | null) =>
  typeof place?.id === 'string' &&
  Array.isArray(place.geometry?.coordinates) &&
  typeof place.properties?.id === 'string' &&
  typeof place.properties.name === 'string';

/** The Places in the data that came with the HTML; undefined when it is another Collection's, or broken. */
export const parseEmbeddedPlaces = (text: string, path: string): AnonymousPlace[] | undefined => {
  try {
    const embedded = JSON.parse(text) as Partial<EmbeddedCollection> | null;
    if (embedded?.path !== path || !Array.isArray(embedded.places)) return undefined;
    return embedded.places.every(hasIdNameAndCoordinates) ? embedded.places : undefined;
  } catch {
    // The API has the Places too.
    return undefined;
  }
};
