import { type GetPlacesQuery } from 'shared/generated/graphql';

export type Place = GetPlacesQuery['places']['places'][number];

export interface PlacesState {
  places: Place[];
  showFavorites: boolean;
  /** A Place a card in the list asks the map for; a new object each time. */
  placeToShow: { id: string } | null;

  // Simplified loading state
  hasInitialBatchLoaded: boolean;
  hasMoreBatchLoaded: boolean;

  /** Names the refresh the Places wait for, while they may be out of date; they stay until the new ones are there. */
  refreshId: number | null;
}
