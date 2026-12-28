import { type OpeningHour } from 'shared/generated/graphql';

export const CLOSED_TODAY = 'Closed today';

const getBerlinDay = (date: Date) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', weekday: 'long' }).format(date);

/** What a card says about today, the day it is in Berlin at `now`; null when today's hours aren't known. */
export const getTodayHoursText = (
  openingHours: Array<Pick<OpeningHour, 'day' | 'hours'>> | null | undefined,
  now: Date,
) => {
  const today = getBerlinDay(now);
  const hours = openingHours?.find(({ day }) => day === today)?.hours;
  if (!hours) return null;
  if (hours === 'Closed') return CLOSED_TODAY;
  return hours === 'Open 24 hours' ? hours : `Today ${hours}`;
};
