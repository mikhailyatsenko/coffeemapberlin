import { useCallback, useEffect, useRef } from 'react';
import { type MapRef, type ViewStateChangeEvent } from 'react-map-gl/maplibre';
import { getMapCover } from 'shared/lib/mapCover';
import { keepsMap } from 'shared/lib/placesKey';
import { getMapView, getSettledKey, type MapView, setMapView, settleMap } from 'shared/stores/lastMap';
import { clearPlaceToShow } from 'shared/stores/places';
import { DEFAULT_VIEW, FIT_DURATION_MS, MAX_FIT_ZOOM, NEAREST_COUNT } from '../constants';
import { getBounds, getFitPadding } from '../lib/fitPlaces';
import { type LoadMapProps } from '../types';
import { type useOpenCard } from './useOpenCard';

interface MapCameraOptions
  extends Pick<LoadMapProps, 'placesGeo' | 'placesKey' | 'fitTo' | 'placeToShow' | 'position'> {
  map: MapRef | null;
  openCard: ReturnType<typeof useOpenCard>['open'];
  closeCard: () => void;
}

const toFlight = ({ longitude, latitude, zoom }: MapView) => ({
  center: [longitude, latitude] as [number, number],
  zoom,
  bearing: 0,
  pitch: 0,
  duration: FIT_DURATION_MS,
});

/**
 * Moves the map: to each new set of Places once, to the person and what is nearest when the set is in order from there,
 * and to a Place that is asked for. In between it is the person's. The
 * library itself jumps instead of flying under `prefers-reduced-motion`.
 */
export const useMapCamera = ({
  map,
  placesGeo: { features },
  placesKey,
  fitTo,
  placeToShow,
  position,
  openCard,
  closeCard,
}: MapCameraOptions) => {
  /** The one Place the map was brought to, by its set's key. Such a view is never kept: it isn't the main page's own. */
  const onePlaceKeyRef = useRef<string | null>(null);
  const isPlacedRef = useRef(false);

  // Before the flight to a Place that is asked for, which wins when both are due.
  useEffect(() => {
    if (!map) return;
    if (placesKey === null || fitTo === null) {
      // The map still stands at the one Place, but its card went with it, so it has to be shown anew.
      if (onePlaceKeyRef.current !== null) onePlaceKeyRef.current = '';
      return;
    }
    const isFirst = !isPlacedRef.current;
    isPlacedRef.current = true;

    if (fitTo === 'place') {
      if (onePlaceKeyRef.current === placesKey || !features.length) return;
      onePlaceKeyRef.current = placesKey;
      openCard(features[0], isFirst ? 'jump' : 'fly');
      return;
    }

    const isAfterOnePlace = onePlaceKeyRef.current !== null;
    onePlaceKeyRef.current = null;
    if (isAfterOnePlace) closeCard();

    const settledKey = getSettledKey();
    if (settledKey === placesKey) {
      const keptView = getMapView();
      if (isAfterOnePlace && keptView) map.flyTo(toFlight(keptView));
      return;
    }
    settleMap(placesKey);
    if (keepsMap(settledKey, placesKey)) return;

    const isOpening = settledKey === null && !isAfterOnePlace;
    if (fitTo === 'berlin') {
      // It opens there by itself.
      if (!isOpening) map.flyTo(toFlight(DEFAULT_VIEW));
      return;
    }
    const duration = isOpening ? 0 : FIT_DURATION_MS;
    if (fitTo !== 'places') {
      const [west, south, east, north] = fitTo;
      // Without margins: the area was all that was seen of the map.
      map.fitBounds([west, south, east, north], {
        padding: getMapCover(map.getContainer()),
        bearing: 0,
        pitch: 0,
        duration,
      });
      return;
    }
    if (!features.length) return;
    const points = features.map(({ geometry }) => geometry.coordinates);
    map.fitBounds(getBounds(position ? [position, ...points.slice(0, NEAREST_COUNT)] : points), {
      padding: getFitPadding(map.getContainer()),
      maxZoom: MAX_FIT_ZOOM,
      bearing: 0,
      pitch: 0,
      duration,
    });
  }, [map, features, placesKey, fitTo, position, openCard, closeCard]);

  /** From now on the view is the person's: the rest of these Places, still loading, must not take the map away. */
  const holdView = useCallback(() => {
    if (placesKey !== null && onePlaceKeyRef.current === null) settleMap(placesKey);
  }, [placesKey]);

  useEffect(() => {
    if (!map || !placeToShow) return;
    // Once for each request.
    clearPlaceToShow();
    const place = features.find(({ id }) => id === placeToShow.id);
    if (!place) return;
    holdView();
    openCard(place, 'fly');
  }, [map, features, placeToShow, holdView, openCard]);

  const handleMove = (event: ViewStateChangeEvent, isByHand: boolean) => {
    // Before `map` is set the library only takes up the last map again, still with the view it had there.
    if (!map || fitTo === 'place' || onePlaceKeyRef.current !== null) return;
    // Not `event.viewState`: after a change of the map's size it may be the one of an earlier page.
    const { lng, lat } = event.target.getCenter();
    setMapView({ longitude: lng, latitude: lat, zoom: event.target.getZoom() });
    if (isByHand) holdView();
  };

  return { holdView, handleMove };
};
