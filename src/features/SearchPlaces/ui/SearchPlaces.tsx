import { memo, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from 'react';
import { MAP_COVER } from 'shared/lib/mapCover';
import { useKeyboardInset } from '../lib/useKeyboardInset';
import cls from './SearchPlaces.module.scss';

interface SearchPlacesProps {
  query: string;
  onQueryChange: (query: string) => void;
  /** Left out while it isn't known yet. */
  resultsCount?: number;
  /** Rendered to the right of the input, e.g. the filters button */
  addon?: ReactNode;
}

const SearchPlacesComponent = ({ query, onQueryChange, resultsCount, addon }: SearchPlacesProps) => {
  const isSearching = query.trim().length > 0;
  const [isFocused, setIsFocused] = useState(false);

  // Keep the results list visible above the mobile keyboard while typing
  useKeyboardInset(isFocused);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onQueryChange(e.target.value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      onQueryChange('');
    }
  };

  return (
    <div className={cls.searchPlaces} role="search" {...MAP_COVER}>
      <div className={cls.field}>
        <svg className={cls.searchIcon} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          className={cls.input}
          type="search"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setIsFocused(true);
          }}
          onBlur={() => {
            setIsFocused(false);
          }}
          placeholder="Name, address, neighborhood"
          aria-label="Search coffee shops by name, address or neighborhood"
          autoComplete="off"
          enterKeyHint="search"
        />
        {isSearching && resultsCount !== undefined && (
          <span className={cls.resultsCount} aria-live="polite">
            {resultsCount} found
          </span>
        )}
        {query && (
          <button
            className={cls.clearButton}
            type="button"
            onClick={() => {
              onQueryChange('');
            }}
            aria-label="Clear search"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>
      {addon}
    </div>
  );
};

export const SearchPlaces = memo(SearchPlacesComponent);
