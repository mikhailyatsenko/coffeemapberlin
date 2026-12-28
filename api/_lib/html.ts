import { getMetaTags, type MetaTag, type PageTags } from '../../src/shared/lib/pageTags/index.js';
import { toScriptJson } from '../../src/shared/lib/scriptJson/index.js';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Safe both as element text and inside a quoted attribute. */
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ENTITIES[char]);

const renderAttributes = (attributes: MetaTag) =>
  (Object.entries(attributes) as Array<[string, string]>)
    .map(([name, value]) => `${name}="${escapeHtml(value)}"`)
    .join(' ');

export const renderHeadTags = (tags: PageTags) =>
  [
    `<title>${escapeHtml(tags.title)}</title>`,
    ...(tags.canonical ? [`<link rel="canonical" href="${escapeHtml(tags.canonical)}">`] : []),
    ...getMetaTags(tags).map((meta) => `<meta ${renderAttributes(meta)}>`),
    ...(tags.structuredData ?? []).map((data) => `<script type="application/ld+json">${toScriptJson(data)}</script>`),
  ].join('\n  ');

/** Data for React, out of the way of its root, which React empties on start. */
export const renderEmbeddedData = (id: string, data: unknown) =>
  `<script type="application/json" id="${id}">${toScriptJson(data)}</script>`;
