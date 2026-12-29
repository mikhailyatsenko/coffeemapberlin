import { useId } from 'react';
import { Link } from 'react-router-dom';
import { useCollectionTotalsQuery } from 'shared/generated/graphql';
import { type CollectionLinkState, getPopularCollections } from 'shared/lib/collections';
import { THEME_ICONS } from '../constants';
import cls from './PopularRow.module.scss';

const LINK_STATE: CollectionLinkState = { source: 'main' };

/** Hand-picked Collections in one line over the map. Nothing while their counts load, when that fails or without any. */
export const PopularRow = () => {
  const titleId = useId();
  const { data } = useCollectionTotalsQuery();
  const collections = getPopularCollections(data?.collections ?? []);
  if (collections.length === 0) return null;

  return (
    <nav className={cls.row} aria-labelledby={titleId}>
      <h2 id={titleId} className={cls.title}>
        Popular
      </h2>
      <ul className={cls.links}>
        {collections.map(({ path, theme, ortsteil }) => {
          const Icon = THEME_ICONS[theme.slug];
          return (
            <li key={path}>
              <Link to={path} state={LINK_STATE} className={cls.link}>
                <Icon className={cls.icon} aria-hidden="true" />
                {theme.label} · {ortsteil.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
