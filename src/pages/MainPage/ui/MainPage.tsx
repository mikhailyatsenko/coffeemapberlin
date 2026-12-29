import { Suspense } from 'react';
import { FloatingButtons } from 'widgets/FloatingButtons';
import { MainMapLazy } from 'widgets/Map';
import { PlacesList } from 'widgets/PlacesList';
import { EmptyFilterResults, FilterPanel } from 'features/FilterPanel';
import { FloatingFilterButton } from 'features/FloatingFilterButton';
import { EmptySearchResults, SearchPlaces } from 'features/SearchPlaces';
import { hasPopularCollections } from 'shared/lib/collections';
import { hasFilters } from 'shared/lib/mapAddress';
import { buildMainTags } from 'shared/lib/pageTags';
import { Loader } from 'shared/ui/Loader';
import { PageHead } from 'shared/ui/PageHead';
import { useAllPlaces } from '../api/useAllPlaces';
import { useFilteredPlaces } from '../api/useFilteredPlaces';
import { ErrorLoadingPlaces } from '../components/ErrorLoadingPlaces/ui/ErrorLoadingPlaces';
import { PopularRow } from '../components/PopularRow';
import { useMapAddress } from '../model/useMapAddress';
import { useShownPlaces } from '../model/useShownPlaces';
import cls from './MainPage.module.scss';

export const MainPage = () => {
  const { addressFilters, searchQuery, changeSearch, applyFilters, resetFilters } = useMapAddress();
  const allPlaces = useAllPlaces();
  const filtered = useFilteredPlaces(addressFilters);
  const { places, shownPlaces, showFavorites, favoritesQuantity } = useShownPlaces({
    filterResult: filtered.result,
    searchQuery,
  });

  const { filters } = filtered;
  const hasActiveFilters = hasFilters(filters);
  const isFilterResult = hasActiveFilters && Array.isArray(filtered.result);
  // Counts kinds of Filters, not selected values, so the badge stays short however many Features are chosen
  const activeFilterCount =
    (filters.minRating > 0 ? 1 : 0) +
    (filters.neighborhood.length > 0 ? 1 : 0) +
    (filters.selectedFeatureIds.length > 0 ? 1 : 0);

  const error = allPlaces.error ?? filtered.error;

  // Before every Place has loaded, "nothing found" and the number of found ones may still be wrong
  const isResultKnown = filtered.result === 'all' ? allPlaces.isComplete : filtered.result !== null;
  const showEmptyResults = isFilterResult && filtered.result?.length === 0;
  const showEmptySearchResults = !showEmptyResults && isResultKnown && places.length > 0 && shownPlaces.length === 0;

  const isPopularRowShown = !hasActiveFilters && !searchQuery.trim() && !showFavorites;

  const placesGeo = {
    type: 'FeatureCollection' as const,
    features: showEmptyResults ? [] : shownPlaces,
  };

  // Like the old dot, the count shows only once the Filters' results have loaded
  const filterButton = !showFavorites && (
    <FloatingFilterButton activeFilterCount={isFilterResult ? activeFilterCount : 0} inline />
  );

  // Every Place, not only those that Filters, Search or Favorites leave: search engines read the page as it opens.
  const pageHead = <PageHead tags={buildMainTags(error ? [] : places)} />;

  if (error) {
    return (
      <>
        {pageHead}
        <ErrorLoadingPlaces error={error} />
      </>
    );
  }

  return (
    <>
      {pageHead}
      <main>
        {(allPlaces.isLoading || filtered.isLoading) && <Loader />}
        <SearchPlaces
          query={searchQuery}
          onQueryChange={changeSearch}
          resultsCount={isResultKnown ? shownPlaces.length : undefined}
          addon={filterButton}
        />
        {isPopularRowShown && <PopularRow />}
        {showEmptyResults ? (
          <EmptyFilterResults onResetFilters={resetFilters} />
        ) : (
          <>
            {showEmptySearchResults && (
              <EmptySearchResults
                query={searchQuery}
                onClear={() => {
                  changeSearch('');
                }}
              />
            )}
            <PlacesList places={shownPlaces} />
          </>
        )}
        <Suspense fallback={null}>
          <MainMapLazy placesGeo={placesGeo} />
        </Suspense>
      </main>
      {/* The space is kept even while the row is hidden or loads, so that the button never moves. */}
      <div className={hasPopularCollections() ? cls.belowPopularRow : undefined}>
        <FloatingButtons showFavorites={showFavorites} favoritesQuantity={favoritesQuantity} />
      </div>
      <FilterPanel appliedFilters={filters} onApplyFilters={applyFilters} onResetFilters={resetFilters} />
    </>
  );
};
