import { strapiClient } from 'shared/config/strapiClient';
import { useCollectionTotalsQuery, useGetArticleLinksQuery } from 'shared/generated/graphql';
import { getRelatedCollections, type Collection } from 'shared/lib/collections';

/** Other Collections and the Articles to go to from this one. Those that are loading or failed to load are left out. */
export const useMoreLinks = (collection: Collection) => {
  const { articles: slugs } = collection;
  const { data: totalsData } = useCollectionTotalsQuery();
  const { data: articlesData } = useGetArticleLinksQuery({
    client: strapiClient,
    variables: { slugs: [...slugs] },
    skip: slugs.length === 0,
  });

  return {
    ...getRelatedCollections(collection, totalsData?.collections ?? []),
    // In the order named; one that no longer exists is skipped.
    articles: slugs.flatMap((slug) => articlesData?.articles.find((article) => article.slug === slug) ?? []),
  };
};
