import { SITE_NAME, SITE_URL } from '../../constants/site.js';
import { getArticlePath, getJournalPath } from '../paths/index.js';
import { buildBreadcrumbs, buildStructuredData } from './structuredData.js';
import type { PageTags } from './types.js';

interface ArticleImage {
  url: string;
}

export interface ArticleTagsInput {
  title: string;
  slug: string;
  description?: string | null;
  /** ISO date and time. */
  publishedAt?: string | null;
  coverImage?: ArticleImage | null;
  seo?: {
    metaTitle?: string | null;
    metaDescription?: string | null;
    canonicalURL?: string | null;
    metaImage?: ArticleImage | null;
  } | null;
}

/** The Article's SEO fields win; an empty one falls back to the Article itself. */
export const buildArticleTags = (article: ArticleTagsInput): PageTags => {
  const { title, slug, publishedAt, seo } = article;
  const path = getArticlePath(slug);
  const url = `${SITE_URL}${path}`;
  const description = seo?.metaDescription || article.description || undefined;
  const image = seo?.metaImage?.url || article.coverImage?.url;

  return {
    title: seo?.metaTitle || `${title} | Journal | ${SITE_NAME}`,
    description,
    canonical: seo?.canonicalURL || url,
    image,
    structuredData: [
      buildBreadcrumbs([
        { name: 'Journal', path: getJournalPath() },
        { name: title, path },
      ]),
      buildStructuredData('Article', {
        headline: title,
        description,
        image,
        datePublished: publishedAt || undefined,
        mainEntityOfPage: url,
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      }),
    ],
  };
};
