import { type Coordinates } from 'shared/lib/distance';
import { getMapCover } from 'shared/lib/mapCover';
import { DATA_NOTE_HEIGHT, FIT_MARGIN } from '../constants';

/** South-west and north-east. */
export const getBounds = (points: number[][]): [Coordinates, Coordinates] => {
  const longitudes = points.map(([longitude]) => longitude);
  const latitudes = points.map(([, latitude]) => latitude);
  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ];
};

/** What lies on the map and a margin, which gives way where little is left: the library doesn't fit into nothing. */
export const getFitPadding = (map: HTMLElement) => {
  const cover = getMapCover(map);
  const bottom = Math.max(cover.bottom, DATA_NOTE_HEIGHT);
  const maxMarginX = Math.max(0, (map.clientWidth - cover.left - cover.right) / 4);
  const maxMarginY = Math.max(0, (map.clientHeight - cover.top - bottom) / 4);
  return {
    top: cover.top + Math.min(FIT_MARGIN.top, maxMarginY),
    bottom: bottom + Math.min(FIT_MARGIN.bottom, maxMarginY),
    left: cover.left + Math.min(FIT_MARGIN.left, maxMarginX),
    right: cover.right + Math.min(FIT_MARGIN.right, maxMarginX),
  };
};
