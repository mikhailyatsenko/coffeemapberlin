import { create } from 'zustand';

import { type PlacesState } from '../types';

export const usePlacesStore = create<PlacesState>(() => ({
  places: [],
  showFavorites: false,
  placeToShow: null,
  hasInitialBatchLoaded: false,
  hasMoreBatchLoaded: false,
  refreshId: null,
}));
