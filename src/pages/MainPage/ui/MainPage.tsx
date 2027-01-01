import { Suspense } from 'react';
import { FloatingButtons } from 'widgets/FloatingButtons';
import { MainMapLazy } from 'widgets/Map';
import { PlacesList } from 'widgets/PlacesList';
import { EmptyFilterResults, FilterPanel } from 'features/FilterPanel';
import { FloatingFilterButton } from 'features/FloatingFilterButton';
import { EmptySearchResults, SearchPlaces } from 'features/SearchPlaces';
import { getMapPath, hasFilters } from 'shared/lib/mapAddress';
import { buildMainTags } from 'shared/lib/pageTags';
import { Loader } from 'shared/ui/Loader';
import { PageHead } from 'shared/ui/PageHead';
import { useAllPlaces } from '../api/useAllPlaces';
import { useFilteredPlaces } from '../api/useFilteredPlaces';
import { ErrorLoadingPlaces } from '../components/ErrorLoadingPlaces';
import { FilterRow } from '../components/FilterRow';
import { OnePlace } from '../components/OnePlace';
import { SearchSuggestions } from '../components/SearchSuggestions';
import { getMapTarget } from '../lib/getMapTarget';
import { getResultsView } from '../lib/getResultsView';
import { useActiveSearch } from '../model/useActiveSearch';
import { useAddressPlace } from '../model/useAddressPlace';
import { useFilterActions } from '../model/useFilterActions';
import { useKeptMapView } from '../model/useKeptMapView';
import { useMapAddress } from '../model/useMapAddress';
import { useNearMe } from '../model/useNearMe';
import { usePlaceToShow } from '../model/usePlaceToShow';
import { useShownPlaces } from '../model/useShownPlaces';
import { useSuggestions } from '../model/useSuggestions';
import cls from './MainPage.module.scss';

const NONE: string[] = [];

