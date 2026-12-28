import ReactMarkdown from 'react-markdown';
import { Link, useParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import { strapiClient } from 'shared/config/strapiClient';
import { useGetArticleQuery } from 'shared/generated/graphql';
import { buildArticleTags } from 'shared/lib/pageTags';
import { getJournalPath } from 'shared/lib/paths';
import { PageHead, PendingPageHead } from 'shared/ui/PageHead';
import { JournalArticleSkeleton } from '../components';
import { getCoverImageUrl } from '../lib/getCoverImageUrl';
import { type JournalArticlePageProps } from '../types';
import cls from './JournalArticlePage.module.scss';

export const JournalArticlePage = ({ notFound }: JournalArticlePageProps) => {
  const { slug } = useParams<{ slug: string }>();

  const {
    data: detailedArticleData,
    loading: isArticleLoading,
    error: articleError,
  } = useGetArticleQuery({
    client: strapiClient,
    variables: { slug: slug ?? '' },
    skip: !slug,
  });

  const article = detailedArticleData?.articles?.[0] ?? null;

  if (isArticleLoading) {
    return (
      <>
        <PendingPageHead />
        <JournalArticleSkeleton />
      </>
    );
  }

  if (articleError) {
    return (
      <main className={`container`}>
        <PendingPageHead />
        <p className={cls.state} role="alert">
          We couldn&apos;t open this journal entry. Please try again later.
        </p>
      </main>
    );
  }

  if (!article) return notFound;

  const coverUrl = getCoverImageUrl(article.coverImage?.formats, article?.coverImage?.url);
  const publishedDate = article.publishedAt ? new Date(article.publishedAt as string).toLocaleDateString() : undefined;

  return (
    <main className={`container`}>
      <PageHead tags={buildArticleTags(article)} />

      <Link to={getJournalPath()} className={cls.breadcrumb}>
        ← Back to Journal
      </Link>

      <section className={cls.hero}>
        <p className={cls.meta}>
          {publishedDate && <span>{publishedDate}</span>}
          {/* {article.author && <span>By {article.author}</span>} */}
        </p>
        <h1 className={cls.heroTitle}>{article.title}</h1>

        {/* {article.tags?.length ? (
          <div className={cls.meta} aria-label="Article tags">
            {article.tags.map((tag) => (
              <span key={`${article.documentId}-${tag}`}>#{tag}</span>
            ))}
          </div>
        ) : null} */}
      </section>

      {coverUrl && (
        <div className={cls.cover}>
          <img src={coverUrl} alt={article.coverImage?.alternativeText ?? article.title} />
        </div>
      )}

      <article className={cls.content}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article?.content ?? ''}</ReactMarkdown>
      </article>
    </main>
  );
};
