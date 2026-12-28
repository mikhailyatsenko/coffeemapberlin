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
  ];
};

describe('the Collections', () => {
  it('are published with an intro of 60–100 words each, and no intro is left over', () => {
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
