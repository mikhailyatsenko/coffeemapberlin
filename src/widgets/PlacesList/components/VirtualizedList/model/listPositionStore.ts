import { create } from 'zustand';
import { type ListAnchor, type ListLayout } from '../types';

interface ListPosition {
  placesKey: string;
  layout: ListLayout;
  anchor: ListAnchor | null;
}

interface ListPositionState {
  /** Of the last set shown only: any other set starts at its top. In memory, so a reload starts there too. */
  position: ListPosition | null;
  /** Measured heights of the cards in the vertical list, by Place id. */
  heights: Map<string, number>;
}

export const useListPositionStore = create<ListPositionState>(() => ({ position: null, heights: new Map() }));

export const getListPosition = () => useListPositionStore.getState().position;

export const setListPosition = (position: ListPosition) => {
  useListPositionStore.setState({ position });
};

export const getCardHeights = () => useListPositionStore.getState().heights;
