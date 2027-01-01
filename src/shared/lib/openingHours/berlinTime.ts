import { WEEK_DAYS, type WeekDay } from './getWeeklyHours.js';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const BERLIN_CLOCK = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Berlin',
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
});

/** What Berlin's clock and calendar show, as if they were UTC. */
const toClock = (time: number) => {
  const parts = Object.fromEntries(BERLIN_CLOCK.formatToParts(time).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
};

/** Midnight of the day it is in Berlin, on the scale of `toClock`. */
export const getBerlinMidnight = (now: Date) => {
  const clock = toClock(now.getTime());
  return clock - (clock % DAY);
};

/** The day of the week so many days after a midnight of `getBerlinMidnight`. */
export const getWeekDay = (midnight: number, daysLater = 0): WeekDay =>
  WEEK_DAYS[(new Date(midnight + daysLater * DAY).getUTCDay() + 6) % 7];

/** The day of the week it is in Berlin, whatever the visitor's time zone. */
export const getBerlinDay = (now: Date) => getWeekDay(getBerlinMidnight(now));

/**
 * The moment Berlin's clock shows so many minutes after a midnight. A time the clock shows twice, in autumn, is the
 * first of the two; one it skips, in spring, is the moment it skips it.
 */
export const toMoment = (midnight: number, minutes: number) => {
  const clock = midnight + minutes * MINUTE;
  const inSummerTime = clock - 2 * HOUR;
  const inWinterTime = clock - HOUR;
  if (toClock(inSummerTime) === clock) return inSummerTime;
  if (toClock(inWinterTime) === clock) return inWinterTime;
  return inWinterTime - (inWinterTime % HOUR);
};
