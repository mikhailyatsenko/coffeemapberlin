import { useLastMapStore } from '../hooks';
import { type MapView } from '../types';

/** The view the map was left with, if the main page opens at the address it was left at. */
export const getKeptMapView = (path: string) => {
  const state = useLastMapStore.getState();
  return state.path === path ? state.view : null;
};

/** The main page opens: another address than the last one starts with the default view. */
export const openMap = (path: string) => {
  useLastMapStore.setState({ path, view: getKeptMapView(path) });
};

/** The address changes while the main page is open; the map stays as it is. */
export const setMapPath = (path: string) => {
  useLastMapStore.setState({ path });
};

export const setMapView = (view: MapView) => {
  useLastMapStore.setState({ view });
};
