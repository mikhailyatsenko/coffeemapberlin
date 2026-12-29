import type { CollectionIntro } from '../../src/shared/constants/collectionIntros.js';
import { COLLECTION_THEMES } from '../../src/shared/constants/collections.js';
import {
  getCollectionFacts,
  getCollectionLinkText,
  getCollectionsByOrtsteil,
  getNeighborhoodCollections,
  getPlaceCollections,
  getRelatedCollections,
  type Collection,
  type CollectionTotal,
  type LinkedCollection,
} from '../../src/shared/lib/collections/index.js';
import { getWeeklyHours } from '../../src/shared/lib/openingHours/index.js';
import { getClosedMark, getCurrentHours, getRatingText } from '../../src/shared/lib/pageTags/index.js';
import { getArticlePath, getJournalPath, getNeighborhoodPath, getPlacePath } from '../../src/shared/lib/paths/index.js';
import { sortPlaces } from '../../src/shared/lib/sortPlaces/index.js';
import type { CollectionData } from './collectionApi.js';
import { escapeHtml } from './html.js';
import type { Article, ArticleSummary } from './journalApi.js';
import type { Neighborhood } from './neighborhoodApi.js';
import type { Place } from './placeApi.js';

// Plain HTML for readers without JavaScript. It stands in the page until React starts, so it says only what
// React shows as well, and nothing that depends on the visitor or the day: the CDN keeps it.

