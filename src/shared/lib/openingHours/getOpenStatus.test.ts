import { afterEach, describe, expect, it, vi } from 'vitest';
import { getBerlinDay, getOpenStatus, WEEK_DAYS } from '.';

/** The same hours every day, except the days named. */
const week = (everyDay: string, others: Record<string, string | undefined> = {}) =>
  WEEK_DAYS.flatMap((day) => {
    const hours = day in others ? others[day] : everyDay;
    return hours === undefined ? [] : [{ day, hours }];
  });

/** The status at a moment in Berlin; 4 January 2027 is a Monday. */
const at = (hours: ReturnType<typeof week> | null, moment: string) => {
  const status = getOpenStatus(hours, new Date(moment));
  return status && [status.state, status.text];
};
const winter = (day: number, time: string) => `2027-01-0${day}T${time}:00+01:00`;
const MONDAY = 4;
const TUESDAY = 5;
const FRIDAY = 8;
const SATURDAY = 9;

describe.each(['Europe/Berlin', 'America/Los_Angeles', 'Pacific/Auckland'])('getOpenStatus, seen from %s', (zone) => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ['07:59', 'closed', 'Closed · opens 8 AM'],
    ['08:00', 'open', 'Open now · until 7:30 PM'],
    ['18:29', 'open', 'Open now · until 7:30 PM'],
    ['18:30', 'closing', 'Closes soon · 7:30 PM'],
    ['19:29', 'closing', 'Closes soon · 7:30 PM'],
    ['19:30', 'closed', 'Closed · opens tomorrow 8 AM'],
    ['23:59', 'closed', 'Closed · opens tomorrow 8 AM'],
  ])('follows the day: at %s it is %s, "%s"', (time, state, text) => {
    vi.stubEnv('TZ', zone);
    expect(at(week('8 AM to 7:30 PM'), winter(MONDAY, time))).toEqual([state, text]);
  });
});

