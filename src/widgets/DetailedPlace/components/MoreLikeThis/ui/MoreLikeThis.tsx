import { useId } from 'react';
import { Link } from 'react-router-dom';
import { type CollectionLinkState, getCollectionLinkText, type LinkedCollection } from 'shared/lib/collections';
import { getNeighborhoodPath } from 'shared/lib/paths';
import cls from './MoreLikeThis.module.scss';

const LINK_STATE: CollectionLinkState = { source: 'place' };

interface MoreLikeThisProps {
  /** Of the Place's Ortsteil; undefined while it isn't known which there are. */
  collections: LinkedCollection[] | undefined;
  /** Whether that is still being asked; the room for the links is kept then. */
  isLoading: boolean;
  /** Where to go when there are none. */
  neighborhood?: string | null;
}

/** Where to find more Places like this one, in one quiet row: its Collections or, without any, its Neighborhood. */
export const MoreLikeThis = ({ collections, isLoading, neighborhood }: MoreLikeThisProps) => {
  const titleId = useId();
  if (!collections) return isLoading ? <div className={cls.pending} /> : null;

  if (collections.length > 0) {
    return (
      <section className={cls.row} aria-labelledby={titleId}>
        <h3 id={titleId} className={cls.title}>
          More like this in {collections[0].ortsteil.name}
          <span aria-hidden="true">:</span>
        </h3>
        <ul className={cls.links}>
          {collections.map(({ path, theme, total }) => (
            <li key={path}>
              <Link to={path} state={LINK_STATE} className={cls.link}>
                {getCollectionLinkText(theme.label, total)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return neighborhood ? (
    <Link to={getNeighborhoodPath(neighborhood)} className={cls.link}>
      More places in {neighborhood}
    </Link>
  ) : null;
};
