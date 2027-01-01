import { type Coordinates, getDistance } from 'shared/lib/distance';

/** The nearest first; equally near ones keep their order. */
export const sortByDistance = <T extends { geometry: { coordinates: number[] } }>(
  places: T[],
  from: Coordinates,
): T[] =>
  places
    .map((place) => ({ place, distance: getDistance(from, place.geometry.coordinates) }))
    .sort((a, b) => a.distance - b.distance)
    .map(({ place }) => place);
