import type { Geometry, PlaceProperties } from '../../src/shared/generated/graphql.js';
import type { PlaceTagsInput } from '../../src/shared/lib/pageTags/index.js';
import { askApi, GraphqlError } from './graphql.js';

/** The API's codes for an unknown id and a malformed one. Any other error says nothing about the Place. */
const MISSING_PLACE_CODES = ['NOT_FOUND', 'BAD_USER_INPUT'];

const PLACE_QUERY = /* GraphQL */ `
  query PlaceHtml($placeId: ID!) {
    place(placeId: $placeId) {
      id
      geometry {
        coordinates
      }
      properties {
        name
        description
        address
        images
        averageRating
        ratingCount
        neighborhood
        phone
        website
        openingHours {
          day
          hours
        }
        features {
          label
        }
      }
    }
  }
`;

export interface Place extends PlaceTagsInput, Pick<PlaceProperties, 'description'> {}

interface PlaceAnswer {
  place?: {
    id: string;
    geometry: Pick<Geometry, 'coordinates'>;
    properties?: Omit<Place, 'id' | 'coordinates'> | null;
  } | null;
}

const isMissingPlace = (error: unknown) =>
  error instanceof GraphqlError && error.codes.some((code) => MISSING_PLACE_CODES.includes(code));

/** The Place, or null when the API says there is none. Throws when the API gives no answer to that. */
export const fetchPlace = async (placeId: string): Promise<Place | null> => {
  try {
    const { place } = await askApi<PlaceAnswer>(PLACE_QUERY, { placeId });
    if (!place?.properties) throw new Error('The API answered without a Place');
    return { ...place.properties, id: place.id, coordinates: place.geometry.coordinates };
  } catch (error) {
    if (isMissingPlace(error)) return null;
    throw error;
  }
};
