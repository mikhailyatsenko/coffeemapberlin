// The HTML function imports this module too, and Vercel builds it without Vite: everything under it uses
// relative imports with a .js extension, never the path aliases, and stays free of React, Apollo and browser APIs.
export { NOT_FOUND_TAGS } from './notFoundTags.js';
export { buildPlaceTags, type PlaceTagsInput } from './placeTags.js';
export { getRatingText } from './ratingText.js';
export type { OpenGraphTags, PageTags } from './types.js';
