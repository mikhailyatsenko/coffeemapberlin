import type { AppRoutes } from '../src/shared/constants/routes.js';
import { findRoute } from './_lib/findRoute.js';
import { PAGES, PLAIN_PAGES } from './_lib/pages.js';
import { foundPage, notFoundPage, plainPage } from './_lib/responses.js';
import { readTemplate } from './_lib/template.js';

const PAGE_ROUTES = Object.keys(PAGES) as AppRoutes[];

/** The visitor's address or, should the platform pass that instead, the rewrite's: /api/page?path=… */
const getPathname = (request: Request) => {
  const { pathname, searchParams } = new URL(request.url);
  return pathname === '/api/page' ? searchParams.get('path') ?? pathname : pathname;
};

/** Answers every address that is no file and no app page: with its own tags and content, or with 404 (docs/adr/0003). */
export default {
  async fetch(request: Request): Promise<Response> {
    const template = await readTemplate();
    const pathname = getPathname(request);
    if (findRoute(pathname, PLAIN_PAGES)) return plainPage(template);

    const found = findRoute(pathname, PAGE_ROUTES);
    try {
      const page = found && (await PAGES[found.route]?.(...found.parameters));
      return page ? foundPage(template, page.tags, page.content) : notFoundPage(template);
    } catch (error) {
      console.error(`Page ${found?.route} answered with the plain index.html:`, error);
      return plainPage(template);
    }
  },
};
