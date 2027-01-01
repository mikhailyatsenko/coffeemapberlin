import { describe, expect, it } from 'vitest';
import { getAreaAround, isInArea, parseArea } from './area';

describe('getAreaAround', () => {
  it('holds every corner of a turned map, rounded outwards', () => {
    expect(
      getAreaAround([
        [13.40001, 52.50009],
        [13.45005, 52.52001],
        [13.42, 52.54321],
        [13.37999, 52.51],
      ]),
    ).toEqual([13.3799, 52.5, 13.4501, 52.5433]);
  });
});

describe('isInArea', () => {
  it('counts the edges in', () => {
    const area = [13.3, 52.4, 13.5, 52.6] as const;
    expect(isInArea([13.3, 52.6], area)).toBe(true);
    expect(isInArea([13.2999, 52.5], area)).toBe(false);
    expect(isInArea([13.4, 52.6001], area)).toBe(false);
  });
});

describe('parseArea', () => {
  it('reads west, south, east, north', () => {
    expect(parseArea('13.3000,52.4000,13.5001,52.6000')).toEqual([13.3, 52.4, 13.5001, 52.6]);
  });

  it.each([
    null,
    '',
    '13.3,52.4,13.5',
    '13.3,52.4,13.5,52.6,1',
    '13.3,52.4,,52.6',
    'a,b,c,d',
    '0x1,52.4,13.5,52.6',
    '13.5,52.4,13.3,52.6',
    '13.3,52.6,13.5,52.4',
    '13.3,52.4,13.3,52.6',
    '9.9,53.4,10.1,53.6',
    '52.4,13.3,52.6,13.5',
  ])('ignores "%s"', (value) => {
    expect(parseArea(value)).toBeNull();
  });
});
