import { SITE_URL } from '../../constants/site.js';
import type { PlaceProperties } from '../../generated/graphql.js';
import { getPlacePath } from '../paths/index.js';
import { buildStructuredData } from './structuredData.js';

export interface ListedPlace {
  id: string;
  properties: Pick<PlaceProperties, 'name'>;
}

/** The Places a page lists, in the order given. */
export const buildPlaceList = (name: string, places: readonly ListedPlace[]) =>
  buildStructuredData('ItemList', {
    name,
    numberOfItems: places.length,
    itemListElement: places.map(({ id, properties }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: properties.name,
      url: `${SITE_URL}${getPlacePath(id)}`,
    })),
  });
