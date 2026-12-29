import { type Position } from 'geojson';
import { type GetPlacesQuery } from 'shared/generated/graphql';

export type Place = GetPlacesQuery['places']['places'][number];

export interface PlacesState {
  places: Place[];
  showFavorites: boolean;
  currentPlacePosition: Position | null;

  // Simplified loading state
  hasInitialBatchLoaded: boolean;
  hasMoreBatchLoaded: boolean;
}
