import { RoutePaths } from 'shared/constants';

interface MapTargetOptions {
  placesKey: string | null;
  /** Whether Search differs from the address, which gets it once typing stops. */
  isTyping: boolean;
  /** Whether no more of these Places can still load. */
  isComplete: boolean;
}

/** Which set of Places the map moves to, and how: a letter typed on the way to a word makes none. */
export const getMapTarget = ({ placesKey, isTyping, isComplete }: MapTargetOptions) => {
  if (placesKey === null || isTyping) return { placesKey: null, fitTo: null };
  if (placesKey === RoutePaths.main) return { placesKey, fitTo: 'berlin' as const };
  return { placesKey, fitTo: isComplete ? ('places' as const) : null };
};
