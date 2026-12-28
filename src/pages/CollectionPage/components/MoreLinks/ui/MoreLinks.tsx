import { Link } from 'react-router-dom';
import { type Collection } from 'shared/lib/collections';
import { getArticlePath, getNeighborhoodPath } from 'shared/lib/paths';
import { useMoreLinks } from '../../../model/useMoreLinks';
import { CollectionLinks } from '../../CollectionLinks';
import { LinkGroup } from '../../LinkGroup';
import cls from './MoreLinks.module.scss';

interface MoreLinksProps {
  collection: Collection;
  /** Called when another Collection is opened. */
  onCollectionOpen: (target: Collection) => void;
}

/** Where to go from a Collection. */
export const MoreLinks = ({ collection, onCollectionOpen }: MoreLinksProps) => {
  const { ortsteil, theme } = collection;
  const { otherThemes, otherOrtsteile, articles } = useMoreLinks(collection);

  return (
    <div className={cls.groups}>
      <LinkGroup title={`More in ${ortsteil.name}`}>
        {otherThemes.length > 0 && (
          <CollectionLinks collections={otherThemes} getName={(other) => other.theme.label} onOpen={onCollectionOpen} />
        )}
        <Link to={getNeighborhoodPath(ortsteil.neighborhood)} className={cls.neighborhood}>
          All of {ortsteil.neighborhood}
        </Link>
      </LinkGroup>
      {otherOrtsteile.length > 0 && (
        <LinkGroup title={`${theme.label} elsewhere`}>
          <CollectionLinks
            collections={otherOrtsteile}
            getName={(other) => other.ortsteil.name}
            onOpen={onCollectionOpen}
          />
        </LinkGroup>
      )}
      {articles.length > 0 && (
        <LinkGroup title="From the Journal">
          <ul>
            {articles.map(({ slug, title }) => (
              <li key={slug}>
                <Link to={getArticlePath(slug)}>{title}</Link>
              </li>
            ))}
          </ul>
        </LinkGroup>
      )}
    </div>
  );
};
