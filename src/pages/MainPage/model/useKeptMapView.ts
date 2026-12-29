import { useLayoutEffect, useRef, useState } from 'react';
import { getKeptMapView, getMapView, openMap, setMapPath, setMapPlacesKey } from 'shared/stores/lastMap';

interface KeptMapViewOptions {
  /** `null` while one Place is shown: that view is never kept, and leaves the last one alone. */
  path: string | null;
  placesKey: string | null;
  /** Whether an error stands in place of the map. */
  isMapClosed: boolean;
}

/**
 * The view to open the map with: the one it was left with since the last reload, if the main page opens with the same
 * Filters and Search. Keeps the address and the shown set of Places up to date for the way back from other pages.
 */
export const useKeptMapView = ({ path, placesKey, isMapClosed }: KeptMapViewOptions) => {
  const [view, setView] = useState(() => (path === null ? null : getKeptMapView(path)));
  const isOpenRef = useRef(false);

  useLayoutEffect(() => {
    if (path === null) {
      isOpenRef.current = false;
      return;
    }
    if (isOpenRef.current) setMapPath(path);
    else openMap(path);
    isOpenRef.current = true;
  }, [path]);

  // After the map is opened: that needs the set it was left with.
  useLayoutEffect(() => {
    if (placesKey !== null) setMapPlacesKey(placesKey);
  }, [placesKey]);

  // The page stays, so the map opens after the error where it was, whatever the address.
  useLayoutEffect(() => {
    if (isMapClosed) setView(getMapView());
  }, [isMapClosed]);

  return view;
};
