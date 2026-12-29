import {
  COLLECTION_THEMES,
  ORTSTEILE,
  POPULAR_COLLECTIONS,
  PUBLISHED_COLLECTIONS,
  type PublishedCollection,
} from '../../constants/collections.js';
import { MIN_PLACES_FOR_SEARCH } from '../../constants/site.js';
import { getCollectionPath } from '../paths/index.js';
import type { Collection, CollectionTotal, LinkedCollection } from './types.js';

const toCollection = ({ ortsteil: ortsteilSlug, theme: themeSlug, articles = [] }: PublishedCollection) => {
  const ortsteil = ORTSTEILE.find(({ slug }) => slug === ortsteilSlug);
  const theme = COLLECTION_THEMES.find(({ slug }) => slug === themeSlug);
  if (!ortsteil || !theme) throw new Error(`No Ortsteil or theme for ${ortsteilSlug}/${themeSlug}`);
  return {
    ortsteil,
    theme,
    heading: theme.getHeading(ortsteil.name),
    path: getCollectionPath(ortsteil.slug, theme.slug),
    articles,
  };
};

/** The published Collection at an address, in any letter case; null when there is no such page. */
export const findCollection = (ortsteil = '', theme = ''): Collection | null => {
  const published = PUBLISHED_COLLECTIONS.find(
    (collection) => collection.ortsteil === ortsteil.toLowerCase() && collection.theme === theme.toLowerCase(),
  );
  return published ? toCollection(published) : null;
};

/** With fewer Places its page stays, but search engines, links and the sitemap leave it out until it grows back. */
export const hasEnoughPlaces = (total: number) => total >= MIN_PLACES_FOR_SEARCH;

/** The Collections that links and the sitemap may lead to, by Ortsteil and theme in the order of our lists. */
export const getLinkedCollections = (totals: readonly CollectionTotal[]): LinkedCollection[] =>
  ORTSTEILE.flatMap((ortsteil) =>
    COLLECTION_THEMES.flatMap((theme) => {
      const collection = findCollection(ortsteil.slug, theme.slug);
      const total = totals.find((row) => row.ortsteil.id === ortsteil.slug && row.theme === theme.id)?.total ?? 0;
      return collection && hasEnoughPlaces(total) ? [{ ...collection, total }] : [];
    }),
  );

const MAX_POPULAR_COLLECTIONS = 6;

/** The row on the main page: the hand-picked ones that links may lead to, in the order they were picked. */
export const getPopularCollections = (totals: readonly CollectionTotal[]) => {
  const linked = getLinkedCollections(totals);
  return POPULAR_COLLECTIONS.flatMap(
    (popular) =>
      linked.find(({ ortsteil, theme }) => ortsteil.slug === popular.ortsteil && theme.slug === popular.theme) ?? [],
  ).slice(0, MAX_POPULAR_COLLECTIONS);
};

/** Whether the main page may have that row; known before the counts load. */
export const hasPopularCollections = () =>
  POPULAR_COLLECTIONS.some(({ ortsteil, theme }) => findCollection(ortsteil, theme));

/** The links on a Neighborhood's page: the Collections of its Ortsteile. */
export const getNeighborhoodCollections = (neighborhood: string, totals: readonly CollectionTotal[]) =>
  getLinkedCollections(totals).filter(({ ortsteil }) => ortsteil.neighborhood === neighborhood);

/** The footer's links: the Ortsteile that have Collections to lead to, each with its own. */
export const getCollectionsByOrtsteil = (totals: readonly CollectionTotal[]) => {
  const linked = getLinkedCollections(totals);
  return ORTSTEILE.map((ortsteil) => ({
    ortsteil,
    collections: linked.filter((collection) => collection.ortsteil === ortsteil),
  })).filter(({ collections }) => collections.length > 0);
};

interface PlaceInOrtsteil {
  ortsteil?: { id: string } | null;
  features?: ReadonlyArray<{ id: string }> | null;
}

/** "More like this" on a Place's page: its Ortsteil's Collections, of the themes whose Feature it has. */
export const getPlaceCollections = ({ ortsteil, features }: PlaceInOrtsteil, totals: readonly CollectionTotal[]) =>
  getLinkedCollections(totals).filter(
    (collection) =>
      collection.ortsteil.slug === ortsteil?.id && features?.some(({ id }) => id === collection.theme.feature),
  );

/** "Kreuzberg (26)"; the name is what tells the links of a group apart. */
export const getCollectionLinkText = (name: string, total: number) => `${name} (${total})`;

/** The links at the end of a Collection's page: the other themes here, and this theme elsewhere. */
export const getRelatedCollections = ({ ortsteil, theme }: Collection, totals: readonly CollectionTotal[]) => {
  const linked = getLinkedCollections(totals);
  return {
    otherThemes: linked.filter((other) => other.ortsteil === ortsteil && other.theme !== theme),
    otherOrtsteile: linked.filter((other) => other.theme === theme && other.ortsteil !== ortsteil),
  };
};
