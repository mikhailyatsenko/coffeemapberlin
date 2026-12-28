import { JournalArticleCard } from 'entities/JournalArticle';
import { strapiClient } from 'shared/config/strapiClient';
import { useGetArticlesQuery } from 'shared/generated/graphql';
import { SIMPLE_PAGE_TAGS } from 'shared/lib/pageTags';
import { PageHead } from 'shared/ui/PageHead';
import { JournalSkeleton } from '../components';
import cls from './JournalPage.module.scss';

export const JournalPage = () => {
  const { data, loading, error } = useGetArticlesQuery({
    client: strapiClient,
  });

  const articles = data?.articles ?? [];

  const renderContent = () => {
    if (loading) {
      return <JournalSkeleton />;
    }

    if (error) {
      return (
        <p className={cls.state} role="alert">
          We couldn&apos;t load the journal right now. Please try again in a moment.
        </p>
      );
    }

    if (articles.length === 0) {
      return <p className={cls.state}>Journal entries will appear here soon.</p>;
    }

    return (
      <div className={cls.grid}>
        {articles.map((article) => (
          <JournalArticleCard key={article.documentId} article={article} />
        ))}
      </div>
    );
  };

  return (
    <main className={`${cls.JournalPage} container`}>
      <PageHead tags={SIMPLE_PAGE_TAGS.journal} />
      <section className={cls.hero}>
        <h1 className={cls.kicker}>Journal</h1>
        {/* <h1>Stories from Berlin&apos;s specialty coffee scene</h1>
        <p className={cls.subtitle}>
          Brew guides, neighborhood walk-throughs, interviews with baristas, and everything else we learn while
          exploring the city cup by cup.
        </p> */}
      </section>

      {renderContent()}
    </main>
  );
};
