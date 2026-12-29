import { useEffect, useState } from 'react';
import { type LngLatLike, type MapRef, type ViewStateChangeEvent } from 'react-map-gl/maplibre';
import { useWidth } from 'shared/hooks';
import { getSettledKey, setMapView, settleMap } from 'shared/stores/lastMap';
import { setCurrentPlacePosition, usePlacesStore } from 'shared/stores/places';
import { DEFAULT_VIEW, FIT_DURATION_MS, MAX_FIT_ZOOM } from '../constants';
import { getFitPadding, getPlacesBounds } from '../lib/fitPlaces';
import { type LoadMapProps } from '../types';

/**
 * Moves the map: to each new set of Places once, and to a Place that is asked for. In between it is the person's. The
 * library itself jumps instead of flying under `prefers-reduced-motion`.
 */
export const useMapCamera = ({ placesGeo, placesKey, fitTo }: Omit<LoadMapProps, 'initialView'>) => {
  const [map, setMap] = useState<MapRef | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const currentPlacePosition = usePlacesStore((state) => state.currentPlacePosition);
  const screenWidth = useWidth();

  // Before the flight to a Place, which wins when both are due.
  useEffect(() => {
    if (!map || placesKey === null || fitTo === null) return;
    const settledKey = getSettledKey();
    if (settledKey === placesKey) return;
    settleMap(placesKey);

    const isOpening = settledKey === null;
    const motion = { bearing: 0, pitch: 0, duration: isOpening ? 0 : FIT_DURATION_MS };
    if (fitTo === 'berlin') {
      // It opens there by itself.
      if (isOpening) return;
      map.flyTo({ center: [DEFAULT_VIEW.longitude, DEFAULT_VIEW.latitude], zoom: DEFAULT_VIEW.zoom, ...motion });
      return;
    }
    if (!placesGeo.features.length) return;
    map.fitBounds(getPlacesBounds(placesGeo.features), {
      padding: getFitPadding(map.getContainer()),
      maxZoom: MAX_FIT_ZOOM,
      ...motion,
    });
  }, [map, placesGeo.features, placesKey, fitTo]);

  useEffect(() => {
    if (!isMapLoaded || !map || !currentPlacePosition) return;
    if (placesKey !== null) settleMap(placesKey);
    map.flyTo({
      center: currentPlacePosition as LngLatLike,
      zoom: 17,
      offset: [screenWidth < 768 ? 0 : 220, 0],
    });
    // Clear the position after using it to prevent repeated flyTo calls
    setCurrentPlacePosition(null);
  }, [currentPlacePosition, screenWidth, isMapLoaded, map, placesKey]);

  const handleMove = (event: ViewStateChangeEvent) => {
    const { longitude, latitude, zoom } = event.viewState;
    setMapView({ longitude, latitude, zoom });
    // The "Find my location" button marks its moves in its own way.
    const isByPerson = Boolean(event.originalEvent) || 'geolocateSource' in event;
    // While the rest of these Places still loads: their arrival must not take the map away.
    if (isByPerson && placesKey !== null) settleMap(placesKey);
  };

  return {
    map,
    setMap,
    handleLoad: () => {
      setIsMapLoaded(true);
    },
    handleMove,
  };
};
