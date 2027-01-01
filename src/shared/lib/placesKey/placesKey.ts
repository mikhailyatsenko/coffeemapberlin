/** At the end of the key; the address before it has no spaces. */
const NEAR = / near \d+$/;

/** The key of a set of Places put in order from where the person was found, for the `count`-th time. */
export const getNearKey = (placesKey: string, count: number) => `${placesKey} near ${count}`;

/** Whether the set is the last one without Near me: the same Places in their usual order. */
export const isNearTurnedOff = (lastKey: string | null, placesKey: string) =>
  lastKey !== null && NEAR.test(lastKey) && lastKey.replace(NEAR, '') === placesKey;
