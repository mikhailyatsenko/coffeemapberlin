import { describe, expect, it } from 'vitest';
import { getMapPath, parseMapParams, withMapParams } from './mapAddress';

const parse = (search: string) => parseMapParams(new URLSearchParams(search));
const NOTHING = { minRating: 0, neighborhood: [], selectedFeatureIds: [], searchQuery: '' };

describe('parseMapParams', () => {
  it('reads Search and every Filter', () => {
    expect(
      parse('?q=five+elephant&neighborhood=Mitte&neighborhood=Tempelhof-Sch%C3%B6neberg&rating=4.5&features=wifi'),
    ).toEqual({
      minRating: 4.5,
      neighborhood: ['Mitte', 'Tempelhof-Schöneberg'],
      selectedFeatureIds: ['wifi'],
      searchQuery: 'five elephant',
    });
  });

  it('finds nothing applied without parameters, and in parameters of others', () => {
    expect(parse('')).toEqual(NOTHING);
    expect(parse('?utm_source=newsletter&fbclid=1')).toEqual(NOTHING);
  });

  it.each(['abc', '', '0', '-4', '4.2', '6', '1e9', 'NaN', 'Infinity'])(
    'drops the rating "%s", which the panel doesn’t offer',
    (rating) => {
      expect(parse(`?rating=${rating}`)).toEqual(NOTHING);
    },
  );

  it('drops empty and repeated values', () => {
    expect(parse('?q=+&neighborhood=&neighborhood=Mitte&neighborhood=Mitte&features=+&features=wifi')).toEqual({
      ...NOTHING,
      neighborhood: ['Mitte'],
      selectedFeatureIds: ['wifi'],
    });
  });

  it('survives a broken encoding', () => {
    expect(() => parse('?q=%E0%A4%A&neighborhood=%')).not.toThrow();
  });
});

describe('getMapPath', () => {
  it('is the bare main page when nothing is applied', () => {
    expect(getMapPath({})).toBe('/');
    expect(getMapPath({ ...NOTHING, searchQuery: '  ' })).toBe('/');
  });

  it('writes the same address whatever order the values were chosen in', () => {
    const address = '/?q=bon&neighborhood=Mitte&neighborhood=Pankow&rating=4&features=dogsAllowed&features=wifi';
    expect(
      getMapPath({
        selectedFeatureIds: ['wifi', 'dogsAllowed'],
        minRating: 4,
        neighborhood: ['Pankow', 'Mitte'],
        searchQuery: 'bon',
      }),
    ).toBe(address);
  });
});

describe('withMapParams', () => {
  it('replaces its own parameters and leaves the others alone', () => {
    const params = withMapParams(new URLSearchParams('utm_source=a&rating=4&q=bon&neighborhood=Mitte'), {
      ...NOTHING,
      neighborhood: ['Pankow'],
    });
    expect(params.toString()).toBe('utm_source=a&neighborhood=Pankow');
  });
});
