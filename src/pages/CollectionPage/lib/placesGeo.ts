import { type CollectionPlace } from '../types';

/** The corners of the smallest box that holds all the Places, as the map library takes them. */
export const getBounds = (places: CollectionPlace[]): [west: number, south: number, east: number, north: number] => {
  const lngs = places.map(({ geometry }) => geometry.coordinates[0]);
  const lats = places.map(({ geometry }) => geometry.coordinates[1]);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
};

/** The one closest to a point on the map; undefined when there are none. */
export const getNearest = (
  places: CollectionPlace[],
  { lng, lat }: { lng: number; lat: number },
): CollectionPlace | undefined => {
  // A degree of longitude is shorter than one of latitude: in Berlin by about two fifths.
  const lngScale = Math.cos((lat * Math.PI) / 180);
  const distanceTo = ({ geometry: { coordinates } }: CollectionPlace) =>
    Math.hypot((coordinates[0] - lng) * lngScale, coordinates[1] - lat);
  return [...places].sort((a, b) => distanceTo(a) - distanceTo(b))[0];
};

export const toMarkers = (places: CollectionPlace[]): GeoJSON.FeatureCollection<GeoJSON.Point> => ({
  type: 'FeatureCollection',
  features: places.map(({ id, geometry, properties: { name } }) => ({
    type: 'Feature',
    geometry: { type: 'Point', coordinates: geometry.coordinates },
    properties: { id, name },
  })),
});
