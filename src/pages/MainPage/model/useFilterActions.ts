import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { type Area } from 'shared/lib/area';
import { type Filters, NO_FILTERS } from 'shared/lib/mapAddress';
import { setShowFavorites } from 'shared/stores/places';

interface FilterActionsOptions {
  /** The Filters that apply now. */
  filters: Filters;
  applyFilters: (filters: Filters) => void;
  applyInsteadOfSearch: (filters: Filters) => void;
  clearAll: () => void;
  searchArea: (area: Area) => void;
}

/** What the buttons over the map do with the Filters; those that go away with it leave the focus on the Filters button. */
export const useFilterActions = ({
  filters,
  applyFilters,
  applyInsteadOfSearch,
  clearAll,
  searchArea,
}: FilterActionsOptions) => {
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
    clearAllAndLeave: () => {
      clearAll();
      filterButtonRef.current?.focus();
    },
    /** The button on the map goes away once pressed. */
    searchAreaAndLeave: (area: Area) => {
      searchArea(area);
      filterButtonRef.current?.focus({ preventScroll: true });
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