describe('getOpenStatus', () => {
  it.each([
    ['11:59', 'Closes soon · 12 PM'],
    ['12:00', 'Closed · opens 2 PM'],
    ['13:59', 'Closed · opens 2 PM'],
    ['14:00', 'Open now · until 6 PM'],
    ['18:00', 'Closed · opens tomorrow 8 AM'],
  ])('is closed in a break: at %s "%s"', (time, text) => {
    expect(at(week('8 AM to 12 PM, 2 to 6 PM'), winter(MONDAY, time))?.[1]).toBe(text);
  });

  it.each([
    ['on the day off', TUESDAY, '12:00', 'Closed · opens tomorrow 9 AM'],
    ['before it', MONDAY, '20:00', 'Closed · opens Wed 9 AM'],
  ])('names the next opening %s', (_, day, time, text) => {
    expect(at(week('9 AM to 5 PM', { Tuesday: 'Closed' }), winter(day, time))?.[1]).toBe(text);
  });

  it('names the same day of the next week when it opens on one day only', () => {
    expect(at(week('Closed', { Monday: '9 AM to 5 PM' }), winter(MONDAY, '18:00'))?.[1]).toBe(
      'Closed · opens Mon 9 AM',
    );
  });

  it('is just closed when it never opens', () => {
    expect(at(week('Closed'), winter(MONDAY, '12:00'))).toEqual(['closed', 'Closed']);
  });

  it.each([
    [FRIDAY, '23:30', 'Open now · until 2 AM'],
    [SATURDAY, '00:59', 'Open now · until 2 AM'],
    [SATURDAY, '01:00', 'Closes soon · 2 AM'],
    [SATURDAY, '02:00', 'Closed · opens Mon 5 PM'],
  ])('keeps the period of yesterday past midnight: on the %sth at %s "%s"', (day, time, text) => {
    const hours = week('5 PM to 2 AM', { Saturday: 'Closed', Sunday: 'Closed' });
    expect(at(hours, winter(day, time))?.[1]).toBe(text);
  });

  it('closes at midnight', () => {
    expect(at(week('9 AM to 12 AM'), winter(MONDAY, '22:00'))?.[1]).toBe('Open now · until 12 AM');
    expect(at(week('9 AM to 12 AM'), winter(TUESDAY, '00:00'))?.[1]).toBe('Closed · opens 9 AM');
  });

  describe('of a Place open round the clock', () => {
    it.each(['00:00', '12:00', '23:59'])('never closes: at %s', (time) => {
      expect(at(week('Open\u202f24 hours'), winter(MONDAY, time))).toEqual(['open', 'Open 24 hours']);
    });

    it('closes at midnight before a day with other hours', () => {
      const hours = week('9 AM to 5 PM', { Monday: 'Open 24 hours' });
      expect(at(hours, winter(MONDAY, '12:00'))?.[1]).toBe('Open now · until 12 AM');
      expect(at(hours, winter(MONDAY, '23:30'))?.[1]).toBe('Closes soon · 12 AM');
      expect(at(hours, winter(TUESDAY, '00:00'))?.[1]).toBe('Closed · opens 9 AM');
    });

    it('goes on into the next day when that one starts at midnight', () => {
      const hours = week('9 AM to 5 PM', { Monday: 'Open 24 hours', Tuesday: '12 AM to 3 PM' });
      expect(at(hours, winter(MONDAY, '23:30'))?.[1]).toBe('Open now · until 3 PM');
    });
  });

  describe('without certain hours', () => {
    it.each([
      ['no hours', null],
      ['no days', []],
      ['a day missing', week('9 AM to 5 PM', { Monday: undefined })],
      ['a day that says something else', week('9 AM to 5 PM', { Monday: 'By appointment' })],
    ])('is unknown: %s', (_, hours) => {
      expect(at(hours, winter(MONDAY, '12:00'))).toBeNull();
    });

    it('is unknown while an unreadable yesterday could still run, and known from the first opening on', () => {
      const hours = week('9 AM to 5 PM', { Sunday: 'By appointment' });
      expect(at(hours, winter(MONDAY, '01:00'))).toBeNull();
      expect(at(hours, winter(MONDAY, '09:00'))?.[1]).toBe('Open now · until 5 PM');
      expect(at(hours, winter(MONDAY, '20:00'))?.[1]).toBe('Closed · opens tomorrow 9 AM');
    });

    it('takes an unreadable yesterday for over by noon', () => {
      const hours = week('5 to 11 PM', { Sunday: 'By appointment' });
      expect(at(hours, winter(MONDAY, '11:59'))).toBeNull();
      expect(at(hours, winter(MONDAY, '12:00'))?.[1]).toBe('Closed · opens 5 PM');
    });

    it('names no opening beyond an unknown day', () => {
      const hours = week('9 AM to 5 PM', { Tuesday: 'By appointment' });
      expect(at(hours, winter(MONDAY, '20:00'))).toEqual(['closed', 'Closed']);
    });
  });

  // In 2027 the clock goes from 2 to 3 AM on Sunday 28 March, and from 3 back to 2 AM on Sunday 31 October.
  describe('when the clock changes', () => {
    it.each([
      ['2027-03-28T00:30:00+01:00', 'Open now · until 3 AM'],
      ['2027-03-28T01:00:00+01:00', 'Closes soon · 3 AM'], // two hours by the clock, one in truth
      ['2027-03-28T03:00:00+02:00', 'Closed · opens 5 PM'],
      ['2027-03-28T17:00:00+02:00', 'Open now · until 3 AM'],
    ])('in spring: at %s "%s"', (moment, text) => {
      expect(at(week('5 PM to 3 AM'), moment)?.[1]).toBe(text);
    });

    it.each([
      ['2027-03-28T01:59:00+01:00', 'Closes soon · 2:30 AM'],
      ['2027-03-28T03:00:00+02:00', 'Closed · opens 5 PM'],
    ])('in spring, when it closes at a time the clock skips: at %s "%s"', (moment, text) => {
      expect(at(week('5 PM to 2:30 AM'), moment)?.[1]).toBe(text);
    });

    it.each([
      ['2027-10-31T02:15:00+02:00', 'Closes soon · 2:30 AM'],
      ['2027-10-31T02:30:00+02:00', 'Closed · opens 5 PM'],
      ['2027-10-31T02:15:00+01:00', 'Closed · opens 5 PM'], // the hour comes twice, the Place doesn't open again
      ['2027-10-31T17:00:00+01:00', 'Open now · until 2:30 AM'],
    ])('in autumn: at %s "%s"', (moment, text) => {
      expect(at(week('5 PM to 2:30 AM'), moment)?.[1]).toBe(text);
    });
  });
});

describe('getBerlinDay', () => {
  it.each([
    ['2027-01-04T22:59:00Z', 'Monday'],
    ['2027-01-04T23:00:00Z', 'Tuesday'],
    ['2027-07-05T21:59:00Z', 'Monday'],
    ['2027-07-05T22:00:00Z', 'Tuesday'],
  ])('at %s is %s', (moment, day) => {
    expect(getBerlinDay(new Date(moment))).toBe(day);
  });
});
