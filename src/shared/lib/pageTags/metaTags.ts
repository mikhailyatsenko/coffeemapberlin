import { SITE_NAME } from '../../constants/site.js';
import type { PageTags } from './types.js';

/** Attributes of a <meta> tag. */
export interface MetaTag {
  name?: string;
  property?: string;
  content: string;
}

/** The page's <meta> tags, for the HTML function and React to write each in its own way. */
export const getMetaTags = ({ title, description, canonical, robots, image }: PageTags): MetaTag[] => {
  const tags: Array<Partial<MetaTag>> = [
    { name: 'description', content: description },
    { name: 'robots', content: robots },
  ];
  if (canonical) {
    tags.push(
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonical },
      { property: 'og:image', content: image },
    );
  }
  return tags.filter((tag): tag is MetaTag => Boolean(tag.content));
};
