/** At the end of the key; the address before it has no spaces. */
const NEAR = / near \d+$/;

/** The last of the Filters in the address, so that what is left without it is the address of the others. */
const AREA = /[?&]area=([^& ]*)/;

/** The key of a set of Places put in order from where the person was found, for the `count`-th time. */
export const getNearKey = (placesKey: string, count: number) => `${placesKey} near ${count}`;

const split = (placesKey: string) => ({
  area: AREA.exec(placesKey)?.[1] ?? null,
  rest: placesKey.replace(AREA, ''),
});

/**
 * Whether the map stays where it is when one set follows another. An area never moves it: neither when it is all the
 * sets differ by, nor while it stays and the other Filters narrow within it. And the same Places in their usual order
 * again, without Near me, are no reason to take the map from the person.
 */
export const keepsMap = (lastKey: string | null, placesKey: string) => {
  if (lastKey === null) return false;
  const last = split(lastKey);
  const next = split(placesKey);
  const isSameArea = next.area !== null && next.area === last.area;
  return isSameArea || last.rest === next.rest || last.rest.replace(NEAR, '') === next.rest;
};
