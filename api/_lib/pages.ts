import { AppRoutes } from '../../src/shared/constants/routes.js';
import {
  buildArticleTags,
  buildNeighborhoodTags,
  buildPlaceTags,
  SIMPLE_PAGE_TAGS,
  type PageTags,
} from '../../src/shared/lib/pageTags/index.js';
import {
  renderArticleContent,
  renderJournalContent,
  renderNeighborhoodContent,
  renderPlaceContent,
  renderSimpleContent,
} from './content.js';
import { fetchArticle, fetchArticles } from './journalApi.js';
import { fetchNeighborhood } from './neighborhoodApi.js';
import { fetchPlace } from './placeApi.js';

export interface Page {
  tags: PageTags;
  content: string;
}

/** Makes a page from the part of its address that varies, if any. Null: there is no such page. */
type PageBuilder = (parameter: string) => Promise<Page | null>;

const placePage: PageBuilder = async (id) => {
  const place = await fetchPlace(id);
  return place && { tags: buildPlaceTags(place), content: renderPlaceContent(place) };
};

const neighborhoodPage: PageBuilder = async (slug) => {
  const neighborhood = await fetchNeighborhood(slug);
  return (
    neighborhood && {
      tags: buildNeighborhoodTags({ neighborhood: neighborhood.name, total: neighborhood.places.length }),
      content: renderNeighborhoodContent(neighborhood),
    }
  );
};

const articlePage: PageBuilder = async (slug) => {
  const article = await fetchArticle(slug);
  return article && { tags: buildArticleTags(article), content: await renderArticleContent(article) };
};

const journalPage: PageBuilder = async () => ({
  tags: SIMPLE_PAGE_TAGS.journal,
  content: renderJournalContent(await fetchArticles()),
});

/** Its content is the page's heading and its description. */
const simplePage =
  (tags: PageTags, heading: string): PageBuilder =>
  async () => ({ tags, content: renderSimpleContent(heading, tags.description) });

/** The pages with HTML of their own. */
export const PAGES: Partial<Record<AppRoutes, PageBuilder>> = {
  [AppRoutes.PLACE_PAGE]: placePage,
  [AppRoutes.NEIGHBORHOOD]: neighborhoodPage,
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
