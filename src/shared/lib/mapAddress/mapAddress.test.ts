import { describe, expect, it } from 'vitest';
import { getAppliedValues, getMapPath, parseMapParams, withMapParams } from './mapAddress';

const parse = (search: string) => parseMapParams(new URLSearchParams(search));
const NOTHING = {
  openNow: false,
  minRating: 0,
  neighborhood: [],
  selectedFeatureIds: [],
  area: null,
  searchQuery: '',
  nearMe: false,
  placeId: null,
};

describe('parseMapParams', () => {
  it('reads Search and every Filter', () => {
    expect(
      parse(
        '?q=five+elephant&open=now&neighborhood=Mitte&neighborhood=Tempelhof-Sch%C3%B6neberg&rating=4.5&features=wifi',
      ),
    ).toEqual({
      openNow: true,
      minRating: 4.5,
      neighborhood: ['Mitte', 'Tempelhof-Schöneberg'],
      selectedFeatureIds: ['wifi'],
      area: null,
      searchQuery: 'five elephant',
      nearMe: false,
      placeId: null,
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

  it.each(['', 'yes', 'NOW', 'true', 'later'])('ignores "open=%s"', (open) => {
    expect(parse(`?open=${open}`)).toEqual(NOTHING);
  });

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

describe('Near me', () => {
  it('is an order in the address, beside Filters and Search', () => {
    expect(parse('?sort=near')).toEqual({ ...NOTHING, nearMe: true });
    expect(getMapPath({ nearMe: true, searchQuery: 'bon', minRating: 4 })).toBe('/?q=bon&rating=4&sort=near');
    expect(withMapParams(new URLSearchParams('utm_source=a&sort=near'), NOTHING).toString()).toBe('utm_source=a');
  });

  it.each(['', 'NEAR', 'rating', '52.52,13.40'])('ignores "sort=%s"', (sort) => {
    expect(parse(`?sort=${sort}`)).toEqual(NOTHING);
  });
});

describe('an area', () => {
  const ADDRESS = '/?q=a,b&rating=4&area=13.3000,52.4000,13.5001,52.6000&sort=near';
  const area = [13.3, 52.4, 13.5001, 52.6] as const;

  it('is a Filter in the address, with four decimals', () => {
    expect(getMapPath({ area, nearMe: true, minRating: 4, searchQuery: 'a,b' })).toBe(ADDRESS);
    expect(parse(ADDRESS.slice(1))).toEqual({ ...NOTHING, area, nearMe: true, minRating: 4, searchQuery: 'a,b' });
    expect(parse('?area=13.3000%2C52.4000%2C13.5001%2C52.6000')).toEqual({ ...NOTHING, area });
  });

  it('is ignored when it can’t be one', () => {
    expect(parse('?area=13.5,52.4,13.3,52.6')).toEqual(NOTHING);
  });

  it('is an applied value, which goes by itself', () => {
    const [value] = getAppliedValues({ ...NOTHING, area, minRating: 4 }, new Map());
    expect(value).toMatchObject({ label: 'In this area', name: 'in this area' });
    expect(getMapPath(value.without)).toBe('/?rating=4');
  });
});

describe('one Place', () => {
  it('has an address of its own, and wins over Filters and Search in it', () => {
    expect(getMapPath({ placeId: '5f1' })).toBe('/?place=5f1');
    expect(parse('?place=5f1')).toEqual({ ...NOTHING, placeId: '5f1' });
    expect(parse('?q=bon&place=5f1&rating=4&neighborhood=Mitte')).toEqual({ ...NOTHING, placeId: '5f1' });
    expect(getMapPath({ placeId: '5f1', minRating: 4, searchQuery: 'bon' })).toBe('/?place=5f1');
  });

  it('is nothing without an id', () => {
    expect(parse('?place=&rating=4')).toEqual({ ...NOTHING, minRating: 4 });
  });

  it('leaves the address with new Filters', () => {
    const params = new URLSearchParams('?utm_source=x&place=5f1');
    expect(withMapParams(params, { ...NOTHING, minRating: 4 }).toString()).toBe('utm_source=x&rating=4');
  });
});

describe('getMapPath', () => {
  it('is the bare main page when nothing is applied', () => {
    expect(getMapPath({})).toBe('/');
    expect(getMapPath({ ...NOTHING, searchQuery: '  ' })).toBe('/');
  });

  it('writes the same address whatever order the values were chosen in', () => {
    const address =
      '/?q=bon&open=now&neighborhood=Mitte&neighborhood=Pankow&rating=4&features=dogsAllowed&features=wifi';
    expect(
      getMapPath({
        selectedFeatureIds: ['wifi', 'dogsAllowed'],
        openNow: true,
        minRating: 4,
        neighborhood: ['Pankow', 'Mitte'],
        searchQuery: 'bon',
      }),
    ).toBe(address);
  });
});

describe('withMapParams', () => {
  it('replaces its own parameters and leaves the others alone', () => {
    const params = withMapParams(new URLSearchParams('utm_source=a&open=now&rating=4&q=bon&neighborhood=Mitte'), {
      ...NOTHING,
      neighborhood: ['Pankow'],
    });
    expect(params.toString()).toBe('utm_source=a&neighborhood=Pankow');
  });
});

describe('getAppliedValues', () => {
  const filters = {
    openNow: false,
    minRating: 4.5,
    neighborhood: ['Mitte', 'Pankow'],
    selectedFeatureIds: ['wifi', 'dogsAllowed'],
    area: null,
  };

  it('names every value and holds the Filters without it', () => {
    const labels = new Map([
      ['wifi', 'Wi-Fi'],
      ['dogsAllowed', 'Dogs allowed'],
    ]);
    const applied = getAppliedValues(filters, labels);

    expect(applied.map(({ label, name }) => [label, name])).toEqual([
      ['Mitte', 'Mitte'],
      ['Pankow', 'Pankow'],
      ['4.5+', 'rating 4.5+'],
      ['Wi-Fi', 'Wi-Fi'],
      ['Dogs allowed', 'Dogs allowed'],
    ]);
    expect(applied.map(({ without }) => getMapPath(without))).toEqual([
      '/?neighborhood=Pankow&rating=4.5&features=dogsAllowed&features=wifi',
      '/?neighborhood=Mitte&rating=4.5&features=dogsAllowed&features=wifi',
      '/?neighborhood=Mitte&neighborhood=Pankow&features=dogsAllowed&features=wifi',
      '/?neighborhood=Mitte&neighborhood=Pankow&rating=4.5&features=dogsAllowed',
      '/?neighborhood=Mitte&neighborhood=Pankow&rating=4.5&features=wifi',
    ]);
  });

  it('names being open now and holds the other Filters without it', () => {
    const [open] = getAppliedValues({ ...NOTHING, openNow: true, minRating: 4 }, new Map());
    expect(open).toMatchObject({ label: 'Open now', name: 'open now' });
    expect(getMapPath(open.without)).toBe('/?rating=4');
  });

  it('never shows the id of a Feature whose name isn’t known', () => {
    const [feature] = getAppliedValues({ ...NOTHING, selectedFeatureIds: ['wifi'] }, new Map());
    expect(feature).toMatchObject({ label: 'Feature', name: 'a feature' });
  });

  it('is empty without Filters', () => {
    expect(getAppliedValues(NOTHING, new Map())).toEqual([]);
  });
});
