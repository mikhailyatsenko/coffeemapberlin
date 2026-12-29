import { COLLECTION_INTROS } from '../../src/shared/constants/collectionIntros.js';
import { AppRoutes } from '../../src/shared/constants/routes.js';
import {
  EMBEDDED_COLLECTION_ID,
  findCollection,
  type CollectionTotal,
  type EmbeddedCollection,
} from '../../src/shared/lib/collections/index.js';
import {
  buildArticleTags,
  buildCollectionTags,
  buildNeighborhoodTags,
  buildPlaceTags,
  SIMPLE_PAGE_TAGS,
  type PageTags,
} from '../../src/shared/lib/pageTags/index.js';
import { fetchCollection, fetchCollectionTotals } from './collectionApi.js';
import {
  renderArticleContent,
  renderCollectionContent,
  renderJournalContent,
  renderNeighborhoodContent,
  renderPlaceContent,
  renderSimpleContent,
} from './content.js';
import { renderEmbeddedData } from './html.js';
import { fetchArticle, fetchArticles } from './journalApi.js';
import { fetchNeighborhood } from './neighborhoodApi.js';
import { fetchPlace } from './placeApi.js';

export interface Page {
  tags: PageTags;
  content: string;
  /** The element with the data React starts from, for a page that has it. */
  embeddedDataHtml?: string;
  /** How many Places each Collection has, for the links in the footer; null when they failed to load. */
  totals: CollectionTotal[] | null;
}

/** Makes a page from the parts of its address that vary, if any. Null: there is no such page. */
type PageBuilder = (...parameters: string[]) => Promise<Page | null>;

const placePage: PageBuilder = async (id) => {
  const [place, totals] = await Promise.all([fetchPlace(id), fetchCollectionTotals()]);
  return place && { tags: buildPlaceTags(place), content: renderPlaceContent(place, totals), totals };
};

const neighborhoodPage: PageBuilder = async (slug) => {
  const [neighborhood, totals] = await Promise.all([fetchNeighborhood(slug), fetchCollectionTotals()]);
  return (
    neighborhood && {
      tags: buildNeighborhoodTags({ neighborhood: neighborhood.name, places: neighborhood.places }),
      content: renderNeighborhoodContent(neighborhood, totals),
      totals,
    }
  );
};

const collectionPage: PageBuilder = async (ortsteil, theme) => {
  const collection = findCollection(ortsteil, theme);
  if (!collection) return null;

  const data = await fetchCollection(collection);
  const intro = COLLECTION_INTROS[`${collection.ortsteil.slug}/${collection.theme.slug}`];
  const embedded: EmbeddedCollection = { path: collection.path, places: data.places };
  return {
    tags: buildCollectionTags(collection, data.places),
    content: renderCollectionContent(collection, data, intro),
    embeddedDataHtml: renderEmbeddedData(EMBEDDED_COLLECTION_ID, embedded),
    totals: data.totals,
  };
};

const articlePage: PageBuilder = async (slug) => {
  const [article, totals] = await Promise.all([fetchArticle(slug), fetchCollectionTotals()]);
  return article && { tags: buildArticleTags(article), content: await renderArticleContent(article), totals };
};

const journalPage: PageBuilder = async () => {
  const [articles, totals] = await Promise.all([fetchArticles(), fetchCollectionTotals()]);
  return { tags: SIMPLE_PAGE_TAGS.journal, content: renderJournalContent(articles), totals };
};

/** Its content is the page's heading and its description. */
const simplePage =
  (tags: PageTags, heading: string): PageBuilder =>
  async () => ({
    tags,
    content: renderSimpleContent(heading, tags.description),
    totals: await fetchCollectionTotals(),
  });

/** The pages with HTML of their own. */
export const PAGES: Partial<Record<AppRoutes, PageBuilder>> = {
  [AppRoutes.PLACE_PAGE]: placePage,
  [AppRoutes.NEIGHBORHOOD]: neighborhoodPage,
  [AppRoutes.COLLECTION]: collectionPage,
  [AppRoutes.JOURNAL]: journalPage,
  [AppRoutes.JOURNAL_ARTICLE]: articlePage,
  [AppRoutes.ABOUT]: simplePage(SIMPLE_PAGE_TAGS.about, 'About'),
  [AppRoutes.CONTACTS]: simplePage(SIMPLE_PAGE_TAGS.contacts, 'Let’s get in touch!'),
  [AppRoutes.SUGGEST_PLACE]: simplePage(SIMPLE_PAGE_TAGS.suggest, 'Suggest a Place'),
  [AppRoutes.PRIVACY]: simplePage(SIMPLE_PAGE_TAGS.privacy, 'Privacy Policy'),
  [AppRoutes.DISCLAIMER]: simplePage(SIMPLE_PAGE_TAGS.disclaimer, 'Disclaimer'),
};

/**
 * Pages that stay the plain index.html. vercel.json sends the app pages there past the function, because their
 * addresses can carry tokens: a new one goes on the list there too. Here they catch spellings that vercel.json
 * doesn't know but React Router does, such as /Login; one with a token never gets here.
 */
export const PLAIN_PAGES: AppRoutes[] = [
  AppRoutes.MAIN,
  AppRoutes.LOGIN,
  AppRoutes.CONFIRM_EMAIL,
  AppRoutes.RESET_PASSWORD,
  AppRoutes.PROFILE,
  AppRoutes.MY_REVIEWS,
  AppRoutes.SUGGESTION_REVIEW,
];
