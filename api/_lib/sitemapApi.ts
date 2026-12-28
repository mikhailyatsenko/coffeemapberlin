import type { PlaceProperties } from '../../src/shared/generated/graphql.js';
import type { CollectionTotal } from '../../src/shared/lib/collections/index.js';
import { COLLECTION_TOTALS_FIELD } from './collectionApi.js';
import { askApi, UNHURRIED_TIME_LIMIT_MS } from './graphql.js';

// The API leaves closed Places out of every list, and doesn't say in a list which are closed.
const SITEMAP_QUERY = /* GraphQL */ `
  query Sitemap {
    filteredPlaces {
      places {
        id
        properties {
          neighborhood
        }
      }
    }
    ${COLLECTION_TOTALS_FIELD}
  }
`;

export interface SitemapPlace {
  id: string;
  properties: Pick<PlaceProperties, 'neighborhood'>;
}

interface SitemapAnswer {
  filteredPlaces?: { places: SitemapPlace[] } | null;
  collections?: CollectionTotal[] | null;
}

/**
 * All visible Places, and how many each Collection has. Throws when the API doesn't answer, or has no Places: that is
 * a failure too.
 */
export const fetchSitemapData = async () => {
  const { filteredPlaces, collections } = await askApi<SitemapAnswer>(SITEMAP_QUERY, {}, UNHURRIED_TIME_LIMIT_MS);
  if (!filteredPlaces?.places.length) throw new Error('The API answered without Places');
  if (!collections) throw new Error('The API answered without the Collections');
  return { places: filteredPlaces.places, collectionTotals: collections };
};
