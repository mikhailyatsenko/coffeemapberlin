import { getSearchText, getSearchWords, matchesWord } from 'shared/lib/searchText';

interface SearchablePlace {
  properties: { name: string; address: string; neighborhood?: string | null };
}

interface PlaceText {
  name: string;
  /** The name, the address and the Neighborhood. */
  all: string;
}

/** Prepared once for a Place, not on each letter. */
const placeTexts = new WeakMap<SearchablePlace, PlaceText>();

const getPlaceText = (place: SearchablePlace) => {
  const known = placeTexts.get(place);
  if (known) return known;
  const { name, address, neighborhood } = place.properties;
  const text = { name: getSearchText(name), all: getSearchText(name, address, neighborhood ?? '') };
  placeTexts.set(place, text);
  return text;
};

/** The Places with every word of the query in the name, the address or the Neighborhood; matches in the name first. */
export const searchPlaces = <T extends SearchablePlace>(places: T[], query: string): T[] => {
  const words = getSearchWords(query);
  // Commas alone aren't words, yet they are something to look for.
  if (words.length === 0) return query.trim() ? [] : places;

  const byName: T[] = [];
  const byRest: T[] = [];
  places.forEach((place) => {
    const text = getPlaceText(place);
    if (words.every((word) => matchesWord(text.name, word))) byName.push(place);
    else if (words.every((word) => matchesWord(text.all, word))) byRest.push(place);
  });
  return [...byName, ...byRest];
};
