import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { type CollectionLinkState, getCollectionLinkText, type LinkedCollection } from 'shared/lib/collections';
import cls from './FullLists.module.scss';

const LINK_STATE: CollectionLinkState = { source: 'neighborhood' };

/** One theme's Collections in a Neighborhood, by Ortsteil. Nothing when there are none. */
export const FullLists = ({ collections }: { collections: LinkedCollection[] }) => {
  if (collections.length === 0) return null;

  return (
    <p className={cls.fullLists}>
      Full lists:{' '}
      {collections.map(({ path, ortsteil, total }, index) => (
        <Fragment key={path}>
          {index > 0 && ' · '}
          <Link to={path} state={LINK_STATE} className={cls.link}>
            {getCollectionLinkText(ortsteil.name, total)}
          </Link>
        </Fragment>
      ))}
    </p>
  );
};
