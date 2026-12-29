import { type AppliedValue } from 'shared/lib/mapAddress';
import { getPlacesCount } from 'shared/lib/placesCount';

interface ResultsViewOptions {
  appliedValues: AppliedValue[];
  searchQuery: string;
  showFavorites: boolean;
  /** Whether the Places shown are still those of other Filters. */
  isLoading: boolean;
  /** How many Places are shown; `undefined` while more of them may still load. */
  shownCount: number | undefined;
}

/** Which rows and messages go with the Places shown, and what a screen reader is told about them. */
export const getResultsView = ({
  appliedValues,
  searchQuery,
  showFavorites,
  isLoading,
  shownCount,
}: ResultsViewOptions) => {
  const isSearching = Boolean(searchQuery.trim());
  const hasAppliedRow = appliedValues.length > 0 && !showFavorites;
  const placesCount = isLoading ? undefined : shownCount;
  const isEmpty = placesCount === 0;

  const getAnnouncement = () => {
    if (!hasAppliedRow || placesCount === undefined) return '';
    // Search announces its number itself.
    if (isSearching) return isEmpty ? 'Nothing found with your filters on' : '';
    return isEmpty
      ? `No places match: ${appliedValues.map(({ name }) => name).join(', ')}`
      : getPlacesCount(placesCount);
  };

  return {
    hasAppliedRow,
    hasPopularRow: appliedValues.length === 0 && !isSearching && !showFavorites,
    placesCount,
    isEmptyByFilters: hasAppliedRow && isEmpty && !isSearching,
    isEmptyBySearch: isEmpty && isSearching,
    announcement: getAnnouncement(),
  };
};
