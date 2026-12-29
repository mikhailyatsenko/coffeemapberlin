import { create } from 'zustand';
import { RoutePaths } from 'shared/constants';
import { type LastMapState } from '../types';

export const useLastMapStore = create<LastMapState>(() => ({
  path: RoutePaths.main,
  view: null,
  placesKey: null,
  settledKey: null,
}));
