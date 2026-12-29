import { Suspense } from 'react';
import { FloatingButtons } from 'widgets/FloatingButtons';
import { MainMapLazy } from 'widgets/Map';
import { PlacesList } from 'widgets/PlacesList';
import { EmptyFilterResults, FilterPanel } from 'features/FilterPanel';
import { FloatingFilterButton } from 'features/FloatingFilterButton';
import { EmptySearchResults, SearchPlaces } from 'features/SearchPlaces';
import { hasPopularCollections } from 'shared/lib/collections';
import { countFilters, getMapPath } from 'shared/lib/mapAddress';
import { buildMainTags } from 'shared/lib/pageTags';
import { type Place } from 'shared/stores/places';
import { Loader } from 'shared/ui/Loader';
import { PageHead } from 'shared/ui/PageHead';
import { useAllPlaces } from '../api/useAllPlaces';
import { useFilteredPlaces } from '../api/useFilteredPlaces';
import { ErrorLoadingPlaces } from '../components/ErrorLoadingPlaces';
import { PopularRow } from '../components/PopularRow';
import { getMapTarget } from '../lib/getMapTarget';
import { useKeptMapView } from '../model/useKeptMapView';
import { useMapAddress } from '../model/useMapAddress';
import { useShownPlaces } from '../model/useShownPlaces';
import cls from './MainPage.module.scss';

const NO_PLACES: Place[] = [];

export const MainPage = () => {
  const { addressFilters, searchQuery, changeSearch, applyFilters, resetFilters } = useMapAddress();
  const allPlaces = useAllPlaces();
  const filtered = useFilteredPlaces(addressFilters);
  const { places, shownPlaces, placesKey, showFavorites, favoritesQuantity } = useShownPlaces({
    filterResult: filtered.shown,
    searchQuery,
  });

  const addressPath = getMapPath(addressFilters);

  const { filters } = filtered;
  const result = filtered.shown?.result;
  const activeFilterCount = countFilters(filters);
  const hasActiveFilters = activeFilterCount > 0;
  const isFilterResult = hasActiveFilters && Array.isArray(result);

  const error = allPlaces.error ?? filtered.error;
  const keptMapView = useKeptMapView({ path: addressPath, placesKey, isMapClosed: Boolean(error) });

  // Before every Place has loaded, "nothing found" and the number of found ones may still be wrong
  const isResultKnown = result === 'all' ? allPlaces.isComplete : result !== undefined;
  const mapTarget = getMapTarget({
    placesKey,
    isTyping: searchQuery.trim() !== addressFilters.searchQuery.trim(),
    // Favorites are chosen from all Places, whatever the Filters.
    isComplete: showFavorites ? allPlaces.isComplete : isResultKnown,
  });
  const showEmptyResults = isFilterResult && result?.length === 0;
  const showEmptySearchResults = !showEmptyResults && isResultKnown && places.length > 0 && shownPlaces.length === 0;

  const isPopularRowShown = !hasActiveFilters && !searchQuery.trim() && !showFavorites;

  const listedPlaces = showEmptyResults ? NO_PLACES : shownPlaces;
  const placesGeo = { type: 'FeatureCollection' as const, features: listedPlaces };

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
        {showEmptyResults && <EmptyFilterResults onResetFilters={resetFilters} />}
        {showEmptySearchResults && (
          <EmptySearchResults
            query={searchQuery}
            onClear={() => {
              changeSearch('');
            }}
          />
        )}
        {/* Also without Places: the list has to know that another set was shown in between. */}
        <PlacesList places={listedPlaces} placesKey={placesKey} />
        <Suspense fallback={null}>
          <MainMapLazy placesGeo={placesGeo} initialView={keptMapView} {...mapTarget} />
        </Suspense>
      </main>
      {/* The space is kept even while the row is hidden or loads, so that the button never moves. */}
      <div className={hasPopularCollections() ? cls.belowPopularRow : undefined}>
        <FloatingButtons showFavorites={showFavorites} favoritesQuantity={favoritesQuantity} />
      </div>
      <FilterPanel
        appliedFilters={filters}
        addressKey={getMapPath({ ...addressFilters, searchQuery: '' })}
        onApplyFilters={applyFilters}
        onResetFilters={resetFilters}
      />
    </>
  );
};
