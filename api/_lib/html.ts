import { SITE_NAME } from '../../src/shared/constants/site.js';
import type { PageTags } from '../../src/shared/lib/pageTags/index.js';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Safe both as element text and inside a quoted attribute. */
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ENTITIES[char]);

const metaTag = (attribute: 'name' | 'property', key: string, content: string) =>
  `<meta ${attribute}="${key}" content="${escapeHtml(content)}">`;

export const renderHeadTags = ({ title, description, canonical, robots, openGraph }: PageTags) =>
  [
    `<title>${escapeHtml(title)}</title>`,
    description && metaTag('name', 'description', description),
    robots && metaTag('name', 'robots', robots),
    canonical && `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    ...(openGraph
      ? [
          metaTag('property', 'og:type', 'website'),
          metaTag('property', 'og:site_name', SITE_NAME),
          metaTag('property', 'og:title', openGraph.title),
          metaTag('property', 'og:description', openGraph.description),
          metaTag('property', 'og:url', openGraph.url),
          openGraph.image && metaTag('property', 'og:image', openGraph.image),
        ]
      : []),
  ]
    .filter(Boolean)
    .join('\n  ');
