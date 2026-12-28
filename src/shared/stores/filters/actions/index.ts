import { useFiltersStore } from '../hooks';
import { type FiltersState } from '../types';

export const setMinRating = (minRating: number) => {
  useFiltersStore.setState({ minRating });
};

export const toggleNeighborhood = (neighborhood: string) => {
  useFiltersStore.setState((state) => {
    const isSelected = state.neighborhood.includes(neighborhood);
    return {
      neighborhood: isSelected
        ? state.neighborhood.filter((n) => n !== neighborhood)
        : [...state.neighborhood, neighborhood],
    };
  });
};

export const setNeighborhood = (neighborhood: string[]) => {
  useFiltersStore.setState({ neighborhood });
};

export const toggleFeature = (featureId: string) => {
  useFiltersStore.setState((state) => {
    const isSelected = state.selectedFeatureIds.includes(featureId);
    return {
      selectedFeatureIds: isSelected
        ? state.selectedFeatureIds.filter((id) => id !== featureId)
        : [...state.selectedFeatureIds, featureId],
    };
  });
};

export const setSelectedFeatureIds = (selectedFeatureIds: string[]) => {
  useFiltersStore.setState({ selectedFeatureIds });
};

export const setFilterPanelOpen = (isOpen: boolean) => {
  useFiltersStore.setState({ isFilterPanelOpen: isOpen });
};

export const setSearchQuery = (searchQuery: string) => {
  useFiltersStore.setState({ searchQuery });
};

export const resetFilters = () => {
  setFilters({ minRating: 0, neighborhood: [], selectedFeatureIds: [] });
};

/** Replaces all three Filters at once. */
export const setFilters = ({
  minRating,
  neighborhood,
  selectedFeatureIds,
}: Pick<FiltersState, 'minRating' | 'neighborhood' | 'selectedFeatureIds'>) => {
  useFiltersStore.setState({ minRating, neighborhood, selectedFeatureIds });
};
