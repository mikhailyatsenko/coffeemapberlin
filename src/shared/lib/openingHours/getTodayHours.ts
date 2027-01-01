import { getBerlinDay } from './berlinTime.js';
import type { OpeningHours } from './getOpenStatus.js';

/** The hours of the day it is in Berlin, as they are stored; null when that day isn't listed. */
export const getTodayHours = (openingHours: OpeningHours | null | undefined, now: Date) => {
  const today = getBerlinDay(now);
  return openingHours?.find(({ day }) => day === today)?.hours ?? null;
};
