import { SITE_NAME, SITE_URL } from '../../constants/site.js';
import { getCollectionSize, hasEnoughPlaces, type Collection } from '../collections/index.js';
import { getNeighborhoodPath } from '../paths/index.js';
import { buildPlaceList, type ListedPlace } from './placeList.js';
import { buildBreadcrumbs } from './structuredData.js';
import type { PageTags } from './types.js';

/** Known from the address alone, before the Places load. */
export const getCollectionTitle = ({ heading }: Pick<Collection, 'heading'>) => `${heading}, Berlin | ${SITE_NAME}`;

/** `places`: all of them, in the order of the page. */
export const buildCollectionTags = (collection: Collection, places: readonly ListedPlace[]): PageTags => {
  const { ortsteil, heading, path } = collection;

  return {
    title: getCollectionTitle(collection),
    description:
      `${heading}, Berlin: ${getCollectionSize(places.length)}, ` +
      'best rated first, with ratings, addresses and today’s opening hours.',
    canonical: `${SITE_URL}${path}`,
    // Without nofollow: its page links to its Places and other Collections.
    robots: hasEnoughPlaces(places.length) ? undefined : 'noindex',
    structuredData: [
      buildBreadcrumbs([
        { name: ortsteil.neighborhood, path: getNeighborhoodPath(ortsteil.neighborhood) },
        { name: heading, path },
      ]),
      buildPlaceList(heading, places),
    ],
  };
};
