import { useId } from 'react';
import { Link } from 'react-router-dom';
import { useCollectionTotalsQuery } from 'shared/generated/graphql';
import { type CollectionLinkState, getCollectionsByOrtsteil } from 'shared/lib/collections';
import cls from './CollectionsNav.module.scss';

const LINK_STATE: CollectionLinkState = { source: 'footer' };

/** The Ortsteile with their Collections. Nothing while the counts load, when that fails or without any. */
export const CollectionsNav = () => {
  const id = useId();
  const { data } = useCollectionTotalsQuery();
  const groups = getCollectionsByOrtsteil(data?.collections ?? []);
  if (groups.length === 0) return null;

  return (
    <nav className={cls.collections} aria-label="Collections">
      {groups.map(({ ortsteil, collections }) => {
        const titleId = `${id}-${ortsteil.slug}`;
        return (
          <div key={ortsteil.slug}>
            <h2 id={titleId} className={cls.title}>
              {ortsteil.name}
            </h2>
            <ul aria-labelledby={titleId}>
              {collections.map(({ path, theme }) => (
                <li key={path}>
                  <Link to={path} state={LINK_STATE} className={cls.link}>
                    {theme.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
};
