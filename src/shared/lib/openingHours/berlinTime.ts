import { WEEK_DAYS, type WeekDay } from './getWeeklyHours.js';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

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
export const getBerlinDate = (now: Date) => {
  const clock = toClock(now.getTime());
  return clock - (clock % DAY);
};

/** The day of the week `daysLater` than a date of `getBerlinDate`. */
export const getWeekDay = (date: number, daysLater = 0): WeekDay =>
  WEEK_DAYS[(new Date(date + daysLater * DAY).getUTCDay() + 6) % 7];

/** The day of the week it is in Berlin, whatever the visitor's time zone. */
export const getBerlinDay = (now: Date) => getWeekDay(getBerlinDate(now));

/**
 * The moment Berlin's clock shows so many minutes after midnight of a date. A time the clock shows twice, in autumn,
 * is the first of the two; one it skips, in spring, is as long after midnight as it would have been.
 */
export const toMoment = (date: number, minutes: number) => {
  const clock = date + minutes * MINUTE;
  const inSummerTime = clock - 120 * MINUTE;
  return toClock(inSummerTime) === clock ? inSummerTime : clock - 60 * MINUTE;
};
