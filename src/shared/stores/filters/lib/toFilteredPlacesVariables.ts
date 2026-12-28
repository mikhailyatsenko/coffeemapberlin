import { type FilteredPlacesQueryVariables } from 'shared/generated/graphql';
import { type FiltersState } from '../types';

/** The `filteredPlaces` query variables for the Filters; an unset Filter is left out. */
export const toFilteredPlacesVariables = ({
  minRating,
  neighborhood,
  selectedFeatureIds,
}: Pick<FiltersState, 'minRating' | 'neighborhood' | 'selectedFeatureIds'>): FilteredPlacesQueryVariables => ({
  minRating: minRating > 0 ? minRating : undefined,
  neighborhood: neighborhood.length > 0 ? neighborhood : undefined,
  featureIds: selectedFeatureIds.length > 0 ? selectedFeatureIds : undefined,
});
