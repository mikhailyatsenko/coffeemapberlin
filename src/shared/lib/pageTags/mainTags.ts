import { buildPlaceList, type ListedPlace } from './placeList.js';
import { SIMPLE_PAGE_TAGS } from './simplePageTags.js';
import type { PageTags } from './types.js';

/** The main page's tags, with its Places once they have loaded. */
export const buildMainTags = (places: readonly ListedPlace[]): PageTags => ({
  ...SIMPLE_PAGE_TAGS.main,
  structuredData: places.length > 0 ? [buildPlaceList('Coffee Places in Berlin', places)] : [],
});
