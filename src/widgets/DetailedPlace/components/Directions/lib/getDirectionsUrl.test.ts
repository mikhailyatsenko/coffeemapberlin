import { describe, expect, it } from 'vitest';
import { getDirectionsUrl } from './getDirectionsUrl';

const PLACE = { name: 'Q & A’s', address: 'Teststr. 1, 10999', coordinates: [13.4, 52.5] };

const paramsOf = (url: string) => Object.fromEntries(new URL(url).searchParams);

describe('getDirectionsUrl', () => {
  it('leads to the Place by its Google id, with its name and address in words', () => {
    const url = getDirectionsUrl({ ...PLACE, googleId: 'ChIJ1' });

    expect(url).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&/);
    expect(paramsOf(url)).toEqual({
      api: '1',
      destination: 'Q & A’s, Teststr. 1, 10999',
      destination_place_id: 'ChIJ1',
    });
  });

  it('leads to the coordinates, latitude first, without a Google id', () => {
    expect(paramsOf(getDirectionsUrl({ ...PLACE, googleId: null }))).toEqual({ api: '1', destination: '52.5,13.4' });
  });
});
