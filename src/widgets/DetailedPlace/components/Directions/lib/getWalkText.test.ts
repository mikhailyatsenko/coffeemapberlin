import { describe, expect, it } from 'vitest';
import { getWalkText } from './getWalkText';

const PLACE = [13.4, 52.5];
/** Due south of the Place; a degree of latitude is 111,195 m. */
const metresAway = (metres: number) => [13.4, 52.5 - metres / 111_195];

describe('getWalkText', () => {
  it.each([
    // The straight line, then what the way of 1.3 times that takes at 80 m a minute.
    [0, 'About 1 min on foot · 10 m'],
    [731, 'About 12 min on foot · 950 m'],
    [2010, 'About 33 min on foot · 2.6 km'],
    [3631, 'About 59 min on foot · 4.7 km'],
    [3692, 'About 1 h on foot · 4.8 km'],
    [5846, 'About 1 h 35 min on foot · 7.6 km'],
    [7385, 'About 2 h on foot · 9.6 km'],
    [254_100, 'About 68 h 49 min on foot · 330 km'],
  ])('says of %d m in a straight line "%s"', (metres, text) => {
    expect(getWalkText(metresAway(metres), PLACE)).toBe(text);
  });
});
