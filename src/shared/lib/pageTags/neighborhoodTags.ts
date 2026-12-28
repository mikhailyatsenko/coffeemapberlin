import { SITE_NAME, SITE_URL } from '../../constants/site.js';
import { getNeighborhoodPath } from '../paths/index.js';
import { sortPlaces, type RatedPlace } from '../sortPlaces/index.js';
import { buildPlaceList, type ListedPlace } from './placeList.js';
import { buildBreadcrumbs } from './structuredData.js';
import type { PageTags } from './types.js';

export interface NeighborhoodTagsInput {
  neighborhood: string;
  /** All of them, in any order. */
  places: ReadonlyArray<ListedPlace & RatedPlace>;
}

const getHeading = (neighborhood: string) => `Best Coffee Places in ${neighborhood}`;

/** Known from the address alone, before the Places load. */
export const getNeighborhoodTitle = (neighborhood: string) => `${getHeading(neighborhood)} | ${SITE_NAME}`;

export const buildNeighborhoodTags = ({ neighborhood, places }: NeighborhoodTagsInput): PageTags => ({
  title: getNeighborhoodTitle(neighborhood),
  description:
    `${places.length} coffee place${places.length === 1 ? '' : 's'} in ${neighborhood}, best rated first. ` +
    'See their ratings and addresses, rate the ones you know or open them all on the map.',
  canonical: `${SITE_URL}${getNeighborhoodPath(neighborhood)}`,
  structuredData: [
    buildBreadcrumbs([{ name: neighborhood, path: getNeighborhoodPath(neighborhood) }]),
    buildPlaceList(getHeading(neighborhood), sortPlaces(places)),
  ],
});
