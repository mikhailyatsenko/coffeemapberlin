import { type ReactElement } from 'react';
import { type CollectionQuery } from 'shared/generated/graphql';
import { type AnonymousPlace } from 'shared/lib/collections';

export interface CollectionPageProps {
  /** Shown when there is no such Collection, or it isn't published. */
  notFound: ReactElement;
}

/** From the API or, until it answers, from the HTML, which doesn't know the visitor's Favorites. */
export type CollectionPlace =
  | CollectionQuery['collection']['places'][number]
  | (AnonymousPlace & { properties: { isFavorite?: undefined } });

/** Where on the page a Place was opened, as sent with `collection_card_click`. */
export type CollectionSection = 'intro' | 'list' | 'map';
