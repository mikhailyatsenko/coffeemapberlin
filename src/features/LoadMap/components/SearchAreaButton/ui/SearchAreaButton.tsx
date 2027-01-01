import { MAP_BUTTON } from 'shared/lib/mapCover';
import { SEARCH_AREA_BUTTON } from '../../../constants';
import { type ButtonPosition } from '../../../lib/searchArea';
import cls from './SearchAreaButton.module.scss';

interface SearchAreaButtonProps {
  /** The middle of its top side on the map; `null` while there is no button. */
  position: ButtonPosition | null;
  onClick: () => void;
}

/** Comes over the map once the person has moved it, and is read out then. */
export const SearchAreaButton = ({ position, onClick }: SearchAreaButtonProps) => (
  // Always in the page: a status that comes together with its text isn't announced.
  <div role="status" className={cls.status} style={position ? { left: position.x, top: position.y } : undefined}>
    {position && (
      <button type="button" className={cls.button} style={SEARCH_AREA_BUTTON} onClick={onClick} {...MAP_BUTTON}>
        Search this area
      </button>
    )}
  </div>
);
