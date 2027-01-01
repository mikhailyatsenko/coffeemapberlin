import { getBerlinMidnight, getWeekDay, toMoment } from './berlinTime.js';
import { isOpenAllDay, parseHours } from './parseHours.js';

export interface OpenStatus {
  /** `closing`: open, but for an hour at most. */
  state: 'open' | 'closing' | 'closed';
  text: string;
}

/** In minutes after midnight of the day it opens; one that runs to midnight or past it closes at 1440 or later. */
interface Period {
  opens: number;
  closes: number;
}

export type OpeningHours = ReadonlyArray<{ day: string; hours: string }>;

const HOUR = 60 * 60_000;
const DAY_MINUTES = 24 * 60;
/** Hours that ran past midnight are over by then, even where we can't read them. */
const NOON = 12 * 60;

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

const getPeriods = (hours: string): Period[] | null => {
  if (isOpenAllDay(hours)) return [{ opens: 0, closes: DAY_MINUTES }];
  return (
    parseHours(hours)?.map((period) => {
      const opens = toMinutes(period.opens);
      const closes = toMinutes(period.closes);
      return { opens, closes: closes > opens ? closes : closes + DAY_MINUTES };
    }) ?? null
  );
};

/** As Google writes it: "7 PM", "8:30 AM". */
const formatTime = (minutes: number) => {
  const hour = Math.floor(minutes / 60) % 24;
  const rest = minutes % 60;
  return `${hour % 12 || 12}${rest ? `:${String(rest).padStart(2, '0')}` : ''} ${hour < 12 ? 'AM' : 'PM'}`;
};

/**
 * Whether a Place is open at a moment, by Berlin's clock, and until when or from when on. Null when its hours aren't
 * known with certainty.
 */
export const getOpenStatus = (openingHours: OpeningHours | null | undefined, now: Date): OpenStatus | null => {
  if (!openingHours?.length) return null;

  const today = getBerlinMidnight(now);
  /** Null for a day whose hours aren't known. */
  const periodsOf = (daysLater: number) => {
    const day = getWeekDay(today, daysLater);
    const hours = openingHours.find((item) => item.day === day)?.hours;
    return hours ? getPeriods(hours) : null;
  };
  const isPast = (daysLater: number, minutes: number) =>
    toMoment(today, daysLater * DAY_MINUTES + minutes) <= now.getTime();

  const periods = periodsOf(0);
  if (!periods) return null;

  const yesterday = periodsOf(-1);
  if (!yesterday && !isPast(0, Math.min(periods[0]?.opens ?? NOON, NOON))) return null;

  const isCurrent = (daysLater: number) => (period: Period) =>
    isPast(daysLater, period.opens) && !isPast(daysLater, period.closes);
  const todays = periods.find(isCurrent(0));
  const current = todays ?? yesterday?.find(isCurrent(-1));

  if (current) {
    let day = todays ? 0 : -1;
    let { closes } = current;
    // Hours that go on at midnight are the same period; those of a second whole day close too late to matter.
    while (closes === DAY_MINUTES && day < 2) {
      const next = periodsOf(day + 1)?.[0];
      if (next?.opens !== 0) break;
      day += 1;
      closes = next.closes;
    }
    const left = toMoment(today, day * DAY_MINUTES + closes) - now.getTime();
    if (left > 24 * HOUR) return { state: 'open', text: 'Open 24 hours' };
    if (left <= HOUR) return { state: 'closing', text: `Closes soon · ${formatTime(closes)}` };
    return { state: 'open', text: `Open now · until ${formatTime(closes)}` };
  }

  for (let day = 0; day <= 7; day += 1) {
    const dayPeriods = periodsOf(day);
    if (!dayPeriods) break;
    const next = dayPeriods.find(({ opens }) => !isPast(day, opens));
    if (next) {
      const dayName = day === 0 ? '' : day === 1 ? 'tomorrow ' : `${getWeekDay(today, day).slice(0, 3)} `;
      return { state: 'closed', text: `Closed · opens ${dayName}${formatTime(next.opens)}` };
    }
  }
  return { state: 'closed', text: 'Closed' };
};

/** Whether a Place is known to be open at a moment. */
export const isOpenAt = (openingHours: OpeningHours | null | undefined, now: Date) => {
  const status = getOpenStatus(openingHours, now);
  return status !== null && status.state !== 'closed';
};
