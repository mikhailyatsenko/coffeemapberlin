import { getMapCover } from 'shared/lib/mapCover';
import { type PlacesDataWithGeo } from 'shared/types';
import { FIT_MARGIN } from '../constants';

type Corner = [number, number];

/** South-west and north-east. */
export const getPlacesBounds = (places: PlacesDataWithGeo['features']): [Corner, Corner] => {
  const longitudes = places.map(({ geometry }) => geometry.coordinates[0]);
  const latitudes = places.map(({ geometry }) => geometry.coordinates[1]);
  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ];
};

/** What lies on the map and a margin, which gives way where little is left: the library doesn't fit into nothing. */
export const getFitPadding = (map: HTMLElement) => {
  const cover = getMapCover(map);
  const maxMarginX = Math.max(0, (map.clientWidth - cover.left - cover.right) / 4);
  const maxMarginY = Math.max(0, (map.clientHeight - cover.top - cover.bottom) / 4);
  return {
    top: cover.top + Math.min(FIT_MARGIN.top, maxMarginY),
    bottom: cover.bottom + Math.min(FIT_MARGIN.bottom, maxMarginY),
    left: cover.left + Math.min(FIT_MARGIN.left, maxMarginX),
    right: cover.right + Math.min(FIT_MARGIN.right, maxMarginX),
  };
};
