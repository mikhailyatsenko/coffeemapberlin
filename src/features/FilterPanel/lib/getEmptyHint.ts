import { type Filters } from 'shared/lib/mapAddress';

/** What to try when nothing matches. The area isn't in the panel, yet may be what is in the way. */
export const getEmptyHint = ({ openNow, area }: Filters) => {
  if (area) return 'Only the area chosen on the map counts. Try fewer filters or reset them';
  return openNow ? 'Try turning off “Open now” or another filter' : 'Try removing a feature or lowering the rating';
};
