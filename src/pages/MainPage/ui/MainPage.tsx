import { useCallback, useMemo, Suspense } from 'react';
import { FloatingButtons } from 'widgets/FloatingButtons';
import { MainMapLazy } from 'widgets/Map';
import { PlacesList } from 'widgets/PlacesList';
import { EmptyFilterResults, FilterPanel } from 'features/FilterPanel';
import { FloatingFilterButton } from 'features/FloatingFilterButton';
import { EmptySearchResults, SearchPlaces, filterPlacesByName } from 'features/SearchPlaces';
import { useGetPlacesQuery, useFilteredPlacesLazyQuery } from 'shared/generated/graphql';
import { hasPopularCollections } from 'shared/lib/collections';
import { buildMainTags } from 'shared/lib/pageTags';
import { useAuthStore } from 'shared/stores/auth';
import { toFilteredPlacesVariables, useFiltersStore } from 'shared/stores/filters';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';

import {
  setPlaces,
  usePlacesStore,
  PAGE_SIZE,
  INITIAL_OFFSET,
  setShowFavorites,
  setInitialBatchLoaded,
  setMoreBatchLoaded,
  type Place,
} from 'shared/stores/places';
import { Loader } from 'shared/ui/Loader';
import { PageHead } from 'shared/ui/PageHead';
import { ErrorLoadingPlaces } from '../components/ErrorLoadingPlaces/ui/ErrorLoadingPlaces';
import { PopularRow } from '../components/PopularRow';
import { useApplyFiltersOnArrival } from '../hooks/useApplyFiltersOnArrival';
import cls from './MainPage.module.scss';

