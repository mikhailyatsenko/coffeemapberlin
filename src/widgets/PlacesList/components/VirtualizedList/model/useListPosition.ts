import { type RefObject, useCallback, useLayoutEffect, useRef } from 'react';
import { type FixedSizeList, type ListOnScrollProps, type VariableSizeList } from 'react-window';
import { type Place } from 'shared/stores/places';
import { STRIP_ITEM_SIZE } from '../../../constants';
import { type PlacesListProps } from '../../../types';
import { findAnchorIndex, toAnchor, toOffsetWithoutAnchor, toScrollOffset } from '../lib/listAnchor';
import { type ListAnchor, type ListLayout } from '../types';
import { getCardHeights, getListPosition, setListPosition } from './listPositionStore';

const CARD_GAP = 8;
const DEFAULT_CARD_SIZE = 149;

interface ListPositionOptions extends Pick<PlacesListProps, 'places' | 'placesKey'> {
  layout: ListLayout;
  /** Whether the list itself is rendered. */
  isRendered: boolean;
}

type ScrollReport = Pick<ListOnScrollProps, 'scrollOffset' | 'scrollUpdateWasRequested'>;

/**
 * Keeps the list where it is while its set of Places stays the same, brings it back there on a return to the main
 * page, and starts any other set at its top.
 */
export const useListPosition = (
  listRef: RefObject<FixedSizeList | VariableSizeList | null>,
  { places, placesKey, layout, isRendered }: ListPositionOptions,
) => {
  const getPlaceSize = useCallback(
    ({ id }: Place) => {
      if (layout === 'horizontal') return STRIP_ITEM_SIZE;
      const height = getCardHeights().get(id);
      return height === undefined ? DEFAULT_CARD_SIZE : height + CARD_GAP;
    },
    [layout],
  );
  const getItemSize = useCallback((index: number) => getPlaceSize(places[index]), [places, getPlaceSize]);

  const shown = isRendered && placesKey !== null ? `${layout} ${placesKey}` : null;
  /** The set, in this layout, and its Places that the offset of the list belongs to; before that it means nothing. */
  const settledRef = useRef<{ shown: string; places: Place[] } | null>(null);
  const scrollOffsetRef = useRef(0);
  /** After the position is restored, until the person scrolls: cards above may only now be measured. */
  const isHeldRef = useRef(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || shown === null || placesKey === null) {
      settledRef.current = null;
      return;
    }
    // Its offsets belong to the Places it had before.
    if ('resetAfterIndex' in list) list.resetAfterIndex(0);

    const kept = getListPosition();
    if (kept?.placesKey !== placesKey) {
      setListPosition({ placesKey, layout, anchor: null });
      settledRef.current = { shown, places };
      isHeldRef.current = false;
      // Now, not when the list reports it: the cards are measured before that.
      scrollOffsetRef.current = 0;
      list.scrollTo(0);
      return;
    }

    const holdAt = (scrollOffset: number, newAnchor: ListAnchor | null) => {
      settledRef.current = { shown, places };
      isHeldRef.current = true;
      setListPosition({ placesKey, layout, anchor: newAnchor });
      scrollOffsetRef.current = scrollOffset;
      list.scrollTo(scrollOffset);
    };

    const { anchor } = kept;
    const lastPlaces = settledRef.current?.shown === shown ? settledRef.current.places : null;
    const foundIndex = anchor ? findAnchorIndex(places, anchor) : -1;
    // The same number isn't the same position: another Place above may have come for one that went, with another height.
    const isInPlace =
      !anchor ||
      (foundIndex === anchor.index && toScrollOffset(places, anchor, getItemSize) === scrollOffsetRef.current);
    if (lastPlaces && isInPlace) {
      settledRef.current = { shown, places };
      return;
    }
    if (lastPlaces && anchor && foundIndex === -1) {
      const scrollOffset = toOffsetWithoutAnchor(lastPlaces, places, anchor, getPlaceSize);
      holdAt(scrollOffset, toAnchor(places, scrollOffset, getItemSize));
      return;
    }
    // An offset inside a card of the strip says nothing about a card of the vertical list.
    const offset = kept.layout === layout ? anchor?.offset : 0;
    const target = anchor && {
      placeId: anchor.placeId,
      index: foundIndex === -1 ? anchor.index : foundIndex,
      offset: offset ?? 0,
    };
    const scrollOffset = toScrollOffset(places, target, getItemSize);
    // The Place may still come with the rest of them.
    if (scrollOffset !== null) holdAt(scrollOffset, target);
  }, [listRef, places, placesKey, layout, shown, getItemSize, getPlaceSize]);

  const keepPosition = useCallback(() => {
    if (placesKey === null) return;
    setListPosition({ placesKey, layout, anchor: toAnchor(places, scrollOffsetRef.current, getItemSize) });
  }, [places, placesKey, layout, getItemSize]);

  const handleScroll = ({ scrollOffset, scrollUpdateWasRequested }: ScrollReport) => {
    scrollOffsetRef.current = scrollOffset;
    // Our own scrolling goes to a position that is already kept.
    if (shown === null || scrollUpdateWasRequested) return;
    if (settledRef.current?.shown !== shown) {
      // The list reports 0 when it mounts; anything else is a person who didn't wait for the position to return.
      if (scrollOffset === 0) return;
      settledRef.current = { shown, places };
    }
    isHeldRef.current = false;
    keepPosition();
  };

  const setItemHeight = useCallback(
    (placeId: string, index: number, height: number) => {
      if (getCardHeights().get(placeId) === height) return;
      getCardHeights().set(placeId, height);
      if (listRef.current && 'resetAfterIndex' in listRef.current) listRef.current.resetAfterIndex(index);
      if (settledRef.current?.shown !== shown || settledRef.current.places !== places) return;
      // A card above the visible ones that turns out higher or lower brings other Places to the same offset.
      const anchor = getListPosition()?.anchor;
      const heldOffset = isHeldRef.current && anchor ? toScrollOffset(places, anchor, getItemSize) : null;
      if (heldOffset === null) keepPosition();
      else listRef.current?.scrollTo(heldOffset);
    },
    [listRef, shown, places, getItemSize, keepPosition],
  );

  return { getItemSize, setItemHeight, handleScroll };
};
