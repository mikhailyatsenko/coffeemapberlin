import { type MapRef } from 'react-map-gl/maplibre';
import { type Area, getAreaAround } from 'shared/lib/area';
import { DATA_NOTE_HEIGHT, SEARCH_AREA_BUTTON, SEARCH_AREA_MARGIN } from '../constants';
import { getBoxOnMap, getFreeArea } from './cardPlacement';
import { overlap } from './cardShift';

/** In the map's own pixels. */
export interface ButtonPosition {
  x: number;
  y: number;
}

/** What is seen of the map, also of a turned one; `null` when it is covered whole. */
export const getAreaInSight = (map: MapRef): Area | null => {
  const { left, top, right, bottom } = getFreeArea(map.getContainer());
  if (left >= right || top >= bottom) return null;
  const corners: Array<[number, number]> = [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ];
  return getAreaAround(corners.map((corner) => map.unproject(corner).toArray()));
};

/**
 * Where "Search this area" stands: over the middle of what is seen of the map, near its top, or near its bottom when the
 * open card is in the way. `null` when it is in the way of both.
 */
export const getButtonPosition = (map: MapRef, card: HTMLElement | null): ButtonPosition | null => {
  const container = map.getContainer();
  const { left, top, right, bottom } = getFreeArea(container);
  const { width, height } = SEARCH_AREA_BUTTON;
  const x = (left + right) / 2;
  const cardBox = card && getBoxOnMap(card, container);
  const y = [top + SEARCH_AREA_MARGIN, bottom - DATA_NOTE_HEIGHT - height].find(
    (buttonY) =>
      !cardBox ||
      !overlap(cardBox, { left: x - width / 2, right: x + width / 2, top: buttonY, bottom: buttonY + height }),
  );
  return y === undefined ? null : { x, y };
};
