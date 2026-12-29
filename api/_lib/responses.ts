import { NOT_FOUND_TAGS } from '../../src/shared/lib/pageTags/index.js';
import { NOT_FOUND_CONTENT, renderFooter } from './content.js';
import type { Page } from './pages.js';
import { fillTemplate } from './template.js';

const FOUND_CDN_CACHE = 'max-age=3600, stale-while-revalidate=86400';
/** Shorter, so that a new page doesn't stay missing, nor one without its links stay so. */
const BRIEF_CDN_CACHE = 'max-age=300';

const UNCACHED = { 'cache-control': 'no-store' };

const htmlResponse = (html: string, status: number, cacheHeaders: Record<string, string>) =>
  new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', ...cacheHeaders } });

/** Vercel's CDN keeps the answer; the browser asks again each time, so it never mixes two deployments. */
const cachedByCdn = (cdnCache: string) => ({
  'cache-control': 'public, max-age=0, must-revalidate',
  'vercel-cdn-cache-control': cdnCache,
});

export const foundPage = (template: string, { totals, content, ...page }: Page) =>
  htmlResponse(
    fillTemplate(template, { ...page, content: content + renderFooter(totals ?? []) }),
    200,
    cachedByCdn(totals ? FOUND_CDN_CACHE : BRIEF_CDN_CACHE),
  );

/** Without the footer's links: search engines don't follow them from here, and an unknown address is answered without the API. */
export const notFoundPage = (template: string) =>
  htmlResponse(
    fillTemplate(template, { tags: NOT_FOUND_TAGS, content: NOT_FOUND_CONTENT }),
    404,
    cachedByCdn(BRIEF_CDN_CACHE),
  );

/** The page as it was before the function: React does all the work. */
export const plainPage = (template: string) => htmlResponse(template, 200, UNCACHED);

export const foundSitemap = (xml: string) =>
  new Response(xml, {
    headers: { 'content-type': 'application/xml; charset=utf-8', ...cachedByCdn(FOUND_CDN_CACHE) },
  });

/** Search engines keep the last sitemap they got and ask again later. */
export const unavailableSitemap = () =>
  new Response('The sitemap is not available right now.\n', {
    status: 503,
    headers: { 'content-type': 'text/plain; charset=utf-8', ...UNCACHED },
  });
