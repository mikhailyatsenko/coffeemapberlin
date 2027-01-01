import { formatDistance, getDistance } from 'shared/lib/distance';

/** How much longer the streets are than the straight line. */
const DETOUR = 1.3;
const METRES_A_MINUTE = 80;
/** A walk that long is nobody's plan, so its time is left out. */
const LONG_WALK_MIN = 90;

/** The walk from one point to another, estimated: "About 12 min on foot · 950 m". */
export const getWalkText = (from: number[], to: number[]) => {
  const metres = getDistance(from, to) * DETOUR;
  const minutes = Math.max(1, Math.round(metres / METRES_A_MINUTE));
  const distance = formatDistance(metres);
  return minutes < LONG_WALK_MIN ? `About ${minutes} min on foot · ${distance}` : distance;
};
