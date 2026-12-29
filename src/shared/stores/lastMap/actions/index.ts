import { useLastMapStore } from '../hooks';
import { type MapView } from '../types';

/** The view the map was left with, if the main page opens at the address it was left at. */
export const getKeptMapView = (path: string) => {
  const state = useLastMapStore.getState();
  return state.path === path ? state.view : null;
};

/**
 * The main page opens: another address than the last one starts with the default view. A kept view holds for the set it
 * was left with, even if the map had no time to move to it.
 */
export const openMap = (path: string) => {
  const view = getKeptMapView(path);
  const placesKey = view && useLastMapStore.getState().placesKey;
  useLastMapStore.setState({ path, view, placesKey, settledKey: placesKey });
};

/** The address changes while the main page is open; the map stays as it is. */
export const setMapPath = (path: string) => {
  useLastMapStore.setState({ path });
};

export const setMapView = (view: MapView) => {
  useLastMapStore.setState({ view });
};

export const getMapView = () => useLastMapStore.getState().view;

export const setMapPlacesKey = (placesKey: string) => {
  useLastMapStore.setState({ placesKey });
};

export const getSettledKey = () => useLastMapStore.getState().settledKey;

/** The map's view now holds for this set of Places. */
export const settleMap = (settledKey: string) => {
  useLastMapStore.setState({ settledKey });
};
