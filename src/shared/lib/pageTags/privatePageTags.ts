import { SITE_NAME } from '../../constants/site.js';
import { NO_INDEX } from './robots.js';

/** Pages for one person or reached by a private link: search engines keep them out. */
export const PRIVATE_PAGE_TAGS = {
  login: { title: SITE_NAME, robots: NO_INDEX },
  confirmEmail: { title: SITE_NAME, robots: NO_INDEX },
  resetPassword: { title: SITE_NAME, robots: NO_INDEX },
  profile: { title: `Account Settings | ${SITE_NAME}`, robots: NO_INDEX },
  myReviews: { title: `My reviews | ${SITE_NAME}`, robots: NO_INDEX },
  suggestionReview: { title: `Review a Place suggestion | ${SITE_NAME}`, robots: NO_INDEX },
};
