import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { type Filters, NO_FILTERS } from 'shared/lib/mapAddress';
import { setShowFavorites } from 'shared/stores/places';

interface FilterActionsOptions {
  /** The Filters that apply now. */
  filters: Filters;
  applyFilters: (filters: Filters) => void;
  applyInsteadOfSearch: (filters: Filters) => void;
}

/** What the buttons over the map do with the Filters; those that go away with it leave the focus on the Filters button. */
export const useFilterActions = ({ filters, applyFilters, applyInsteadOfSearch }: FilterActionsOptions) => {
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const applyAndLeave = (next: Filters) => {
    applyFilters(next);
    filterButtonRef.current?.focus();
  };

  return {
    filterButtonRef,
    applyAndLeave,
    clearFilters: () => {
      applyAndLeave(NO_FILTERS);
    },
    /** For a suggestion: this Neighborhood instead of the chosen ones and of Search. */
    showNeighborhood: (name: string) => {
      // The Filters button isn't there while Favorites are shown.
      flushSync(() => {
        setShowFavorites(false);
      });
      applyInsteadOfSearch({ ...filters, neighborhood: [name] });
      filterButtonRef.current?.focus();
    },
  };
};
