import type { Article as StrapiArticle } from '../../src/shared/generated/graphql.js';
import type { ArticleTagsInput } from '../../src/shared/lib/pageTags/index.js';
import { askStrapi, UNHURRIED_TIME_LIMIT_MS, type Variables } from './graphql.js';

const ARTICLES_QUERY = /* GraphQL */ `
  query ArticlesHtml {
    articles {
      title
      slug
      description
    }
  }
`;

const ARTICLE_SLUGS_QUERY = /* GraphQL */ `
  query ArticleSlugs($start: Int!, $limit: Int!) {
    articles(pagination: { start: $start, limit: $limit }, sort: ["documentId:asc"]) {
      slug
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

const askForArticles = async <Item>(query: string, variables?: Variables, timeLimit?: number) => {
  const { articles } = await askStrapi<ArticlesAnswer<Item>>(query, variables, timeLimit);
  if (!articles) throw new Error('Strapi answered without a list of Articles');
  return articles;
};

/** The Articles the Journal page shows. Throws when Strapi doesn't answer. */
export const fetchArticles = async () => await askForArticles<ArticleSummary>(ARTICLES_QUERY);

/** The slugs of all published Articles, for the sitemap and the check of the intros. Throws when Strapi doesn't answer. */
export const fetchArticleSlugs = async () => {
  const slugs: string[] = [];
  let page: Array<Pick<StrapiArticle, 'slug'>>;
  do {
    page = await askForArticles(ARTICLE_SLUGS_QUERY, { start: slugs.length, limit: 100 }, UNHURRIED_TIME_LIMIT_MS);
    slugs.push(...page.map(({ slug }) => slug));
    // Not until a short page: Strapi can have a limit of its own, below the one asked for.
  } while (page.length > 0);
  return slugs;
};

/** The Article, or null when there is none. Throws when Strapi gives no answer to that. */
export const fetchArticle = async (slug: string): Promise<Article | null> => {
  const articles = await askForArticles<Article>(ARTICLE_QUERY, { slug });
  return articles[0] ?? null;
};
