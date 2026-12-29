import { MISSING_PLACE_CODES } from '../../src/shared/constants/api.js';
import type { Feature, Geometry, Ortsteil, PlaceProperties } from '../../src/shared/generated/graphql.js';
import type { PlaceTagsInput } from '../../src/shared/lib/pageTags/index.js';
import { askApi, GraphqlError } from './graphql.js';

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
        ortsteil {
          id
        }
        phone
        website
        businessStatus
        openingHours {
          day
          hours
        }
        features {
          id
          label
        }
      }
    }
  }
`;

export interface Place extends PlaceTagsInput, Pick<PlaceProperties, 'description'> {
  /** Null outside the seven. */
  ortsteil?: Pick<Ortsteil, 'id'> | null;
  /** In catalogue order. */
  features?: Array<Pick<Feature, 'id' | 'label'>> | null;
}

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
export const fetchPlace = async (placeId: string, timeLimit?: number): Promise<Place | null> => {
  try {
    const { place } = await askApi<PlaceAnswer>(PLACE_QUERY, { placeId }, timeLimit);
    if (!place?.properties) throw new Error('The API answered without a Place');
    return { ...place.properties, id: place.id, coordinates: place.geometry.coordinates };
  } catch (error) {
    if (isMissingPlace(error)) return null;
    throw error;
  }
};
