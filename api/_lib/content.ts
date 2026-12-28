import { getWeeklyHours } from '../../src/shared/lib/openingHours/index.js';
import { getClosedMark, getCurrentHours, getRatingText } from '../../src/shared/lib/pageTags/index.js';
import { getArticlePath, getJournalPath, getNeighborhoodPath, getPlacePath } from '../../src/shared/lib/paths/index.js';
import { sortPlaces } from '../../src/shared/lib/sortPlaces/index.js';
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

export const renderPlaceContent = (place: Place) => {
  const { name, address, description, neighborhood, features, businessStatus } = place;
  const closedMark = getClosedMark(businessStatus);
  const openingHours = getCurrentHours(place);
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
    section(
      'Opening hours',
      hours.map((item) => `${item.day}: ${item.hours}`),
    ),
    neighborhood ? `<p><a href="${getNeighborhoodPath(neighborhood)}">${escapeHtml(neighborhood)}</a></p>` : '',
    '</main>',
  ].join('');
};

/** Its Places in the order of the page's full list. */
export const renderNeighborhoodContent = ({ name, places }: Neighborhood) => {
  const items = sortPlaces(places).map(({ id, properties }) => {
    const link = `<a href="${getPlacePath(id)}">${escapeHtml(properties.name)}</a>`;
    return `<li>${link}${properties.address ? `, ${escapeHtml(properties.address)}` : ''}</li>`;
  });

  return `<main><h1>Best Coffee Places in ${escapeHtml(name)}</h1><ul>${items.join('')}</ul></main>`;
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

export const NOT_FOUND_CONTENT =
  '<main><h1>Page not found</h1><p>The page you are looking for doesn’t exist or may have been moved.</p>' +
  '<p><a href="/">Go to homepage</a></p></main>';
