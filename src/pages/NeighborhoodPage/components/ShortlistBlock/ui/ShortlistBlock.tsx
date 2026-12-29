import { useRef } from 'react';
import { type LinkedCollection } from 'shared/lib/collections';
import { getMapPath } from 'shared/lib/mapAddress';
import { SHORTLIST_MIN_RATING, SHORTLISTS } from '../../../constants';
import { type NeighborhoodShortlist } from '../../../types';
import { FullLists } from '../../FullLists';
import { Shelf } from '../../Shelf';
import { SHORTLIST_SHELF_SIZE } from '../constants';
import { useOnFirstView } from '../hooks/useOnFirstView';

interface ShortlistBlockProps {
  shortlist: NeighborhoodShortlist;
  /** The Neighborhood's name as the map's Filters know it. */
  neighborhood: string;
  /** The Collections of the Shortlist's theme. */
  collections: LinkedCollection[];
  onView: () => void;
  onCardOpen: () => void;
  onMapOpen: () => void;
}

/** One Shortlist's top Places, under the Shortlist's anchor, a link to all of them on the map and links to the full lists. */
export const ShortlistBlock = ({
  shortlist,
  neighborhood,
  collections,
  onView,
  onCardOpen,
  onMapOpen,
}: ShortlistBlockProps) => {
  const ref = useRef<HTMLElement>(null);
  useOnFirstView(ref, onView);
  const { title, anchor } = SHORTLISTS[shortlist.id];

  return (
    <Shelf
      ref={ref}
      id={anchor}
      title={title}
      places={shortlist.places}
      columns={SHORTLIST_SHELF_SIZE}
      mapCount={shortlist.total}
      mapPath={getMapPath({
        neighborhood: [neighborhood],
        selectedFeatureIds: shortlist.featureIds,
        minRating: SHORTLIST_MIN_RATING,
      })}
      onMapOpen={onMapOpen}
      onCardOpen={onCardOpen}
    >
      <FullLists collections={collections} />
    </Shelf>
  );
};
