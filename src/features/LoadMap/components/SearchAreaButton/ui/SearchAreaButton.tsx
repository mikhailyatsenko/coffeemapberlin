import { MAP_BUTTON } from 'shared/lib/mapCover';
import { SEARCH_AREA_BUTTON } from '../../../constants';
import { type Spot } from '../../../lib/searchArea';
import cls from './SearchAreaButton.module.scss';

interface SearchAreaButtonProps {
  /** The middle of its top side on the map; `null` while there is no button. */
  spot: Spot | null;
  onClick: () => void;
}

/** Comes over the map once the person has moved it, and is read out then. */
export const SearchAreaButton = ({ spot, onClick }: SearchAreaButtonProps) => (
  // Always in the page: a status that comes together with its text isn't announced.
  <div role="status" className={cls.status} style={spot ? { left: spot.x, top: spot.y } : undefined}>
    {spot && (
      <button type="button" className={cls.button} style={SEARCH_AREA_BUTTON} onClick={onClick} {...MAP_BUTTON}>
        Search this area
      </button>
    )}
  </div>
);
