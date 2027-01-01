import { describe, expect, it } from 'vitest';
import { formatDistance, getDistance } from './distance';

describe('getDistance', () => {
  it('is the straight line in metres', () => {
    // Brandenburg Gate to the TV Tower, and Berlin to Hamburg, as maps measure them.
    expect(getDistance([13.3777, 52.5163], [13.4094, 52.5208])).toBeGreaterThan(2150);
    expect(getDistance([13.3777, 52.5163], [13.4094, 52.5208])).toBeLessThan(2250);
    expect(getDistance([13.405, 52.52], [9.9937, 53.5511]) / 1000).toBeCloseTo(255, -1);
  });

  it('is nothing to the same point', () => {
    expect(getDistance([13.4, 52.5], [13.4, 52.5])).toBe(0);
  });
});

describe('formatDistance', () => {
  it.each([
    [0, '10 m'],
    [4, '10 m'],
    [14, '10 m'],
    [447, '450 m'],
    [994, '990 m'],
    [996, '1.0 km'],
    [1240, '1.2 km'],
    [9940, '9.9 km'],
    [9960, '10 km'],
    [12_400, '12 km'],
  ])('says %d metres as "%s"', (metres, text) => {
    expect(formatDistance(metres)).toBe(text);
  });
});
