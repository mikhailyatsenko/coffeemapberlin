import { Link } from 'react-router-dom';
import { useCollectionTotalsQuery } from 'shared/generated/graphql';
import { getPopularCollections } from 'shared/lib/collections';
import { COLLECTION_LINK_STATE } from '../../../constants';
import { ChipList, ChipTitle } from '../../ChipRow';
import { THEME_ICONS } from '../constants';
import cls from './PopularRow.module.scss';

/** Hand-picked Collections, at the end of the row of chips. Nothing while their counts load, when that fails or without any. */
export const PopularRow = () => {
  const { data } = useCollectionTotalsQuery();
  const collections = getPopularCollections(data?.collections ?? []);
  if (collections.length === 0) return null;

  return (
    <nav className={cls.popular} aria-label="Popular">
      <ChipTitle>
        <h2>Popular</h2>
      </ChipTitle>
      <ChipList>
        {collections.map(({ path, theme, ortsteil }) => {
          const Icon = THEME_ICONS[theme.slug];
          return (
            <li key={path}>
              <Link to={path} state={COLLECTION_LINK_STATE}>
                <Icon className={cls.icon} aria-hidden="true" />
                {theme.label} · {ortsteil.name}
              </Link>
            </li>
          );
        })}
      </ChipList>
    </nav>
  );
};
