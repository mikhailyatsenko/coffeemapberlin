import { formatDistance, getDistance } from 'shared/lib/distance';

/** How much longer the streets are than the straight line. */
const DETOUR = 1.3;
const METRES_A_MINUTE = 80;

/** "35 min", "1 h 35 min", "2 h". */
const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
};

/** The walk from one point to another, estimated: "About 12 min on foot · 950 m". */
export const getWalkText = (from: number[], to: number[]) => {
  const metres = getDistance(from, to) * DETOUR;
  const minutes = Math.max(1, Math.round(metres / METRES_A_MINUTE));
  return `About ${formatMinutes(minutes)} on foot · ${formatDistance(metres)}`;
};
