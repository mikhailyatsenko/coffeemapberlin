import { type MapRef } from 'react-map-gl/maplibre';
import { type PlacesDataWithGeo } from 'shared/types';
import { NAME_MARGIN, NAME_MAX_WIDTH, NAME_OFFSET, NAME_SIZE } from '../constants';
import { getFreeArea, getObstacles } from './cardPlacement';
import { type Box, overlap } from './cardShift';

type Place = PlacesDataWithGeo['features'][number];

interface NamedMarker {
  id: string;
  geometry: Pick<Place['geometry'], 'coordinates'>;
  properties: Pick<Place['properties'], 'name'>;
}

/** In letter sizes; rather too much than too little, as only the map knows its letters. */
const getTextWidth = (text: string) => {
  const capitals = text.match(/\p{Lu}/gu)?.length ?? 0;
  return 0.73 * capitals + 0.55 * (text.length - capitals);
};

/** The width of the widest line and half the height of all, in pixels. */
const getNameSize = (name: string) => {
  const width = getTextWidth(name);
  const longestWord = Math.max(...name.split(/\s/).map(getTextWidth));
  return {
    width: NAME_SIZE * Math.max(longestWord, Math.min(width, NAME_MAX_WIDTH)),
    halfHeight: (NAME_SIZE * 1.2 * Math.ceil(width / NAME_MAX_WIDTH)) / 2,
  };
};

/** The Places whose names would be cut or covered on the right of their markers and are whole on the left. */
export const getLeftNameIds = (map: MapRef, places: NamedMarker[]) => {
  const container = map.getContainer();
  const area = getFreeArea(container);
  const obstacles = getObstacles(container);
  const isWhole = (name: Box) =>
    name.left >= area.left && name.right <= area.right && !obstacles.some((obstacle) => overlap(name, obstacle));

  return places
    .filter(({ geometry, properties }) => {
      const { x, y } = map.project(geometry.coordinates as [number, number]);
      if (x < area.left || x > area.right || y < area.top || y > area.bottom) return false;
      const { width, halfHeight } = getNameSize(properties.name);
      const reach = NAME_SIZE * NAME_OFFSET + width + NAME_MARGIN;
      const lines = { top: y - halfHeight, bottom: y + halfHeight };
      return !isWhole({ ...lines, left: x, right: x + reach }) && isWhole({ ...lines, left: x - reach, right: x });
    })
    .map(({ id }) => id);
};
