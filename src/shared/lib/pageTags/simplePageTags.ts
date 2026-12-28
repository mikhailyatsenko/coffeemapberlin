import { AppRoutes, RoutePaths } from '../../constants/routes.js';
import { SITE_NAME, SITE_URL } from '../../constants/site.js';
import type { PageTags } from './types.js';

const pageTags = (route: AppRoutes, title: string, description: string): PageTags => {
  const path = RoutePaths[route];
  return { title, description, canonical: path === '/' ? SITE_URL : `${SITE_URL}/${path}` };
};

/** Public pages whose tags don't depend on data. index.html has the main page's title and description too. */
export const SIMPLE_PAGE_TAGS = {
  main: pageTags(
    AppRoutes.MAIN,
    SITE_NAME,
    'Discover top coffee shops in Berlin. Easily find your perfect coffee spot on our map.',
  ),
  about: pageTags(
    AppRoutes.ABOUT,
    `About | ${SITE_NAME}`,
    'Berlin Coffee Map helps you discover coffee places across the city: browse photos, read reviews and share your own experiences.',
  ),
  contacts: pageTags(
    AppRoutes.CONTACTS,
    `Contact | ${SITE_NAME}`,
    'Get in touch with Berlin Coffee Map. We’re open for any suggestion or just to have a chat.',
  ),
  journal: pageTags(
    AppRoutes.JOURNAL,
    `Journal | ${SITE_NAME}`,
    'Stories, insights, brewing tips, café discoveries, and everything related to the world of coffee.',
  ),
  suggest: pageTags(
    AppRoutes.SUGGEST_PLACE,
    `Suggest a Place | ${SITE_NAME}`,
    'Know a good coffee place in Berlin that isn’t on the map yet? Tell us about it.',
  ),
  privacy: pageTags(
    AppRoutes.PRIVACY,
    `Privacy Policy | ${SITE_NAME}`,
    'How Berlin Coffee Map collects, uses and safeguards information when you use the site.',
  ),
  disclaimer: pageTags(
    AppRoutes.DISCLAIMER,
    `Disclaimer | ${SITE_NAME}`,
    'What to keep in mind when using Berlin Coffee Map: the accuracy of its information, external links, reviews and opinions.',
  ),
};
