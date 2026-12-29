import type { CollectionQuery } from '../../generated/graphql.js';

type ApiPlace = CollectionQuery['collection']['places'][number];

/** A Place of a Collection without what depends on the visitor. */
export type AnonymousPlace = Pick<ApiPlace, 'id' | 'geometry'> & {
  properties: Omit<ApiPlace['properties'], 'isFavorite'>;
};

/** The id of the <script> in which the HTML function passes a Collection's data to React. */
export const EMBEDDED_COLLECTION_ID = 'collection-data';

/** Up to an hour old, or a day when the site is rarely visited: the CDN keeps it. */
export interface EmbeddedCollection {
  /** The Collection's own path, whatever the letter case of the address. */
  path: string;
  /** All of them, best Average rating first. */
  places: AnonymousPlace[];
}
