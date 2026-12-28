import { buildPlaceTags } from '../src/shared/lib/pageTags/index.js';
import { renderPlaceContent } from './_lib/content.js';
import { fetchPlace } from './_lib/placeApi.js';
import { foundPage, notFoundPage, plainPage } from './_lib/responses.js';
import { readTemplate } from './_lib/template.js';

/** From the visitor's address or, should the platform pass that instead, from the rewrite's: /api/place?id=… */
const getPlaceId = (request: Request) => {
  const { pathname, searchParams } = new URL(request.url);
  const idInPath = /^\/place\/([^/]+)\/?$/.exec(pathname)?.[1];
  if (!idInPath) return searchParams.get('id');

  try {
    return decodeURIComponent(idInPath);
  } catch {
    return null;
  }
};

/** Answers /place/:id with the Place's own tags and content (docs/adr/0003). */
export default {
  async fetch(request: Request): Promise<Response> {
    const template = await readTemplate();

    try {
      const placeId = getPlaceId(request);
      const place = placeId ? await fetchPlace(placeId) : null;
      return place ? foundPage(template, buildPlaceTags(place), renderPlaceContent(place)) : notFoundPage(template);
    } catch (error) {
      console.error('Place page answered with the plain index.html:', error);
      return plainPage(template);
    }
  },
};
