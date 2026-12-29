/** Lowercase and without diacritics, so that "rost" matches "Röststätte". */
export const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .toLowerCase()
    .trim();

const SPELLED_OUT: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue' };

/** Normalized twice, with "ü" as "u" and as "ue"; "str." is a whole "strasse" in both. */
const getSpellings = (value: string) => {
  const spelledOut = value
    .normalize('NFC')
    .toLowerCase()
    .replace(/[äöü]/g, (letter) => SPELLED_OUT[letter]);
  return [value, spelledOut].map((spelling) => normalizeText(spelling).replace(/str\.\s*/g, 'strasse '));
};

/** What the words of a query are looked for in. */
export const getSearchText = (...values: string[]) => values.flatMap(getSpellings).join('\n');

/** The words of a query, each in its spellings. */
export const getSearchWords = (query: string) =>
  query
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((word) => getSpellings(word).map((spelling) => spelling.trim()));

/** Whether a word of a query is in the text, be it the middle of a longer one. */
export const matchesWord = (searchText: string, spellings: string[]) =>
  spellings.some((spelling) => searchText.includes(spelling));
