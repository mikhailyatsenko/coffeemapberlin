import { describe, expect, it } from 'vitest';
import { searchPlaces } from './searchPlaces';

const makePlace = (name: string, address = '', neighborhood: string | null = null) => ({
  properties: { name, address, neighborhood },
});

const PLACES = [
  makePlace('Isla', 'Hermannstraße 37, 12049', 'Neukölln'),
  makePlace('Bonanza Coffee Heroes', 'Oderberger Str. 35, 10435', 'Pankow'),
  makePlace('Concierge Coffee', 'Paul-Lincke-Ufer 39, 10999', 'Friedrichshain-Kreuzberg'),
  makePlace('Röststätte Berlin', 'Ackerstraße 173, 10115', 'Mitte'),
  makePlace('Café Oranien', 'Oranienstraße 14, 10999', 'Friedrichshain-Kreuzberg'),
  makePlace('Bonanza Kreuzberg', 'Adalbertstraße 70, 10999', 'Friedrichshain-Kreuzberg'),
  makePlace('Café Schoeneweile', 'Reinbeckstraße 9, 12459'),
  makePlace('Strudel & Co', 'Neue Promenade 5, 10178', 'Mitte'),
];

const find = (query: string) => searchPlaces(PLACES, query).map(({ properties }) => properties.name);

describe('searchPlaces', () => {
  it('returns the same array when there is nothing to look for', () => {
    expect(searchPlaces(PLACES, '')).toBe(PLACES);
    expect(searchPlaces(PLACES, '  ')).toBe(PLACES);
  });

  it('finds by the name whatever the case and diacritics', () => {
    expect(find('ISLA')).toEqual(['Isla']);
    expect(find('rost')).toEqual(['Röststätte Berlin']);
    expect(find('cafe oran')).toEqual(['Café Oranien']);
    expect(find('zzz')).toEqual([]);
    expect(find(',')).toEqual([]);
  });

  it('finds by the postcode, and by the Neighborhood with matches in the name first', () => {
    expect(find('10435')).toEqual(['Bonanza Coffee Heroes']);
    expect(find('Kreuzberg')).toEqual(['Bonanza Kreuzberg', 'Concierge Coffee', 'Café Oranien']);
  });

  it('needs every word, in any of the fields', () => {
    expect(find('bonanza 10999')).toEqual(['Bonanza Kreuzberg']);
    expect(find('coffee pankow')).toEqual(['Bonanza Coffee Heroes']);
    expect(find('isla mitte')).toEqual([]);
  });

  it('finds an address as it is pasted', () => {
    expect(find('Oranienstraße, 10999')).toEqual(['Café Oranien']);
    expect(find('Oderberger Str. 35, 10435')).toEqual(['Bonanza Coffee Heroes']);
  });

  it.each(['Oderberger Str.', 'oderberger strasse', 'Oderberger Straße', 'oderberger stra', 'Oderberger Str.35'])(
    'takes the spellings of a street for the same: %s',
    (query) => {
      expect(find(query)).toEqual(['Bonanza Coffee Heroes']);
    },
  );

  it.each(['Hermannstr', 'hermannstr.', 'HERMANNSTRASSE', 'hermannstr.37'])('also in one word: %s', (query) => {
    expect(find(query)).toEqual(['Isla']);
  });

  it('doesn’t take the beginning of another word for a street', () => {
    expect(find('strud')).toEqual(['Strudel & Co']);
  });

  it('takes ue, oe and ae for ü, ö and ä, either way', () => {
    expect(find('Neukoelln')).toEqual(['Isla']);
    expect(find('neukolln')).toEqual(['Isla']);
    expect(find('Neukölln')).toEqual(['Isla']);
    expect(find('roeststaette')).toEqual(['Röststätte Berlin']);
    expect(find('schöneweile')).toEqual(['Café Schoeneweile']);
    expect(find('neue')).toEqual(['Strudel & Co']);
  });
});
