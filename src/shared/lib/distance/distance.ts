/** Longitude and latitude, as the map and the Places have them. */
export type Coordinates = [longitude: number, latitude: number];

const EARTH_RADIUS_M = 6_371_000;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** The straight line between two points, in metres. */
export const getDistance = ([longitudeA, latitudeA]: number[], [longitudeB, latitudeB]: number[]) => {
  const height = Math.sin(toRadians(latitudeB - latitudeA) / 2) ** 2;
  const width = Math.sin(toRadians(longitudeB - longitudeA) / 2) ** 2;
  const part = height + Math.cos(toRadians(latitudeA)) * Math.cos(toRadians(latitudeB)) * width;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(part));
};

/** "450 m", "1.2 km", "12 km": no more exact than a position found by a phone. */
export const formatDistance = (metres: number) => {
  const tens = Math.max(10, Math.round(metres / 10) * 10);
  if (tens < 1000) return `${tens} m`;
  const kilometres = (metres / 1000).toFixed(1);
  return Number(kilometres) < 10 ? `${kilometres} km` : `${Math.round(metres / 1000)} km`;
};
