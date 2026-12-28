import { Link } from 'react-router-dom';
import { type Collection, type CollectionLinkState, type LinkedCollection } from 'shared/lib/collections';
import cls from './CollectionLinks.module.scss';

const LINK_STATE: CollectionLinkState = { source: 'collection' };

interface CollectionLinksProps {
  collections: LinkedCollection[];
  /** What tells these Collections apart: their theme or their Ortsteil. */
  getName: (collection: Collection) => string;
  onOpen: (collection: Collection) => void;
}

/** Other Collections with how many Places each has. */
export const CollectionLinks = ({ collections, getName, onOpen }: CollectionLinksProps) => (
  <ul>
    {collections.map((collection) => (
      <li key={collection.path}>
        <Link
          to={collection.path}
          state={LINK_STATE}
          onClick={() => {
            onOpen(collection);
          }}
        >
          {getName(collection)} <span className={cls.total}>{collection.total}</span>
        </Link>
      </li>
    ))}
  </ul>
);
