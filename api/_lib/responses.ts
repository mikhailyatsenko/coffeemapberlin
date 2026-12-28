import { NOT_FOUND_TAGS, type PageTags } from '../../src/shared/lib/pageTags/index.js';
import { NOT_FOUND_CONTENT } from './content.js';
import { fillTemplate } from './template.js';

const FOUND_CDN_CACHE = 'max-age=3600, stale-while-revalidate=86400';
/** Shorter, so that a new page doesn't stay missing. */
const NOT_FOUND_CDN_CACHE = 'max-age=300';

const htmlResponse = (html: string, status: number, cacheHeaders: Record<string, string>) =>
  new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', ...cacheHeaders } });

/** Vercel's CDN keeps the page; the browser asks again each time, so it never mixes two deployments. */
const cachedByCdn = (cdnCache: string) => ({
  'cache-control': 'public, max-age=0, must-revalidate',
  'vercel-cdn-cache-control': cdnCache,
});

export const foundPage = (template: string, tags: PageTags, content: string) =>
  htmlResponse(fillTemplate(template, tags, content), 200, cachedByCdn(FOUND_CDN_CACHE));

export const notFoundPage = (template: string) =>
  htmlResponse(fillTemplate(template, NOT_FOUND_TAGS, NOT_FOUND_CONTENT), 404, cachedByCdn(NOT_FOUND_CDN_CACHE));

/** The page as it was before the function: React does all the work. */
export const plainPage = (template: string) => htmlResponse(template, 200, { 'cache-control': 'no-store' });
