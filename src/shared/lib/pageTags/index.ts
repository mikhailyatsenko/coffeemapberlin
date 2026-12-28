// The HTML function imports this module too, and Vercel builds it without Vite: everything under it uses
// relative imports with a .js extension, never the path aliases, and stays free of React, Apollo and browser APIs.
export { buildArticleTags, type ArticleTagsInput } from './articleTags.js';
export { getClosedMark, getCurrentHours, isPermanentlyClosed, type BusinessStatusValue } from './closedMark.js';
export { buildCollectionTags, getCollectionTitle } from './collectionTags.js';
export { buildMainTags } from './mainTags.js';
export { getMetaTags, type MetaTag } from './metaTags.js';
export { buildNeighborhoodTags, getNeighborhoodTitle, type NeighborhoodTagsInput } from './neighborhoodTags.js';
export { NOT_FOUND_TAGS } from './notFoundTags.js';
export { buildPlaceTags, type PlaceTagsInput } from './placeTags.js';
export { PRIVATE_PAGE_TAGS } from './privatePageTags.js';
export { getRatingText } from './ratingText.js';
export { SIMPLE_PAGE_TAGS } from './simplePageTags.js';
export { serializeStructuredData } from './structuredData.js';
export type { PageTags } from './types.js';
