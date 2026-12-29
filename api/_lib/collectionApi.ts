import { PUBLISHED_COLLECTIONS } from '../../src/shared/constants/collections.js';
import type { AnonymousPlace, Collection, CollectionTotal } from '../../src/shared/lib/collections/index.js';
import { askApi } from './graphql.js';

/** A page that only links to Collections doesn't wait longer for their counts. */
const TOTALS_TIME_LIMIT_MS = 1000;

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
export const fetchCollection = async (
  { ortsteil, theme }: Pick<Collection, 'ortsteil' | 'theme'>,
  timeLimit?: number,
): Promise<CollectionData> => {
  const { collection, collections } = await askApi<CollectionAnswer>(
    COLLECTION_QUERY,
    { ortsteil: ortsteil.slug, theme: theme.id },
    timeLimit,
  );
  if (!collection || !collections) throw new Error('The API answered without the Collection');
  return { places: collection.places, totals: collections };
};

/**
 * How many Places each of the 28 Collections has, for a page that only links to them; null when the API doesn't answer.
 * Asked apart from the page's own data: the page is worth serving without these links.
 */
export const fetchCollectionTotals = async (): Promise<CollectionTotal[] | null> => {
  // No links to show, whatever the counts.
  if (PUBLISHED_COLLECTIONS.length === 0) return [];

  try {
    const { collections } = await askApi<Pick<CollectionAnswer, 'collections'>>(
      `{ ${COLLECTION_TOTALS_FIELD} }`,
      {},
      TOTALS_TIME_LIMIT_MS,
    );
    if (!collections) throw new Error('The API answered without the Collections');
    return collections;
  } catch (error) {
    console.error('The links to Collections are left out:', error);
    return null;
  }
};
