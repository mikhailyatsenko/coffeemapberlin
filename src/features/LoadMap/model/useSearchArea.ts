import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { type MapRef, type ViewStateChangeEvent } from 'react-map-gl/maplibre';
import { isInArea } from 'shared/lib/area';
import { getAreaInSight, getButtonSpot, type Spot } from '../lib/searchArea';
import { type LoadMapProps } from '../types';

interface SearchAreaOptions extends Pick<LoadMapProps, 'placesGeo' | 'placesKey' | 'areaPlaces' | 'onSearchArea'> {
  map: MapRef | null;
  isCardOpen: boolean;
  cardRef: RefObject<HTMLElement | null>;
}

/**
 * The button that leaves only the Places in sight. It comes when the person has moved the map, never after the map's own
 * moves, and goes with a new set of Places. It isn't there when it would change nothing or find nothing.
 */
export const useSearchArea = ({
  map,
  placesGeo: { features },
  placesKey,
  areaPlaces,
  onSearchArea,
  isCardOpen,
  cardRef,
}: SearchAreaOptions) => {
  /** The set that was shown when the person last moved the map. */
  const [movedKey, setMovedKey] = useState<string | null>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  /** One turn of the wheel moves the map without `originalEvent`: the library loses it. */
  const isWheelTurnedRef = useRef(false);
  const isMoved = movedKey !== null && movedKey === placesKey;
  // A set that comes back later comes without the button; letters typed on the way to a word make no set.
  if (movedKey !== null && placesKey !== null && !isMoved) setMovedKey(null);

  const findSpot = useCallback(() => {
    const area = map && areaPlaces && getAreaInSight(map);
    if (!area) return null;
    const isInSight = ({ geometry }: (typeof features)[number]) => isInArea(geometry.coordinates, area);
    const foundCount = areaPlaces.filter(isInSight).length;
    const isSame = foundCount === features.length && features.every(isInSight);
    return foundCount === 0 || isSame ? null : getButtonSpot(map, cardRef.current);
  }, [map, areaPlaces, features, cardRef]);

  // The rest of the Places has loaded, one has closed, the card is gone. An opened card moves itself off the button.
  useEffect(() => {
    if (isMoved && !isCardOpen) setSpot(findSpot());
  }, [isMoved, isCardOpen, findSpot]);

  const handleMoveEnd = ({ originalEvent }: Pick<ViewStateChangeEvent, 'originalEvent'>) => {
    const isShown = isMoved && spot !== null;
    const isByHand = Boolean(originalEvent) || isWheelTurnedRef.current;
    isWheelTurnedRef.current = false;
    if (isByHand) setMovedKey(placesKey);
    // The map's own move may take the button away, but never brings it.
    else if (!isShown) setMovedKey(null);
    if (isByHand || isShown) setSpot(findSpot());
  };

  return {
    spot: isMoved && areaPlaces ? spot : null,
    handleMoveEnd,
    handleWheel: () => {
      isWheelTurnedRef.current = true;
    },
    searchArea: () => {
      const area = map && getAreaInSight(map);
      if (area) onSearchArea(area);
    },
  };
};
