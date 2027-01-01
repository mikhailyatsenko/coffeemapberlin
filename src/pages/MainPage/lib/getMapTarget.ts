import { RoutePaths } from 'shared/constants';
import { type Area } from 'shared/lib/area';

interface MapTargetOptions {
  placesKey: string | null;
  /** Whether Search differs from the address, which gets it once typing stops. */
  isTyping: boolean;
  /** Whether no more of these Places can still load. */
  isComplete: boolean;
  isOnePlace: boolean;
  /** The part of the map these Places are in, when one is chosen. */
  area: Area | null;
}

/**
 * Which set of Places the map moves to, and how: a letter typed on the way to a word makes none. Whether it moves at all
 * depends on the set before, see `keepsMap`.
 */
export const getMapTarget = ({ placesKey, isTyping, isComplete, isOnePlace, area }: MapTargetOptions) => {
  if (placesKey === null || isTyping) return { placesKey: null, fitTo: null };
  if (isOnePlace) return { placesKey, fitTo: 'place' as const };
  // The area is known, whatever Places there are in it.
  if (area) return { placesKey, fitTo: area };
  if (placesKey === RoutePaths.main) return { placesKey, fitTo: 'berlin' as const };
  return { placesKey, fitTo: isComplete ? ('places' as const) : null };
};
