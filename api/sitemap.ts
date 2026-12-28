import { MIN_PLACES_FOR_SEARCH, SITE_URL } from '../src/shared/constants/site.js';
import { getLinkedCollections } from '../src/shared/lib/collections/index.js';
import { SIMPLE_PAGE_TAGS } from '../src/shared/lib/pageTags/index.js';
import { getArticlePath, getNeighborhoodPath, getPlacePath } from '../src/shared/lib/paths/index.js';
import { escapeHtml } from './_lib/html.js';
import { fetchArticleSlugs } from './_lib/journalApi.js';
import { foundSitemap, unavailableSitemap } from './_lib/responses.js';
import { fetchSitemapData, type SitemapPlace } from './_lib/sitemapApi.js';

/** Not all of them: Suggest, Privacy and Disclaimer are nothing people search for. */
const { main, about, contacts, journal } = SIMPLE_PAGE_TAGS;
const SIMPLE_PAGES = [main, about, contacts, journal].flatMap(({ canonical }) => canonical ?? []);

/** The Neighborhoods with enough Places, by address: one with two spellings is still one page. */
const getNeighborhoodPaths = (places: SitemapPlace[]) => {
  const counts = new Map<string, number>();
  places.forEach(({ properties: { neighborhood } }) => {
    if (!neighborhood) return;
    const path = getNeighborhoodPath(neighborhood);
    counts.set(path, (counts.get(path) ?? 0) + 1);
  });
  return [...counts].filter(([, count]) => count >= MIN_PLACES_FOR_SEARCH).map(([path]) => path);
};

const renderSitemap = (addresses: string[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    // The HTML escapes are valid XML too.
    ...addresses.map((address) => `  <url><loc>${escapeHtml(address)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');

/** Answers /sitemap.xml with every address worth finding, or with 503 when not all of them are known. */
export default {
  async fetch(_request: Request): Promise<Response> {
    try {
      const [{ places, collectionTotals }, slugs] = await Promise.all([fetchSitemapData(), fetchArticleSlugs()]);
      const paths = [
        ...slugs.map(getArticlePath),
        ...getNeighborhoodPaths(places),
        ...getLinkedCollections(collectionTotals).map(({ path }) => path),
        ...places.map(({ id }) => getPlacePath(id)),
      ];
      return foundSitemap(renderSitemap([...SIMPLE_PAGES, ...paths.map((path) => `${SITE_URL}${path}`)]));
    } catch (error) {
      console.error('The sitemap is not available:', error);
      return unavailableSitemap();
    }
  },
};