export const MainPage = () => {
  const places = usePlacesStore((state) => state.places);
  const filteredPlaces = usePlacesStore((state) => state.filteredPlaces);
  const showFavorites = usePlacesStore((state) => state.showFavorites);
  const hasInitialBatchLoaded = usePlacesStore((state) => state.hasInitialBatchLoaded);
  const hasMoreBatchLoaded = usePlacesStore((state) => state.hasMoreBatchLoaded);
  const user = useAuthStore((state) => state.user);
  const guestFavIds = useGuestFavoritesStore((s) => s.ids);

  // Use separate selectors to avoid creating new objects on each render
  const minRating = useFiltersStore((state) => state.minRating);
  const neighborhood = useFiltersStore((state) => state.neighborhood);
  const selectedFeatureIds = useFiltersStore((state) => state.selectedFeatureIds);
  const searchQuery = useFiltersStore((state) => state.searchQuery);

  // Check if filters are active
  const hasActiveFilters = useMemo(
    () => minRating > 0 || neighborhood.length > 0 || selectedFeatureIds.length > 0,
    [minRating, neighborhood, selectedFeatureIds],
  );
  // Counts kinds of Filters, not selected values, so the badge stays short however many Features are chosen
  const activeFilterCount =
    (minRating > 0 ? 1 : 0) + (neighborhood.length > 0 ? 1 : 0) + (selectedFeatureIds.length > 0 ? 1 : 0);

  // Indicate loading only for initial data loading. More data is loading in the background.
  const appendUniquePlaces = useCallback((incomingPlaces?: Place[] | null, isInitial?: boolean) => {
    if (!incomingPlaces?.length) {
      return;
    }
    setPlaces((prev) => {
      if (!prev.length) {
        return incomingPlaces;
      }

      const existingIds = new Set(prev.map((place) => place.id));
      const newPlaces = incomingPlaces.filter((place) => {
        if (!existingIds.has(place.id)) {
          existingIds.add(place.id);
          return true;
        }
        return false;
      });

      return isInitial ? [...newPlaces, ...prev] : [...prev, ...newPlaces];
    });
  }, []);

  const { loading: initialLoading, error: initialError } = useGetPlacesQuery({
    skip: hasInitialBatchLoaded,
    variables: { limit: PAGE_SIZE, offset: INITIAL_OFFSET },
    onCompleted: (data) => {
      appendUniquePlaces(data?.places.places, true);
      setInitialBatchLoaded(true);
    },
  });

  const { error: moreBatchError } = useGetPlacesQuery({
    skip: hasMoreBatchLoaded,
    variables: { offset: PAGE_SIZE },
    onCompleted: (data) => {
      appendUniquePlaces(data?.places.places);
      setMoreBatchLoaded(true);
    },
  });

  // Show error if initial query fails
  const hasError = initialError || moreBatchError;

  // Filtered places query - using lazy query to control when it executes
  const [fetchFilteredPlaces, { loading: filteredLoading }] = useFilteredPlacesLazyQuery({
    onCompleted: (data) => {
      // Always set filteredPlaces, even if empty array, to distinguish from "no filters applied"
      usePlacesStore.setState({ filteredPlaces: data?.filteredPlaces.places || [] });
    },
  });

  const handleApplyFilters = useCallback(() => {
    if (hasActiveFilters) {
      fetchFilteredPlaces({ variables: toFilteredPlacesVariables({ minRating, neighborhood, selectedFeatureIds }) });
    } else {
      // Clear filtered places if no active filters
      usePlacesStore.setState({ filteredPlaces: null });
    }
  }, [hasActiveFilters, minRating, neighborhood, selectedFeatureIds, fetchFilteredPlaces]);

  const applyFiltersOnArrival = useCallback(() => {
    // Results of the Filters from an earlier visit would show until the current ones load.
    usePlacesStore.setState({ filteredPlaces: null });
    handleApplyFilters();
  }, [handleApplyFilters]);
  useApplyFiltersOnArrival(applyFiltersOnArrival);

  const handleResetFilters = useCallback(() => {
    // Clear filtered places when filters are reset
    usePlacesStore.setState({ filteredPlaces: null });
  }, []);

  const favoritePlaces = useMemo(() => {
    return places.filter((place) => place.properties.isFavorite);
  }, [places]);

  const placesToDisplay = useMemo(() => {
    if (showFavorites) {
      if (!user && guestFavIds.length) {
        const favIdsSet = new Set(guestFavIds);
        return places.filter((obj) => favIdsSet.has(obj.id));
      }
      if (favoritePlaces.length) {
        return favoritePlaces;
      }
      setShowFavorites(false);
    }
    // If filters are active and filteredPlaces is an empty array, return empty array
    // If filters are active and filteredPlaces has items, return filteredPlaces
    // If no filters are active (filteredPlaces is null), return all places
    if (hasActiveFilters && filteredPlaces !== null) {
      return filteredPlaces || [];
    }
    return places;
  }, [showFavorites, filteredPlaces, places, user, favoritePlaces, guestFavIds, hasActiveFilters]);

  const searchedPlaces = useMemo(
    () => filterPlacesByName(placesToDisplay, searchQuery),
    [placesToDisplay, searchQuery],
  );

  // Check if we should show empty results message
  const showEmptyResults = hasActiveFilters && filteredPlaces !== null && filteredPlaces.length === 0;
  const showEmptySearchResults = !showEmptyResults && places.length > 0 && searchedPlaces.length === 0;

  const isPopularRowShown = !hasActiveFilters && !searchQuery.trim() && !showFavorites;

  const placesGeo = {
    type: 'FeatureCollection' as const,
    features: showEmptyResults ? [] : searchedPlaces,
  };

  // Like the old dot, the count shows only once the Filters' results have loaded
  const filterButton = !showFavorites && (
    <FloatingFilterButton activeFilterCount={filteredPlaces !== null ? activeFilterCount : 0} inline />
  );

  // Every Place, not only those that Filters, Search or Favorites leave: search engines read the page as it opens.
  const pageHead = <PageHead tags={buildMainTags(hasError ? [] : places)} />;

  if (hasError) {
    return (
      <>
        {pageHead}
        <ErrorLoadingPlaces error={initialError || moreBatchError} />
      </>
    );
  }

  return (
    <>
      {pageHead}
      <main>
        {(initialLoading || filteredLoading) && <Loader />}
        <SearchPlaces resultsCount={searchedPlaces.length} addon={filterButton} />
        {isPopularRowShown && <PopularRow />}
        {showEmptyResults ? (
          <EmptyFilterResults onResetFilters={handleResetFilters} />
        ) : (
          <>
            {showEmptySearchResults && <EmptySearchResults query={searchQuery} />}
            <PlacesList places={searchedPlaces} />
          </>
        )}
        <Suspense fallback={null}>
          <MainMapLazy placesGeo={placesGeo} />
        </Suspense>
      </main>
      {/* The space is kept even while the row is hidden or loads, so that the button never moves. */}
      <div className={hasPopularCollections() ? cls.belowPopularRow : undefined}>
        <FloatingButtons
          showFavorites={showFavorites}
          favoritesQuantity={favoritePlaces.length || (!user ? guestFavIds.length : 0)}
        />
      </div>
      <FilterPanel
        hasActiveFilters={hasActiveFilters}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
      />
    </>
  );
};
