import { Link } from 'react-router-dom';
import { BackToMapLink } from 'features/BackToMapLink';
import { RoutePaths } from 'shared/constants';
import { NOT_FOUND_TAGS } from 'shared/lib/pageTags';
import { PageHead } from 'shared/ui/PageHead';
import cls from './NotFoundPage.module.scss';

export const NotFoundPage = () => {
  return (
    <section className={`${cls.NotFoundPage} container`} aria-labelledby="not-found-title">
      <PageHead tags={NOT_FOUND_TAGS} />
      <meta name="prerender-status-code" content="404" />
      <h1 id="not-found-title" className={cls.title}>
        Page not found
      </h1>
      <p className={cls.description}>The page you are looking for doesn’t exist or may have been moved.</p>

      <div className={cls.actions}>
        <BackToMapLink className={cls.primaryAction} aria-label="Go to homepage">
          Go to homepage
        </BackToMapLink>
        <Link to={`/${RoutePaths.contacts}`} className={cls.secondaryAction} aria-label="Contact us">
          Contact us
        </Link>
      </div>

      <p className={cls.code} aria-hidden="true">
        Error code: 404
      </p>
    </section>
  );
};
