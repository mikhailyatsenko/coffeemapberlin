import { SITE_NAME } from '../../constants/site.js';
import { NO_INDEX } from './robots.js';
import type { PageTags } from './types.js';

export const NOT_FOUND_TAGS: PageTags = {
  title: `404 — Page not found | ${SITE_NAME}`,
  robots: NO_INDEX,
};
