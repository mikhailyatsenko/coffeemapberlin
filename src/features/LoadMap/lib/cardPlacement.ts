import { type MapRef } from 'react-map-gl/maplibre';
import { getMapButtons, getMapCover } from 'shared/lib/mapCover';
import { CARD_MARGIN } from '../constants';
import { type Box, getCardShift } from './cardShift';

/** The library's own buttons and the note about the map's data. */
const CONTROLS = '.maplibregl-ctrl';

/** The part of the map that nothing big covers, in the map's own pixels. */
export const getFreeArea = (map: HTMLElement): Box => {
  const cover = getMapCover(map);
  return {
    left: cover.left,
    top: cover.top,
    right: map.clientWidth - cover.right,
    bottom: map.clientHeight - cover.bottom,
  };
};

/** The most a card can take of what is free beside the list. */
export const getMaxCardWidth = (map: MapRef) => {
  const { left, right } = getFreeArea(map.getContainer());
  return Math.max(0, right - left - 2 * CARD_MARGIN);
};

/** The box of an element in the map's own pixels. */
export const getBoxOnMap = (element: Element, map: HTMLElement): Box => {
  const origin = map.getBoundingClientRect();
  const { left, top, right, bottom } = element.getBoundingClientRect();
  return { left: left - origin.left, top: top - origin.top, right: right - origin.left, bottom: bottom - origin.top };
};

/** The small things that lie on the map, those that are seen now. */
export const getObstacles = (map: HTMLElement) =>
  [...getMapButtons(), ...map.querySelectorAll(CONTROLS)]
    .map((element) => getBoxOnMap(element, map))
    .filter(({ left, top, right, bottom }) => right > left && bottom > top);

/** How far the open card has to move to be seen whole. */
export const getShiftIntoSight = (map: MapRef, card: HTMLElement) => {
  const container = map.getContainer();
  return getCardShift(getBoxOnMap(card, container), getFreeArea(container), getObstacles(container));
};

/** Where the marker has to be, from the middle of the map, for its card to be in the middle of what is free. */
export const getMarkerOffset = (map: MapRef, card: HTMLElement, coordinates: [number, number]): [number, number] => {
  const container = map.getContainer();
  const area = getFreeArea(container);
  const box = getBoxOnMap(card, container);
  const marker = map.project(coordinates);
  const toMiddle = {
    x: (area.left + area.right - box.left - box.right) / 2,
    // Together with the marker above it.
    y: (area.top + area.bottom - marker.y - box.bottom) / 2,
  };
  const inMiddle = {
    left: box.left + toMiddle.x,
    right: box.right + toMiddle.x,
    top: box.top + toMiddle.y,
    bottom: box.bottom + toMiddle.y,
  };
  const shift = getCardShift(inMiddle, area, getObstacles(container));
  return [
    marker.x + toMiddle.x + shift.x - container.clientWidth / 2,
    marker.y + toMiddle.y + shift.y - container.clientHeight / 2,
  ];
};
