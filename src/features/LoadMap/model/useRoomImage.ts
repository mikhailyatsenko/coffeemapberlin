import { useEffect } from 'react';
import { type MapRef } from 'react-map-gl/maplibre';
import { ROOM_IMAGE_ID } from '../lib/layers';

/** Given before the layers ask for it: the map would hold back the circles until its own icons load. */
export const useRoomImage = (map: MapRef | null) => {
  useEffect(() => {
    // A reused map has it already.
    if (!map || map.hasImage(ROOM_IMAGE_ID)) return;
    map.addImage(ROOM_IMAGE_ID, { width: 1, height: 1, data: new Uint8Array(4) });
  }, [map]);
};
