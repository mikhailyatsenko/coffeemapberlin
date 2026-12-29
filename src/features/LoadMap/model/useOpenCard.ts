import { useCallback, useEffect, useRef, useState } from 'react';
import { type MapRef } from 'react-map-gl/maplibre';
import { type PlacesDataWithGeo } from 'shared/types';
import { PLACE_ZOOM } from '../constants';
import { getMarkerOffset, getMaxCardWidth, getShiftIntoSight } from '../lib/cardPlacement';

type Place = PlacesDataWithGeo['features'][number];

interface OpenCard {
  id: string;
  coordinates: [number, number];
  /** `nudge` moves the map only if the card isn't wholly in sight; the others bring the map to the Place. */
  motion: 'nudge' | 'fly' | 'jump';
}

/** The card of one of the shown Places, and the map's move that brings it into sight. */
export const useOpenCard = (map: MapRef | null, places: Place[]) => {
  const [openCard, setOpenCard] = useState<OpenCard | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const openPlace = openCard && places.find(({ id }) => id === openCard.id);
  // The Place left the shown set, and its card must not come back with it.
  if (openCard && !openPlace) setOpenCard(null);

  // Once the card is there to be measured.
  useEffect(() => {
    const card = cardRef.current;
    if (!map || !openCard || !card) return;
    const { coordinates, motion } = openCard;
    const limitWidth = () => {
      card.style.maxWidth = `${getMaxCardWidth(map)}px`;
    };
    limitWidth();

    const nudge = () => {
      const { x, y } = getShiftIntoSight(map, card);
      if (x !== 0 || y !== 0) map.panBy([-x, -y]);
    };
    if (motion === 'nudge') {
      nudge();
    } else {
      const target = {
        center: coordinates,
        zoom: Math.max(PLACE_ZOOM, map.getZoom()),
        offset: getMarkerOffset(map, card, coordinates),
      };
      if (motion === 'fly') map.flyTo(target);
      // Under `prefers-reduced-motion` the library jumps instead, without the offset.
      if (motion === 'jump' || !map.isMoving()) map.easeTo({ ...target, duration: 0 });
    }
    // The page's opening isn't the person's action, so it leaves the focus alone. The card may still be out of sight.
    if (motion !== 'jump') card.querySelector('a')?.focus({ preventScroll: true });

    // A turned phone, a resized window.
    const handleResize = () => {
      limitWidth();
      if (!map.isMoving()) nudge();
    };
    map.on('resize', handleResize);
    return () => {
      map.off('resize', handleResize);
    };
  }, [map, openCard]);

  const open = useCallback((place: Place, motion: OpenCard['motion']) => {
    const [longitude, latitude] = place.geometry.coordinates;
    setOpenCard({ id: place.id, coordinates: [longitude, latitude], motion });
  }, []);
  const close = useCallback(() => {
    setOpenCard(null);
  }, []);

  return { openPlace: openPlace ?? null, cardRef, open, close };
};
