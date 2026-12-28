import type { CollectionTheme, Ortsteil } from '../../constants/collections.js';

export interface Collection {
  ortsteil: Ortsteil;
  theme: CollectionTheme;
  heading: string;
  /** Without the site's address. */
  path: string;
  /** Slugs of the Articles named for it. */
  articles: readonly string[];
}

/** A row of the API's `collections`: all 28, published or not. */
export interface CollectionTotal {
  ortsteil: { id: string };
  /** The theme's id. */
  theme: string;
  total: number;
}

export type LinkedCollection = Collection & Pick<CollectionTotal, 'total'>;

/** Where on the site people follow a link to a Collection. */
export type CollectionSource = 'neighborhood' | 'place' | 'main' | 'footer' | 'collection' | 'article';

/** The router state of a link to a Collection, so that its page knows where people come from. */
export interface CollectionLinkState {
  source: CollectionSource;
}
