import { type CollectionTotal, getLinkedCollections } from 'shared/lib/collections';
import { getSearchText, getSearchWords, matchesWord } from 'shared/lib/searchText';
import { type Suggestion } from '../types';

const MIN_LETTERS = 2;
const MAX_SUGGESTIONS = 3;

interface SuggestionsOptions {
  query: string;
  neighborhoods: readonly string[];
  /** Those whose Places are shown: the only one isn't suggested. */
  appliedNeighborhoods: readonly string[];
  /** Empty while they aren't known: no Collection is suggested then. */
  totals: readonly CollectionTotal[];
}

/** With a space before each word, so that a query is found only where a word begins. */
const markWords = (text: string) => ` ${text.replace(/[\s-]+/g, ' ')}`;

export const canSuggest = (query: string) => query.trim().length >= MIN_LETTERS;

/** The Neighborhoods, then the Collections that the query names. */
export const getSuggestions = ({
  query,
  neighborhoods,
  appliedNeighborhoods,
  totals,
}: SuggestionsOptions): Suggestion[] => {
  if (!canSuggest(query)) return [];
  const words = getSearchWords(query).map((spellings) => spellings.map(markWords));
  if (words.length === 0) return [];
  const countMatches = (...values: string[]) => {
    const text = markWords(getSearchText(...values));
    return words.filter((word) => matchesWord(text, word)).length;
  };

  const isOnlyApplied = (name: string) => appliedNeighborhoods.length === 1 && appliedNeighborhoods[0] === name;
  const foundNeighborhoods = neighborhoods
    .filter((name) => !isOnlyApplied(name) && countMatches(name) === words.length)
    .map((name) => ({ kind: 'neighborhood' as const, label: `Neighborhood: ${name}`, name }));

  const foundCollections = getLinkedCollections(totals)
    .filter(({ ortsteil, theme, heading }) => {
      const names = [ortsteil.name, theme.label, theme.slug];
      // "Cafes" and "in" are in most headings, so they alone name none.
      return countMatches(...names) > 0 && countMatches(heading, ...names) === words.length;
    })
    .map(({ heading, path }) => ({ kind: 'collection' as const, label: heading, path }));

  return [...foundNeighborhoods, ...foundCollections].slice(0, MAX_SUGGESTIONS);
};
