import { SITE_NAME, SITE_URL } from '../../constants/site.js';
import { getArticlePath } from '../paths/index.js';
import type { PageTags } from './types.js';

interface ArticleImage {
  url: string;
}

export interface ArticleTagsInput {
  title: string;
  slug: string;
  description?: string | null;
  coverImage?: ArticleImage | null;
  seo?: {
    metaTitle?: string | null;
    metaDescription?: string | null;
    canonicalURL?: string | null;
    metaImage?: ArticleImage | null;
  } | null;
}

/** The Article's SEO fields win; an empty one falls back to the Article itself. */
export const buildArticleTags = ({ title, slug, description, coverImage, seo }: ArticleTagsInput): PageTags => ({
  title: seo?.metaTitle || `${title} | Journal | ${SITE_NAME}`,
  description: seo?.metaDescription || description || undefined,
  canonical: seo?.canonicalURL || `${SITE_URL}${getArticlePath(slug)}`,
  image: seo?.metaImage?.url || coverImage?.url,
});
