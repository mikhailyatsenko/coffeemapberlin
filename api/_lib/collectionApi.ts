import type { PlaceProperties } from '../../src/shared/generated/graphql.js';
import type { Collection, CollectionTotal } from '../../src/shared/lib/collections/index.js';
import { askApi } from './graphql.js';

/** Part of a query: how many Places each of the 28 Collections has. */
export const COLLECTION_TOTALS_FIELD = 'collections { ortsteil { id } theme total }';

const COLLECTION_QUERY = /* GraphQL */ `
  query CollectionHtml($ortsteil: ID!, $theme: ID!) {
    collection(ortsteil: $ortsteil, theme: $theme) {
      places {
        id
        properties {
          name
          address
          features {
            id
          }
        }
      }
    }
    ${COLLECTION_TOTALS_FIELD}
  }
`;

interface CollectionPlace {
  id: string;
  properties: Pick<PlaceProperties, 'name' | 'address'> & { features?: Array<{ id: string }> | null };
}

export interface CollectionData {
  /** All of them, best Average rating first. */
  places: CollectionPlace[];
  /** How many Places each of the 28 Collections has, for the links. */
  totals: CollectionTotal[];
}

interface CollectionAnswer {
  collection?: { places: CollectionPlace[] } | null;
  collections?: CollectionTotal[] | null;
}

/** Throws when the API doesn't answer. An error is never "no such page": the caller knows that the Collection exists. */
export const fetchCollection = async ({ ortsteil, theme }: Collection): Promise<CollectionData> => {
  const { collection, collections } = await askApi<CollectionAnswer>(COLLECTION_QUERY, {
    ortsteil: ortsteil.slug,
    theme: theme.id,
  });
  if (!collection || !collections) throw new Error('The API answered without the Collection');
  return { places: collection.places, totals: collections };
};
