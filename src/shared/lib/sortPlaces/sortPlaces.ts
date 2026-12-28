import type { PlaceProperties } from '../../generated/graphql.js';

export interface RatedPlace {
  properties: Pick<PlaceProperties, 'name' | 'averageRating' | 'ratingCount'>;
}

const isRated = (place: RatedPlace) => Number(place.properties.ratingCount > 0);

/** Best Average rating first, then more Ratings, then by name; Places without a Rating last. */
export const sortPlaces = <Place extends RatedPlace>(places: readonly Place[]) =>
  [...places].sort(
    (a, b) =>
      isRated(b) - isRated(a) ||
      (b.properties.averageRating ?? 0) - (a.properties.averageRating ?? 0) ||
      b.properties.ratingCount - a.properties.ratingCount ||
      a.properties.name.localeCompare(b.properties.name),
  );
