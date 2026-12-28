import { type ReactElement } from 'react';
import { type CollectionQuery } from 'shared/generated/graphql';

export interface CollectionPageProps {
  /** Shown when there is no such Collection, or it isn't published. */
  notFound: ReactElement;
}

export type CollectionPlace = CollectionQuery['collection']['places'][number];

/** Where on the page a Place was opened, as sent with `collection_card_click`. */
export type CollectionSection = 'intro' | 'list';
