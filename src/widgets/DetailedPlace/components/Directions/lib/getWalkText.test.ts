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
    [5470, 'About 89 min on foot · 7.1 km'],
    [5540, '7.2 km'],
    [254_000, '330 km'],
  ])('says of %d m in a straight line "%s"', (metres, text) => {
    expect(getWalkText(metresAway(metres), PLACE)).toBe(text);
  });
});
