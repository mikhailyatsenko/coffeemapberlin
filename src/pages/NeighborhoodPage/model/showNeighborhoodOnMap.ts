import { setFilters, setSearchQuery } from 'shared/stores/filters';
import { setShowFavorites } from 'shared/stores/places';

interface MapFilters {
  featureIds?: string[];
  minRating?: number;
}

/**
 * Sets the map to show exactly these Places of the Neighborhood: the Neighborhood,
 * the Features and the minimum Rating as Filters, with no Search or Favorites on top.
 */
export const showNeighborhoodOnMap = (neighborhood: string, { featureIds = [], minRating = 0 }: MapFilters = {}) => {
  setFilters({ neighborhood: [neighborhood], selectedFeatureIds: featureIds, minRating });
  setSearchQuery('');
  setShowFavorites(false);
};
