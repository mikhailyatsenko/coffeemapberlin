import type { PlaceProperties } from '../../src/shared/generated/graphql.js';
import { askApi, UNHURRIED_TIME_LIMIT_MS } from './graphql.js';

// The API leaves closed Places out of every list, and doesn't say in a list which are closed.
const PLACES_QUERY = /* GraphQL */ `
  query SitemapPlaces {
    filteredPlaces {
      places {
        id
        properties {
          neighborhood
        }
      }
    }
  }
`;

interface SitemapPlace {
  id: string;
  properties: Pick<PlaceProperties, 'neighborhood'>;
}

interface PlacesAnswer {
  filteredPlaces?: { places: SitemapPlace[] } | null;
}

/** All visible Places. Throws when the API doesn't answer, or has none: that is a failure too. */
export const fetchSitemapPlaces = async () => {
  const { filteredPlaces } = await askApi<PlacesAnswer>(PLACES_QUERY, {}, UNHURRIED_TIME_LIMIT_MS);
  if (!filteredPlaces?.places.length) throw new Error('The API answered without Places');
  return filteredPlaces.places;
};
