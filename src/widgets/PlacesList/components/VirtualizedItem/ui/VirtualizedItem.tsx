import { memo, useLayoutEffect, useRef } from 'react';
import { PlaceCard } from 'features/PlaceCard';
import { MOBILE_ITEM_WIDTH } from '../../../constants';
import { type VirtualizedItemProps } from '../../../types';

const VirtualizedItemComponent = ({ index, style, place, isMobile, onHeightChange }: VirtualizedItemProps) => {
  const itemRef = useRef<HTMLDivElement>(null);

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
        <div style={{ width: MOBILE_ITEM_WIDTH, height: '100%', padding: '0 8px' }}>
          <PlaceCard index={index} properties={place.properties} coordinates={place.geometry.coordinates} />
        </div>
      </div>
    );
  }

  return (
    <div style={style}>
      <div ref={itemRef}>
        <PlaceCard index={index} properties={place.properties} coordinates={place.geometry.coordinates} />
      </div>
    </div>
  );
};

export const VirtualizedItem = memo(VirtualizedItemComponent);
