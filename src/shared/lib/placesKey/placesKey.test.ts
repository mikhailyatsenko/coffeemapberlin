import { describe, expect, it } from 'vitest';
import { keepsMap } from './placesKey';

const A = 'area=13.3000,52.4000,13.5000,52.6000';
const B = 'area=13.1000,52.4000,13.2000,52.6000';

describe('keepsMap', () => {
  it.each([
    ['an area is turned on', '/', `/?${A}`],
    ['an area is turned off', `/?${A}`, '/'],
    ['an area is replaced by another', `/?${A}`, `/?${B}`],
    ['an area is turned on beside Filters', '/?rating=4', `/?rating=4&${A}`],
    ['an area is turned off beside Filters', `/?rating=4&${A}`, '/?rating=4'],
    ['a Filter narrows within an area', `/?${A}`, `/?rating=4&${A}`],
    ['Search narrows within an area', `/?rating=4&${A}`, `/?q=bon&rating=4&${A}`],
    ['a Filter goes and the area stays', `/?open=now&${A}`, `/?${A}`],
    ['an area is turned on beside Near me', '/ near 1', `/?${A} near 1`],
    ['Near me goes', '/?rating=4 near 2', '/?rating=4'],
    ['Near me and an area go together', `/?${A} near 1`, '/'],
    ['Near me goes and the area before it returns', '/ near 1', `/?${A}`],
  ])('is so when %s', (_, last, next) => {
    expect(keepsMap(last, next)).toBe(true);
  });

  it.each([
    ['nothing was shown before', null, `/?${A}`],
    ['a Filter goes together with the area', `/?rating=4&${A}`, '/'],
    ['Search goes together with the area', `/?q=bon&${A}`, '/?rating=4'],
    ['a Filter comes', '/', '/?rating=4'],
    ['a Filter and another area come together', `/?${A}`, `/?rating=4&${B}`],
    ['Near me is turned on and takes the area away', `/?${A}`, '/ near 1'],
    ['the person is found anew', '/ near 1', '/ near 2'],
    ['Favorites give way to an area', 'favorites /', `/?${A}`],
  ])('is not so when %s', (_, last, next) => {
    expect(keepsMap(last, next)).toBe(false);
  });
});
