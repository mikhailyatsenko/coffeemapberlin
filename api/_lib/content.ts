import { getWeeklyHours } from '../../src/shared/lib/openingHours/index.js';
import { getRatingText } from '../../src/shared/lib/pageTags/index.js';
import { getNeighborhoodPath } from '../../src/shared/lib/paths/index.js';
import { escapeHtml } from './html.js';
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
  const { name, address, description, neighborhood, features, openingHours } = place;
  const hours = openingHours?.length ? getWeeklyHours(openingHours) : [];

  return [
    '<main>',
    `<h1>${escapeHtml(name)}</h1>`,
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

export const NOT_FOUND_CONTENT =
  '<main><h1>Page not found</h1><p>The page you are looking for doesn’t exist or may have been moved.</p>' +
  '<p><a href="/">Go to homepage</a></p></main>';
