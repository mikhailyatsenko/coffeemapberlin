import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FixedSizeList as List, type ListChildComponentProps, VariableSizeList } from 'react-window';
import { useWidth } from 'shared/hooks';
import { MOBILE_BREAKPOINT, STRIP_ITEM_SIZE } from '../../../constants';
import { type VirtualizedItemProps, type VirtualizedListProps } from '../../../types';
import { VirtualizedItem } from '../../VirtualizedItem';
import { useListPosition } from '../model/useListPosition';
import cls from './VirtualizedList.module.scss';

// Swipe hint on the mobile strip: peek at the next card, then return
const HINT_OFFSET = 80;
const HINT_DELAY = 1000;
const HINT_RETURN_DELAY = 400;

const HINT_STORAGE_KEY = 'list-hint-seen';

type ListData = Pick<VirtualizedItemProps, 'isMobile' | 'position' | 'onHeightChange'> &
  Pick<VirtualizedListProps, 'places'>;

// Outside the list: a new function would be a new component to react-window, which then mounts every card again.
const renderItem = ({ index, style, data }: ListChildComponentProps<ListData>) => (
  <VirtualizedItem
    index={index}
    style={style}
    place={data.places[index]}
    isMobile={data.isMobile}
    position={data.position}
    onHeightChange={data.onHeightChange}
  />
);

const getItemKey = (index: number, { places }: ListData) => places[index].id;

const VirtualizedListComponent = ({ places, placesKey, position, containerSize }: VirtualizedListProps) => {
  const virtualListRef = useRef<List | VariableSizeList | null>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const width = useWidth();
  const isMobile = width <= MOBILE_BREAKPOINT;

  const isRendered = containerSize.width > 0 && containerSize.height > 0;
  const { getItemSize, setItemHeight, handleScroll } = useListPosition(virtualListRef, {
    places,
    placesKey,
    layout: isMobile ? 'horizontal' : 'vertical',
    isRendered,
  });

  // The hint shows once in a tab
  const [isHintSeen] = useState(() => sessionStorage.getItem(HINT_STORAGE_KEY) !== null);
  const hintDoneRef = useRef(false);
  const canHint = isMobile && places.length > 1 && isRendered;

  useEffect(() => {
    const scrollContainer = outerRef.current;
    if (!canHint || !scrollContainer || isHintSeen || hintDoneRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    sessionStorage.setItem(HINT_STORAGE_KEY, 'true');

    const timers: Array<ReturnType<typeof setTimeout>> = [];
    const stopListening = () => {
      scrollContainer.removeEventListener('touchstart', cancelHint);
      scrollContainer.removeEventListener('pointerdown', cancelHint);
    };
    // A touch during the hint leaves the list where the user put it
    function cancelHint() {
      timers.forEach(clearTimeout);
      stopListening();
    }

    timers.push(
      setTimeout(() => {
        hintDoneRef.current = true;
        if (scrollContainer.scrollLeft !== 0) return;

        scrollContainer.addEventListener('touchstart', cancelHint, { passive: true });
        scrollContainer.addEventListener('pointerdown', cancelHint);
        scrollContainer.scrollTo({ left: HINT_OFFSET, behavior: 'smooth' });
        timers.push(
          setTimeout(() => {
            stopListening();
            scrollContainer.scrollTo({ left: 0, behavior: 'smooth' });
          }, HINT_RETURN_DELAY),
        );
      }, HINT_DELAY),
    );

    return cancelHint;
  }, [canHint, isHintSeen]);

  const itemData = useMemo(
    () => ({ places, isMobile, position, onHeightChange: setItemHeight }),
    [places, isMobile, position, setItemHeight],
  );

  if (!isRendered) {
    return null;
  }

  if (isMobile) {
    return (
      <List
        ref={virtualListRef as React.RefObject<List>}
        outerRef={outerRef}
        height={containerSize.height}
        width={containerSize.width}
        itemCount={places.length}
        itemData={itemData}
        itemKey={getItemKey}
        itemSize={STRIP_ITEM_SIZE}
        layout="horizontal"
        className={cls.virtualizedList}
        onScroll={handleScroll}
      >
        {renderItem}
      </List>
    );
  }

  return (
    <VariableSizeList
      ref={virtualListRef as React.RefObject<VariableSizeList>}
      height={containerSize.height}
      width={containerSize.width}
      itemCount={places.length}
      itemData={itemData}
      itemKey={getItemKey}
      itemSize={getItemSize}
      className={cls.virtualizedList}
      onScroll={handleScroll}
    >
      {renderItem}
    </VariableSizeList>
  );
};

export const VirtualizedList = memo(VirtualizedListComponent);
