import { Link } from 'react-router-dom';
import { RoutePaths } from 'shared/constants';
import { type Collection } from 'shared/lib/collections';
import { getNeighborhoodPath } from 'shared/lib/paths';
import cls from './Breadcrumbs.module.scss';

export const Breadcrumbs = ({ collection: { ortsteil, theme } }: { collection: Collection }) => (
  <nav aria-label="Breadcrumbs" className={cls.nav}>
    <ol className={cls.list}>
      <li>
        <Link to={RoutePaths.main}>Map</Link>
      </li>
      <li>
        <Link to={getNeighborhoodPath(ortsteil.neighborhood)}>{ortsteil.neighborhood}</Link>
      </li>
      <li aria-current="page">
        {theme.label}, {ortsteil.name}
      </li>
    </ol>
  </nav>
);
