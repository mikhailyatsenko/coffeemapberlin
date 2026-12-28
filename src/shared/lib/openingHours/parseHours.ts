export interface OpenPeriod {
  /** Both as "HH:MM", 24 hours. A period that ends the next day closes at an earlier time than it opens. */
  opens: string;
  closes: string;
}

const PERIOD = /^(\d{1,2})(?::(\d{2}))?(?: (AM|PM))? to (\d{1,2})(?::(\d{2}))? (AM|PM)$/i;

const ALL_DAY: OpenPeriod = { opens: '00:00', closes: '23:59' };

/** "HH:MM", which also sorts by time; null for a time no clock shows. */
const toTime = (hour: string, minutes = '00', half: string) => {
  if (+hour < 1 || +hour > 12 || +minutes > 59) return null;
  const hour24 = (+hour % 12) + (half.toUpperCase() === 'PM' ? 12 : 0);
  return `${String(hour24).padStart(2, '0')}:${minutes}`;
};

const parsePeriod = (text: string): OpenPeriod | null => {
  const match = PERIOD.exec(text);
  if (!match) return null;

  const [, openHour, openMinutes, openHalf, closeHour, closeMinutes, closeHalf] = match;
  // "1 to 6 PM": both in the same half of the day.
  const opens = toTime(openHour, openMinutes, openHalf ?? closeHalf);
  const closes = toTime(closeHour, closeMinutes, closeHalf);
  if (!opens || !closes || opens === closes) return null;
  // "11 to 2 PM" would then open at 11 PM, which nobody means.
  if (!openHalf && opens > closes) return null;
  return { opens, closes };
};

/**
 * A day's hours as Google writes them, such as "9 AM to 12 PM, 1 to 6 PM". No periods: closed all day.
 * Null when the text can't be read with certainty.
 */
export const parseHours = (hours: string): OpenPeriod[] | null => {
  // Google puts narrow and thin spaces between numbers and words.
  const text = hours.replace(/\s+/g, ' ').trim();
  if (text === 'Closed') return [];
  if (text === 'Open 24 hours') return [ALL_DAY];

  const periods: OpenPeriod[] = [];
  for (const part of text.split(', ')) {
    const period = parsePeriod(part);
    const previous: OpenPeriod | undefined = periods[periods.length - 1];
    // Each period starts after the one before it ends, so only the last can run past midnight.
    const isInOrder = !previous || (previous.opens < previous.closes && period && previous.closes < period.opens);
    if (!period || !isInOrder) return null;
    periods.push(period);
  }
  return periods;
};
