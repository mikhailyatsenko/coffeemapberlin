import { create } from 'zustand';
import { type FiltersState } from '../types';

export const useFiltersStore = create<FiltersState>(() => ({
  isFilterPanelOpen: false,
}));
