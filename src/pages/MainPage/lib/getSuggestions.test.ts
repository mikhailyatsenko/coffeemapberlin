import { describe, expect, it } from 'vitest';
import { getSuggestions } from './getSuggestions';

const TOTALS = ['mitte', 'kreuzberg', 'neukoelln', 'schoeneberg', 'prenzlauer-berg'].flatMap((id) =>
  ['work', 'breakfastBrunch', 'dogFriendly'].map((theme) => ({ ortsteil: { id }, theme, total: 20 })),
);
const NEIGHBORHOODS = ['Mitte', 'Friedrichshain-Kreuzberg', 'Neukölln', 'Tempelhof-Schöneberg', 'Pankow', 'Spandau'];

const suggest = (query: string, { totals = TOTALS, appliedNeighborhoods = [] as string[] } = {}) =>
  getSuggestions({ query, neighborhoods: NEIGHBORHOODS, appliedNeighborhoods, totals }).map(({ label }) => label);

describe('getSuggestions', () => {
  it('suggests from the second letter', () => {
    expect(suggest('m')).toEqual([]);
    expect(suggest(' m ')).toEqual([]);
    expect(suggest('mi')[0]).toBe('Neighborhood: Mitte');
  });

  it('suggests the whole Neighborhood by its part, then Collections, three in all', () => {
    expect(suggest('Kreuzberg')).toEqual([
      'Neighborhood: Friedrichshain-Kreuzberg',
      'Laptop-friendly cafes in Kreuzberg',
      'Breakfast & brunch in Kreuzberg',
    ]);
  });

  it('knows the other spellings', () => {
    expect(suggest('neukoelln')[0]).toBe('Neighborhood: Neukölln');
    expect(suggest('schone')[0]).toBe('Neighborhood: Tempelhof-Schöneberg');
  });

  it('suggests a Collection by its theme, also with words around it', () => {
    expect(suggest('dog kreuzberg')).toEqual(['Dog-friendly cafes in Kreuzberg']);
    expect(suggest('laptop friendly cafes in prenzlauer berg')).toEqual(['Laptop-friendly cafes in Prenzlauer Berg']);
    expect(suggest('work mitte')).toEqual(['Laptop-friendly cafes in Mitte']);
  });

  it('suggests nothing for words that say neither where nor what, or for the middle of a word', () => {
    expect(suggest('cafe')).toEqual([]);
    expect(suggest('in')).toEqual([]);
    expect(suggest('ndau')).toEqual([]);
    expect(suggest(',,')).toEqual([]);
    expect(suggest('kreuzberg zzz')).toEqual([]);
  });

  it('suggests no Collection without its count or with too few Places', () => {
    expect(suggest('mitte', { totals: [] })).toEqual(['Neighborhood: Mitte']);
    expect(suggest('mitte', { totals: [{ ortsteil: { id: 'mitte' }, theme: 'work', total: 1 }] })).toEqual([
      'Neighborhood: Mitte',
    ]);
  });

  it('leaves out the Neighborhood that is the applied one, but not one of several', () => {
    expect(suggest('mitte', { totals: [], appliedNeighborhoods: ['Mitte'] })).toEqual([]);
    expect(suggest('mitte', { totals: [], appliedNeighborhoods: ['Mitte', 'Pankow'] })).toEqual([
      'Neighborhood: Mitte',
    ]);
  });
});
