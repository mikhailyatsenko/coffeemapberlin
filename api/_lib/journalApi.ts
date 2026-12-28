import type { Article as StrapiArticle } from '../../src/shared/generated/graphql.js';
import type { ArticleTagsInput } from '../../src/shared/lib/pageTags/index.js';
import { askStrapi } from './graphql.js';

const ARTICLES_QUERY = /* GraphQL */ `
  query ArticlesHtml {
    articles {
      title
      slug
      description
    }
  }
`;

const ARTICLE_QUERY = /* GraphQL */ `
  query ArticleHtml($slug: String!) {
    articles(filters: { slug: { eq: $slug } }) {
      title
      slug
      description
      content
      publishedAt
      coverImage {
        url
      }
      seo {
        metaTitle
        metaDescription
        canonicalURL
        metaImage {
          url
        }
      }
    }
  }
`;

export type ArticleSummary = Pick<StrapiArticle, 'title' | 'slug' | 'description'>;

export type Article = ArticleTagsInput & Pick<StrapiArticle, 'content'>;

interface ArticlesAnswer<Item> {
  articles?: Item[] | null;
}

const askForArticles = async <Item>(query: string, variables?: Record<string, string>) => {
  const { articles } = await askStrapi<ArticlesAnswer<Item>>(query, variables);
  if (!articles) throw new Error('Strapi answered without a list of Articles');
  return articles;
};

/** The Articles the Journal page shows. Throws when Strapi doesn't answer. */
export const fetchArticles = async () => await askForArticles<ArticleSummary>(ARTICLES_QUERY);

/** The Article, or null when there is none. Throws when Strapi gives no answer to that. */
export const fetchArticle = async (slug: string): Promise<Article | null> => {
  const articles = await askForArticles<Article>(ARTICLE_QUERY, { slug });
  return articles[0] ?? null;
};
