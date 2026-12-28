import { describe, expect, it } from 'vitest';
import { parseHours } from './parseHours';

describe('parseHours', () => {
  // Texts the API returns. Most separate the numbers with narrow and thin spaces, as Google does.
  it.each([
    ['8 AM to 6 PM', [['08:00', '18:00']]],
    ['8\u202fAM to 6\u202fPM', [['08:00', '18:00']]],
    ['7:30 AM to 5 PM', [['07:30', '17:00']]],
    ['1 to 6 PM', [['13:00', '18:00']]],
    ['12 to 7 PM', [['12:00', '19:00']]],
    ['1:12 to 4:10 PM', [['13:12', '16:10']]],
    ['9 AM to 12 AM', [['09:00', '00:00']]],
    ['8 AM to 1 AM', [['08:00', '01:00']]],
    ['11 AM to 12 am', [['11:00', '00:00']]],
    ['5 PM to 12 AM', [['17:00', '00:00']]],
    [
      '9 AM to 12 PM, 1 to 6 PM',
      [
        ['09:00', '12:00'],
        ['13:00', '18:00'],
      ],
    ],
    [
      '9:30 AM to 6 PM, 7 PM to 12 AM',
      [
        ['09:30', '18:00'],
        ['19:00', '00:00'],
      ],
    ],
    ['Open 24 hours', [['00:00', '23:59']]],
    ['Closed', []],
  ])('reads "%s"', (text, expected) => {
    expect(parseHours(text)).toEqual(expected.map(([opens, closes]) => ({ opens, closes })));
  });

  it.each([
    '',
    'By appointment',
    '8 to 6',
    '8 AM to 6',
    '08:00 to 18:00',
    '13 AM to 6 PM',
    '0 AM to 6 PM',
    '8:75 AM to 6 PM',
    '11 to 2 PM',
    '8 AM to 8 AM',
    '8 AM to 6 PM, by appointment',
    '1 to 6 PM, 9 AM to 12 PM',
    '9 AM to 5 PM, 4 to 6 PM',
    '9 PM to 2 AM, 11 PM to 3 AM',
  ])('is not certain about "%s"', (text) => {
    expect(parseHours(text)).toBeNull();
  });
});
