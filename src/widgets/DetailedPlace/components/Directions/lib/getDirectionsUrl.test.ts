import { describe, expect, it } from 'vitest';
import { getAppleMapsUrl, getGoogleMapsUrl } from './getDirectionsUrl';

const PLACE = { name: "Q & A's", address: 'Teststr. 1, 10999', coordinates: [13.4, 52.5] };

const paramsOf = (url: string) => Object.fromEntries(new URL(url).searchParams);

describe('getGoogleMapsUrl', () => {
  it('leads to the Place by its Google id, with its name and address in words', () => {
    const url = getGoogleMapsUrl({ ...PLACE, googleId: 'ChIJ1' });

    expect(url).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&/);
    expect(paramsOf(url)).toEqual({
      api: '1',
      destination: "Q & A's, Teststr. 1, 10999",
      destination_place_id: 'ChIJ1',
      travelmode: 'walking',
    });
  });

  it('leads to the coordinates, latitude first, without a Google id', () => {
    expect(paramsOf(getGoogleMapsUrl({ ...PLACE, googleId: null }))).toEqual({
      api: '1',
      destination: '52.5,13.4',
      travelmode: 'walking',
    });
  });
});

describe('getAppleMapsUrl', () => {
  it('leads on foot to the coordinates, latitude first, under the name of the Place', () => {
    const url = getAppleMapsUrl(PLACE);

    expect(url).toMatch(/^https:\/\/maps\.apple\.com\/\?/);
    expect(paramsOf(url)).toEqual({ daddr: '52.5,13.4', q: "Q & A's", dirflg: 'w' });
  });
});
