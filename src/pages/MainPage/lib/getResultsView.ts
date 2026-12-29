import { type AppliedValue } from 'shared/lib/mapAddress';
import { getPlacesCount } from 'shared/lib/placesCount';

interface ResultsViewOptions {
  appliedValues: AppliedValue[];
  /** The one Place the address asks for; `undefined` when it asks for none or that one isn't known. */
  placeName: string | undefined;
  /** Whether that Place may still load. */
  isPlacePending: boolean;
  searchQuery: string;
  showFavorites: boolean;
  /** Whether the Places shown are still those of another choice. */
  isLoading: boolean;
  /** How many Places are shown; `undefined` while more of them may still load. */
  shownCount: number | undefined;
  suggestionsCount: number;
}

/** Which rows and messages go with the Places shown, and what a screen reader is told about them. */
export const getResultsView = ({
  appliedValues,
  placeName,
  isPlacePending,
  searchQuery,
  showFavorites,
  isLoading,
  shownCount,
  suggestionsCount,
}: ResultsViewOptions) => {
  const isSearching = Boolean(searchQuery.trim());
  const onePlaceName = showFavorites ? undefined : placeName;
  const hasAppliedRow = appliedValues.length > 0 && !showFavorites;
  const placesCount = isLoading ? undefined : shownCount;
  const isEmpty = placesCount === 0;

  const getResultAnnouncement = () => {
    if (onePlaceName !== undefined) return `Only ${onePlaceName} is shown`;
    if (!hasAppliedRow || placesCount === undefined) return '';
    // Search announces its number itself.
    if (isSearching) return isEmpty ? 'Nothing found with your filters on' : '';
    return isEmpty
      ? `No places match: ${appliedValues.map(({ name }) => name).join(', ')}`
      : getPlacesCount(placesCount);
  };
  const getSuggestionsAnnouncement = () => {
    if (suggestionsCount === 0) return '';
    return suggestionsCount === 1 ? '1 suggestion' : `${suggestionsCount} suggestions`;
  };

  return {
    /** For the row that says so. */
    onePlaceName,
    hasAppliedRow,
    hasPopularRow:
      appliedValues.length === 0 && onePlaceName === undefined && !isPlacePending && !isSearching && !showFavorites,
    placesCount,
    isEmptyByFilters: hasAppliedRow && isEmpty && !isSearching,
    isEmptyBySearch: isEmpty && isSearching,
    announcement: [getResultAnnouncement(), getSuggestionsAnnouncement()].filter(Boolean).join('. '),
  };
};
