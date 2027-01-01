/** A part of the map between two meridians and two parallels, in degrees. */
export type Area = readonly [west: number, south: number, east: number, north: number];

/** About 10 m: a shared address stays short, and a reload finds the same Places. */
const DECIMALS = 4;
const SCALE = 10 ** DECIMALS;

/** Every Place there can be lies well within. */
const AROUND_BERLIN: Area = [12.9, 52.2, 13.9, 52.8];

const NUMBER = /^-?\d+(\.\d+)?$/;

/** The smallest area with all the points, rounded outwards so that none of them is left out. */
export const getAreaAround = (points: number[][]): Area => {
  const longitudes = points.map(([longitude]) => longitude);
  const latitudes = points.map(([, latitude]) => latitude);
  const roundDown = (values: number[]) => Math.floor(Math.min(...values) * SCALE) / SCALE;
  const roundUp = (values: number[]) => Math.ceil(Math.max(...values) * SCALE) / SCALE;
  return [roundDown(longitudes), roundDown(latitudes), roundUp(longitudes), roundUp(latitudes)];
};

export const isInArea = ([longitude, latitude]: number[], [west, south, east, north]: Area) =>
  longitude >= west && longitude <= east && latitude >= south && latitude <= north;

/** Those in the area; all of them without one. */
export const keepInArea = <T extends { geometry: { coordinates: number[] } }>(places: T[], area: Area | null): T[] =>
  area ? places.filter(({ geometry }) => isInArea(geometry.coordinates, area)) : places;

/** For an address: "13.3000,52.4000,13.5000,52.6000". */
export const formatArea = (area: Area) => area.map((side) => side.toFixed(DECIMALS)).join(',');

/** `null` for what isn't an area, or is one nowhere near Berlin. */
export const parseArea = (value: string | null): Area | null => {
  const parts = value?.split(',') ?? [];
  if (parts.length !== 4 || !parts.every((part) => NUMBER.test(part))) return null;
  const [west, south, east, north] = parts.map((part) => Number(Number(part).toFixed(DECIMALS)));
  if (west >= east || south >= north) return null;
  const [minWest, minSouth, maxEast, maxNorth] = AROUND_BERLIN;
  const isNearBerlin = west < maxEast && east > minWest && south < maxNorth && north > minSouth;
  return isNearBerlin ? [west, south, east, north] : null;
};