const section = (title: string, items: string[]) =>
  items.length > 0 ? `<h2>${title}</h2><ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '';

const paragraph = (text?: string | null) => (text ? `<p>${escapeHtml(text)}</p>` : '');

const ratingText = ({ averageRating, ratingCount }: Place) =>
  averageRating && ratingCount
    ? `Average rating: ${getRatingText(averageRating, ratingCount, '/5')}`
    : 'This place has not been rated yet';

const collectionLink = ({ path, total }: LinkedCollection, name: string) =>
  `<a href="${path}">${escapeHtml(getCollectionLinkText(name, total))}</a>`;

/** "More like this", or nothing without Collections. */
const moreLikeThis = (collections: LinkedCollection[]) => {
  if (collections.length === 0) return '';
  const items = collections.map((collection) => `<li>${collectionLink(collection, collection.theme.label)}</li>`);
  return `<h2>More like this in ${escapeHtml(collections[0].ortsteil.name)}</h2><ul>${items.join('')}</ul>`;
};

/** Without `totals` it isn't known which Collections there are, so nothing is said of them. */
export const renderPlaceContent = (place: Place, totals: CollectionTotal[] | null) => {
  const { name, address, description, neighborhood, features, businessStatus } = place;
  const closedMark = getClosedMark(businessStatus);
  const openingHours = getCurrentHours(place);
  const collections = getPlaceCollections(place, totals ?? []);
  const neighborhoodPrefix = totals && collections.length === 0 ? 'More places in ' : '';
  const hours = openingHours.length > 0 ? getWeeklyHours(openingHours) : [];

  return [
    '<main>',
    `<h1>${escapeHtml(name)}${closedMark ? ` <small>${closedMark}</small>` : ''}</h1>`,
    paragraph(address),
    paragraph(ratingText(place)),
    paragraph(description),
    section(
      'Features',
      (features ?? []).map(({ label }) => label),
    ),
    moreLikeThis(collections),
    section(
      'Opening hours',
      hours.map((item) => `${item.day}: ${item.hours}`),
    ),
    neighborhood
      ? `<p><a href="${getNeighborhoodPath(neighborhood)}">${neighborhoodPrefix}${escapeHtml(neighborhood)}</a></p>`
      : '',
    '</main>',
  ].join('');
};

const placeLink = (id: string, name: string) => `<a href="${getPlacePath(id)}">${escapeHtml(name)}</a>`;

const placeList = (places: ReadonlyArray<{ id: string; properties: Pick<Place, 'name' | 'address'> }>) => {
  const items = places.map(
    ({ id, properties: { name, address } }) =>
      `<li>${placeLink(id, name)}${address ? `, ${escapeHtml(address)}` : ''}</li>`,
  );
  return `<ul>${items.join('')}</ul>`;
};

/** One line of links per theme that has Collections there. */
const fullLists = (collections: LinkedCollection[]) =>
  COLLECTION_THEMES.map((theme) => {
    const links = collections
      .filter((collection) => collection.theme === theme)
      .map((collection) => collectionLink(collection, collection.ortsteil.name));
    return links.length > 0 ? `<h2>${escapeHtml(theme.label)}</h2><p>Full lists: ${links.join(' · ')}</p>` : '';
  }).join('');

/** Its Places in the order of the page's full list. */
export const renderNeighborhoodContent = ({ name, places }: Neighborhood, totals: CollectionTotal[] | null) =>
  [
    `<main><h1>Best Coffee Places in ${escapeHtml(name)}</h1>`,
    fullLists(getNeighborhoodCollections(name, totals ?? [])),
    placeList(sortPlaces(places)),
    '</main>',
  ].join('');

export const renderCollectionContent = (
  collection: Collection,
  { places, totals }: CollectionData,
  intro: CollectionIntro = [],
) => {
  const { ortsteil, theme, heading } = collection;
  const { otherThemes, otherOrtsteile } = getRelatedCollections(collection, totals);
  const introText = intro.map((part) =>
    typeof part === 'string' ? escapeHtml(part) : placeLink(part.placeId, part.name),
  );
  const links = [...otherThemes, ...otherOrtsteile].map(
    ({ path, heading: text }) => `<li><a href="${path}">${escapeHtml(text)}</a></li>`,
  );

  return [
    `<main><h1>${escapeHtml(heading)}</h1>`,
    paragraph(getCollectionFacts(theme, places)),
    introText.length > 0 ? `<p>${introText.join('')}</p>` : '',
    placeList(places),
    `<p><a href="${getNeighborhoodPath(ortsteil.neighborhood)}">All of ${escapeHtml(ortsteil.neighborhood)}</a></p>`,
    links.length > 0 ? `<ul>${links.join('')}</ul>` : '',
    '</main>',
  ].join('');
};

export const renderArticleContent = async ({ title, content }: Article) => {
  // Loaded only here, so that the other pages don't wait for the Markdown libraries.
  const { renderMarkdown } = await import('./markdown.js');

  return (
    `<main><p><a href="${getJournalPath()}">Back to Journal</a></p>` +
    `<h1>${escapeHtml(title)}</h1><article>${renderMarkdown(content)}</article></main>`
  );
};

export const renderJournalContent = (articles: ArticleSummary[]) => {
  const items = articles.map(
    ({ title, slug, description }) =>
      `<li><a href="${getArticlePath(slug)}">${escapeHtml(title)}</a>${paragraph(description)}</li>`,
  );

  return `<main><h1>Journal</h1><ul>${items.join('')}</ul></main>`;
};

/** The page's description stands in for its text, which would be a second copy to keep up to date. */
export const renderSimpleContent = (heading: string, text?: string) =>
  `<main><h1>${escapeHtml(heading)}</h1>${paragraph(text)}</main>`;

/** The Ortsteile with their Collections, as in the footer of React; nothing without any. */
export const renderFooter = (totals: CollectionTotal[]) => {
  const groups = getCollectionsByOrtsteil(totals).map(({ ortsteil, collections }) => {
    const links = collections.map(({ path, theme }) => `<li><a href="${path}">${escapeHtml(theme.label)}</a></li>`);
    return `<h2>${escapeHtml(ortsteil.name)}</h2><ul>${links.join('')}</ul>`;
  });
  return groups.length > 0 ? `<footer>${groups.join('')}</footer>` : '';
};

export const NOT_FOUND_CONTENT =
  '<main><h1>Page not found</h1><p>The page you are looking for doesn’t exist or may have been moved.</p>' +
  '<p><a href="/">Go to homepage</a></p></main>';
