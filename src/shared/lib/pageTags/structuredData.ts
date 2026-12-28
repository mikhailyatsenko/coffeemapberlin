import { SITE_NAME, SITE_URL } from '../../constants/site.js';

/** One piece of schema.org data. An `undefined` value is left out of the page. */
export interface StructuredData {
  '@context': 'https://schema.org';
  '@type': string;
  [property: string]: unknown;
}

export const buildStructuredData = (type: string, properties: Record<string, unknown>): StructuredData => ({
  '@context': 'https://schema.org',
  '@type': type,
  ...properties,
});

interface Crumb {
  name: string;
  /** Without the site's address. */
  path: string;
}

/** Where a page sits on the site: the main page, then `crumbs`, the page itself last. */
export const buildBreadcrumbs = (crumbs: Crumb[]) =>
  buildStructuredData('BreadcrumbList', {
    itemListElement: [{ name: SITE_NAME, path: '' }, ...crumbs].map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  });
