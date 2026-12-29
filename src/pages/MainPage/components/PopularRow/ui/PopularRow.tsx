import { Link } from 'react-router-dom';
import { useCollectionTotalsQuery } from 'shared/generated/graphql';
import { type CollectionLinkState, getPopularCollections } from 'shared/lib/collections';
import { ChipRow } from '../../ChipRow';
import { THEME_ICONS } from '../constants';
import cls from './PopularRow.module.scss';

const LINK_STATE: CollectionLinkState = { source: 'main' };

/** Hand-picked Collections in one line over the map. Nothing while their counts load, when that fails or without any. */
export const PopularRow = () => {
  const { data } = useCollectionTotalsQuery();
  const collections = getPopularCollections(data?.collections ?? []);
  if (collections.length === 0) return null;

  return (
    <ChipRow as="nav" label="Popular" title={<h2>Popular</h2>}>
      {collections.map(({ path, theme, ortsteil }) => {
        const Icon = THEME_ICONS[theme.slug];
        return (
          <li key={path}>
            <Link to={path} state={LINK_STATE}>
              <Icon className={cls.icon} aria-hidden="true" />
              {theme.label} · {ortsteil.name}
            </Link>
          </li>
        );
      })}
    </ChipRow>
  );
};
