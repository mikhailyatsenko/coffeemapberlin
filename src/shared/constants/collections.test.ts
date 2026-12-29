import { describe, expect, it } from 'vitest';
import { COLLECTION_INTROS, type CollectionIntro } from './collectionIntros';
import {
  COLLECTION_THEMES,
  type CollectionAddress,
  ORTSTEILE,
  POPULAR_COLLECTIONS,
  PUBLISHED_COLLECTIONS,
} from './collections';

const keyOf = ({ ortsteil, theme }: CollectionAddress) => `${ortsteil}/${theme}`;

const wordsIn = (intro: CollectionIntro) =>
  intro
    .map((part) => (typeof part === 'string' ? part : part.name))
    .join('')
    .trim()
    .split(/\s+/).length;

/** House numbers after a street's name, "Paul-Lincke-Ufer 17", and the number in a street's own name. */
const ADDRESS_NUMBERS =
  /(?<=(?:stra(?:ß|ss)e|str\.|allee|platz|pl\.|ufer|damm|weg) )\d+(?:\s?[a-z]\b)?(?:[-–]\d+)?|(?<=stra(?:ß|ss)e des )17\. juni(?: \d+)?/gi;

/** Counts and fractions go stale. "One" isn't here: it's more often a pronoun. */
const NUMBERS =
  /\d+|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|dozens?|hundreds?|half|thirds?|quarters?)\b/gi;

/** The numbers and the word "best" in our own words: a Place's name may hold either. */
const bannedWordsIn = (intro: CollectionIntro) =>
  intro.flatMap((part) => {
    if (typeof part !== 'string') return [];
    return [...(part.replace(ADDRESS_NUMBERS, '').match(NUMBERS) ?? []), ...(part.match(/\bbest\b/gi) ?? [])];
  });

/** What is wrong with the published Collections and their intros, in words. */
const findProblems = (published: CollectionAddress[], intros: Partial<Record<string, CollectionIntro>>) => {
  const keys = published.map(keyOf);
  return [
    ...keys.filter((key, index) => keys.indexOf(key) !== index).map((key) => `${key} is published twice`),
    ...keys.filter((key) => !intros[key]).map((key) => `${key} has no intro`),
    ...Object.keys(intros)
      .filter((key) => !keys.includes(key))
      .map((key) => `${key} has an intro but isn't published`),
    ...Object.entries(intros).flatMap(([key, intro = []]) => {
      const words = wordsIn(intro);
      return words < 60 || words > 100 ? [`${key} has ${words} words`] : [];
    }),
    ...Object.entries(intros).flatMap(([key, intro = []]) =>
      bannedWordsIn(intro).map((word) => `${key} says "${word}"`),
    ),
  ];
};

describe('the Collections', () => {
  it('are published with an intro of 60–100 words each, without numbers or "best", and no intro is left over', () => {
    expect(findProblems(PUBLISHED_COLLECTIONS, COLLECTION_INTROS)).toEqual([]);
  });

  it('would fail that check on each mistake', () => {
    const words = (count: number): CollectionIntro => [
      'word '.repeat(count - 2),
      { placeId: 'a', name: 'Five Elephant' },
    ];
    const work: CollectionAddress = { ortsteil: 'mitte', theme: 'work' };

    expect(findProblems([work], { 'mitte/work': words(60) })).toEqual([]);
    expect(findProblems([work], { 'mitte/work': words(100) })).toEqual([]);
    expect(findProblems([work], { 'mitte/work': words(59) })).toEqual(['mitte/work has 59 words']);
    expect(findProblems([work], { 'mitte/work': words(101) })).toEqual(['mitte/work has 101 words']);
    expect(findProblems([work], {})).toEqual(['mitte/work has no intro']);
    expect(findProblems([], { 'mitte/work': words(60) })).toEqual(["mitte/work has an intro but isn't published"]);
    expect(findProblems([work, work], { 'mitte/work': words(60) })).toEqual(['mitte/work is published twice']);
  });

  it('would fail that check on a number or "best", but not in a name or an address', () => {
    const work: CollectionAddress = { ortsteil: 'mitte', theme: 'work' };
    const problemsWith = (...parts: CollectionIntro) =>
      findProblems([work], { 'mitte/work': [...parts, ' word'.repeat(60)] });

    expect(problemsWith('Open until 18:00.')).toEqual(['mitte/work says "18"', 'mitte/work says "00"']);
    expect(problemsWith('Three cafes, the Best of 36.')).toEqual([
      'mitte/work says "Three"',
      'mitte/work says "36"',
      'mitte/work says "Best"',
    ]);
    expect(problemsWith('Offering 12 cakes and fifteen teas.')).toEqual([
      'mitte/work says "12"',
      'mitte/work says "fifteen"',
    ]);
    expect(problemsWith('More than half of the cafes.')).toEqual(['mitte/work says "half"']);
    expect(problemsWith({ placeId: 'a', name: 'Best Coffee 36' })).toEqual([]);
    expect(problemsWith('On Paul-Lincke-Ufer 17, Schönhauser Allee 43A and Straße des 17. Juni 135.')).toEqual([]);
  });

  it('have an address of their own each: 7 Ortsteile by 4 themes', () => {
    expect(new Set(ORTSTEILE.map(({ slug }) => slug)).size).toBe(7);
    expect(new Set(COLLECTION_THEMES.map(({ slug }) => slug)).size).toBe(4);
  });

  it('are popular at most six at a time, each once', () => {
    const popular = POPULAR_COLLECTIONS.map(keyOf);
    expect(popular.length).toBeLessThanOrEqual(6);
    expect(popular).toEqual([...new Set(popular)]);
  });
});
