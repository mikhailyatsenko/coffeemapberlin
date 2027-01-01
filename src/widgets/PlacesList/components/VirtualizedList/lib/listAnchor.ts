import { type Place } from 'shared/stores/places';
import { type ListAnchor } from '../types';

type GetSize = (index: number) => number;

/** `null` at the very top, which stays the top whichever Place is there. */
export const toAnchor = (places: Place[], scrollOffset: number, getSize: GetSize): ListAnchor | null => {
  if (scrollOffset <= 0 || !places.length) return null;
  let index = 0;
  let start = 0;
  while (index < places.length - 1 && start + getSize(index) <= scrollOffset) {
    start += getSize(index);
    index += 1;
  }
  return { placeId: places[index].id, index, offset: scrollOffset - start };
};

export const findAnchorIndex = (places: Place[], { placeId, index }: ListAnchor) =>
  places[index]?.id === placeId ? index : places.findIndex(({ id }) => id === placeId);

/** Where to scroll to have the anchor in place; when its Place is gone, the one that took its number stands in. */
export const toScrollOffset = (places: Place[], anchor: ListAnchor | null, getSize: GetSize): number | null => {
  if (!anchor) return 0;
  const found = findAnchorIndex(places, anchor);
  const target = found === -1 ? anchor.index : found;
  if (target >= places.length) return null;
  let start = 0;
  for (let index = 0; index < target; index += 1) start += getSize(index);
  return start + anchor.offset;
};

/**
 * Where to scroll when the anchor's Place left the set, as one that closes does: the first of those below it that stay
 * keeps its place on the screen, whatever went above it.
 */
export const toOffsetWithoutAnchor = (
  lastPlaces: Place[],
  places: Place[],
  { index, offset }: ListAnchor,
  getSize: (place: Place) => number,
) => {
  const getStart = (end: number) => places.slice(0, end).reduce((start, place) => start + getSize(place), 0);
  const indexes = new Map(places.map(({ id }, newIndex) => [id, newIndex]));
  let distance = -offset;
  for (const place of lastPlaces.slice(index)) {
    const newIndex = indexes.get(place.id);
    if (newIndex !== undefined) return Math.max(0, getStart(newIndex) - distance);
    distance += getSize(place);
  }
  // Nothing stays below: the end of the list, which the browser doesn't scroll past.
  return getStart(places.length);
};