export const MainPage = () => {
  const {
    addressFilters,
    searchQuery,
    changeSearch,
    applyFilters,
    applyInsteadOfSearch,
    resetFilters,
    searchArea,
    showNearest,
    leaveNearest,
    clearAll,
  } = useMapAddress();
  const { near, isLocating, locate, cancel, toggle } = useNearMe({
    isAsked: addressFilters.nearMe,
    area: addressFilters.area,
    onFound: showNearest,
    onTurnOff: leaveNearest,
  });
  const position = near?.position ?? null;
  const allPlaces = useAllPlaces();
  const addressPlace = useAddressPlace({
    placeId: addressFilters.placeId,
    isSearching: Boolean(searchQuery.trim()),
    isComplete: allPlaces.isComplete,
  });
  const filtered = useFilteredPlaces(addressFilters, addressPlace);
  const {
    places,
    filterPlaces,
    foundPlaces,
    shownPlaces,
    shownArea,
    placesKey,
    isOnePlace,
    showFavorites,
    favoritesQuantity,
  } = useShownPlaces({ filterResult: filtered.shown, searchQuery, near });

  const { filters, appliedValues } = filtered;
  const result = filtered.shown?.result;

  const { isActive: isSearchActive, endSearch, areaProps } = useActiveSearch();
  const suggestions = useSuggestions({
    isSearchActive,
    searchQuery,
    places,
    appliedNeighborhoods: showFavorites ? NONE : filters.neighborhood,
  });
  const hasSuggestions = suggestions.length > 0;

  const error = allPlaces.error ?? filtered.error;
  // Neither the view of the map nor the position in the list is kept then.
  const isPlaceAsked = addressPlace.isAsked && !showFavorites;
  const keptKey = isPlaceAsked || isOnePlace ? null : placesKey;
  const keptMapView = useKeptMapView({
    path: isPlaceAsked ? null : getMapPath({ ...addressFilters, placeId: null }),
    placesKey: keptKey,
    isMapClosed: Boolean(error),
  });
  const placeToShow = usePlaceToShow({ showFavorites, filterPlaces });

  // Before every Place has loaded, "nothing found" and the number of found ones may still be wrong
  const isResultKnown = result === 'all' ? allPlaces.isComplete : result !== undefined;
  const mapTarget = getMapTarget({
    placesKey,
    isTyping: searchQuery.trim() !== addressFilters.searchQuery.trim(),
    // Favorites are chosen from all Places, whatever the Filters.
    isComplete: showFavorites ? allPlaces.isComplete : isResultKnown,
    isOnePlace,
    area: shownArea,
  });
  // Not while another set is on its way: the map goes to that one.
  const canSearchArea = !isOnePlace && !showFavorites && !filtered.isLoading;
  const view = getResultsView({
    appliedValues,
    placeName: addressPlace.place?.properties.name,
    isPlacePending: addressPlace.isPending,
    searchQuery,
    showFavorites,
    isNear: near !== null,
    isLocating,
    isLoading: filtered.isLoading,
    shownCount: isResultKnown ? shownPlaces.length : undefined,
    suggestionsCount: suggestions.length,
  });
  // Whatever Search and Favorites show meanwhile, so that the counts of the message are asked for once.
  const isFilterResultEmpty = hasFilters(filters) && !filtered.isLoading && isResultKnown && filterPlaces.length === 0;

  const placesGeo = { type: 'FeatureCollection' as const, features: shownPlaces };

  const { filterButtonRef, applyAndLeave, clearFilters, clearAllAndLeave, searchAreaAndLeave, showNeighborhood } =
    useFilterActions({
      filters,
      applyFilters,
      applyInsteadOfSearch,
      clearAll: () => {
        cancel();
        clearAll();
      },
      searchArea,
    });

  const filterButton = !showFavorites && (
    <FloatingFilterButton activeFilterCount={appliedValues.length} buttonRef={filterButtonRef} inline />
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
        <div {...areaProps}>
          <SearchPlaces
            query={searchQuery}
            onQueryChange={changeSearch}
            resultsCount={isResultKnown ? shownPlaces.length : undefined}
            addon={filterButton}
          />
          {hasSuggestions && (
            <SearchSuggestions
              suggestions={suggestions}
              onNeighborhood={(name) => {
                endSearch();
                showNeighborhood(name);
              }}
            />
          )}
        </div>
        {view.onePlaceName !== undefined && <OnePlace name={view.onePlaceName} onClose={clearFilters} />}
        {view.hasFilterRow && (
          <FilterRow
            filters={filters}
            appliedValues={appliedValues}
            placesCount={view.placesCount}
            hasPopular={view.hasPopular}
            isNear={near !== null}
            isLocating={isLocating}
            onApply={applyFilters}
            onLeave={applyAndLeave}
            onToggleNear={toggle}
            onClearAll={clearAllAndLeave}
          />
        )}
        {/* Always in the page: a status that comes together with its text isn't announced. */}
        <p role="status" className="sr-only">
          {view.announcement}
        </p>
        {isFilterResultEmpty && (
          <EmptyFilterResults
            key={getMapPath(filters)}
            appliedValues={appliedValues}
            isHidden={!view.isEmptyByFilters}
            onApply={applyAndLeave}
            onReset={clearFilters}
          />
        )}
        {view.isEmptyBySearch && (
          <EmptySearchResults
            query={searchQuery}
            onClear={() => {
              changeSearch('');
            }}
            onSearchAll={view.isFiltered ? clearFilters : undefined}
          />
        )}
        {/* Also without Places: the list has to know that another set was shown in between. */}
        <PlacesList places={shownPlaces} placesKey={keptKey} position={position} />
        <Suspense fallback={null}>
          <MainMapLazy
            placesGeo={placesGeo}
            initialView={keptMapView}
            placeToShow={placeToShow}
            areaPlaces={canSearchArea ? foundPlaces : null}
            onSearchArea={searchAreaAndLeave}
            position={position}
            isLocating={isLocating}
            onLocate={locate}
            {...mapTarget}
          />
        </Suspense>
      </main>
      {/* The space is kept even while no row of chips is shown, so that the button never moves. */}
      <div className={cls.belowChipRow}>
        <FloatingButtons showFavorites={showFavorites} favoritesQuantity={favoritesQuantity} />
      </div>
      <FilterPanel
        appliedFilters={filters}
        addressKey={getMapPath({ ...addressFilters, searchQuery: '', nearMe: false })}
        onApplyFilters={applyFilters}
        onResetFilters={resetFilters}
      />
    </>
  );
};
