import type { AnonymousPlace, Collection, CollectionTotal } from '../../src/shared/lib/collections/index.js';
import { askApi } from './graphql.js';

/** Part of a query: how many Places each of the 28 Collections has. */
export const COLLECTION_TOTALS_FIELD = 'collections { ortsteil { id } theme total }';

/** All that React asks for but the visitor's own Favorites: the page starts from these Places. A test compares the two. */
const COLLECTION_QUERY = /* GraphQL */ `
  query CollectionHtml($ortsteil: ID!, $theme: ID!) {
    collection(ortsteil: $ortsteil, theme: $theme) {
      places {
        id
        geometry {
          type
          coordinates
        }
        properties {
          id
          name
          description
          address
          image
          averageRating
          ratingCount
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
    ${COLLECTION_TOTALS_FIELD}
  }
`;

export interface CollectionData {
  /** All of them, best Average rating first. */
  places: AnonymousPlace[];
  /** How many Places each of the 28 Collections has, for the links. */
  totals: CollectionTotal[];
}

interface CollectionAnswer {
  collection?: { places: AnonymousPlace[] } | null;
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
