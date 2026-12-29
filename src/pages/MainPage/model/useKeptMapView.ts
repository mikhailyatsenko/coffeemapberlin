import { useLayoutEffect, useRef, useState } from 'react';
import { getKeptMapView, openMap, setMapPath } from 'shared/stores/lastMap';

/**
 * The view to open the map with: the one it was left with since the last reload, if the main page opens with the same
 * Filters and Search. Keeps the address up to date for the way back from other pages.
 */
export const useKeptMapView = (path: string) => {
  const [view] = useState(() => getKeptMapView(path));
  const isOpenRef = useRef(false);

  useLayoutEffect(() => {
    if (isOpenRef.current) setMapPath(path);
    else openMap(path);
    isOpenRef.current = true;
  }, [path]);

  return view;
};
