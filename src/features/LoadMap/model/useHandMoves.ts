import { type MapWheelEvent } from 'maplibre-gl';
import { useRef } from 'react';
import { type ViewStateChangeEvent } from 'react-map-gl/maplibre';

/** Longer than one turn of the wheel moves the map. */
const WHEEL_MOVE_MS = 1000;

/**
 * Tells the person's moves of the map from its own. Theirs come with the event that caused them, except after a single
 * turn of the wheel: the library loses it.
 */
export const useHandMoves = () => {
  const wheelTurnedAtRef = useRef(Number.NEGATIVE_INFINITY);

  return {
    isByHand: ({ originalEvent }: Pick<ViewStateChangeEvent, 'originalEvent'>) =>
      Boolean(originalEvent) || performance.now() - wheelTurnedAtRef.current < WHEEL_MOVE_MS,
    handleWheel: ({ originalEvent }: Pick<MapWheelEvent, 'originalEvent'>) => {
      // Sideways it moves nothing.
      if (originalEvent.deltaY !== 0) wheelTurnedAtRef.current = performance.now();
    },
    /** With the move the turn of the wheel is over too. */
    forgetWheel: () => {
      wheelTurnedAtRef.current = Number.NEGATIVE_INFINITY;
    },
  };
};
