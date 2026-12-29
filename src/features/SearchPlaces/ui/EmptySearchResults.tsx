import { memo } from 'react';
import { Link } from 'react-router-dom';
import { RoutePaths } from 'shared/constants';
import { MapNote } from 'shared/ui/MapNote';
import cls from './SearchPlaces.module.scss';

interface EmptySearchResultsProps {
  query: string;
  onClear: () => void;
  /** Left out unless Filters are on: searches without them. */
  onSearchAll?: () => void;
}

const EmptySearchResultsComponent = ({ query, onClear, onSearchAll }: EmptySearchResultsProps) => (
  <MapNote>
    <p className={cls.emptyText}>
      No coffee shops found for <b>“{query.trim()}”</b> by name, address or neighborhood
      {onSearchAll && ', with your filters on'}
    </p>
    <div className={cls.emptyActions}>
      {onSearchAll && (
        <button className={cls.emptyButton} type="button" onClick={onSearchAll}>
          Search all places
        </button>
      )}
      <button className={onSearchAll ? cls.emptySecondaryButton : cls.emptyButton} type="button" onClick={onClear}>
        Clear search
      </button>
    </div>
    {/* With Filters on it may well be on the map. */}
    {!onSearchAll && (
      <p className={cls.emptySuggest}>
        Not on the map yet? <Link to={`/${RoutePaths.suggestPlace}`}>Suggest it</Link>
      </p>
    )}
  </MapNote>
);

export const EmptySearchResults = memo(EmptySearchResultsComponent);
