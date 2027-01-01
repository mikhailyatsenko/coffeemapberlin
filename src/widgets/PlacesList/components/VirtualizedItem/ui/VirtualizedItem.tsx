import { memo, useLayoutEffect, useRef } from 'react';
import { PlaceCard } from 'features/PlaceCard';
import { getDistance } from 'shared/lib/distance';
import { MOBILE_ITEM_WIDTH } from '../../../constants';
import { type VirtualizedItemProps } from '../../../types';

const VirtualizedItemComponent = ({
  index,
  style,
  place,
  isMobile,
  position,
  onHeightChange,
}: VirtualizedItemProps) => {
  const itemRef = useRef<HTMLDivElement>(null);
  const distance = position ? getDistance(position, place.geometry.coordinates) : undefined;
  const card = <PlaceCard index={index} properties={place.properties} distance={distance} />;

  // Before the paint, so that the cards don't overlap or jump
  useLayoutEffect(() => {
    if (!isMobile && itemRef.current && onHeightChange) {
      const height = itemRef.current.offsetHeight;
      onHeightChange(place.id, index, height);
    }
  }, [place, index, isMobile, onHeightChange]);

  if (isMobile) {
    return (
      <div style={style}>
        <div style={{ width: MOBILE_ITEM_WIDTH, height: '100%', padding: '0 8px' }}>{card}</div>
      </div>
    );
  }

  return (
    <div style={style}>
      <div ref={itemRef}>{card}</div>
    </div>
  );
};

export const VirtualizedItem = memo(VirtualizedItemComponent);
