import type { PlaceProperties } from '../../src/shared/generated/graphql.js';
import { askApi } from './graphql.js';

const NEIGHBORHOOD_QUERY = /* GraphQL */ `
  query NeighborhoodHtml($neighborhood: [String]) {
    filteredPlaces(neighborhood: $neighborhood) {
      places {
        id
        properties {
          name
          address
          averageRating
          ratingCount
          neighborhood
        }
      }
    }
  }
`;

interface NeighborhoodPlace {
  id: string;
  properties: Pick<PlaceProperties, 'name' | 'address' | 'averageRating' | 'ratingCount' | 'neighborhood'>;
}

export interface Neighborhood {
  /** As its Places spell it, whatever the case in the address. */
  name: string;
  places: NeighborhoodPlace[];
}

interface NeighborhoodAnswer {
  filteredPlaces?: { places: NeighborhoodPlace[] } | null;
}

/** The Neighborhood, or null when it has no Places. Throws when the API gives no answer to that. */
export const fetchNeighborhood = async (slug: string): Promise<Neighborhood | null> => {
  const { filteredPlaces } = await askApi<NeighborhoodAnswer>(NEIGHBORHOOD_QUERY, { neighborhood: slug });
  if (!filteredPlaces) throw new Error('The API answered without a list of Places');

  const { places } = filteredPlaces;
  return places.length > 0 ? { name: places[0].properties.neighborhood ?? slug, places } : null;
};
