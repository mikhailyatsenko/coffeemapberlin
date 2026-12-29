import type { LayerProps } from 'react-map-gl/maplibre';

/** The markers' source; the streets have one of their own, from the style. */
export const SOURCE_ID = 'collection';

/** Unseen, larger than the dots, so that a finger finds them. */
export const touchLayer: LayerProps = {
  id: 'collection-touch',
  type: 'circle',
  paint: { 'circle-radius': 18, 'circle-opacity': 0 },
};

export const dotLayer: LayerProps = {
  id: 'collection-dots',
  type: 'circle',
  paint: {
    'circle-color': '#ff4b34',
    'circle-radius': 7,
    'circle-stroke-width': 2,
    'circle-stroke-color': '#ffffff',
  },
};

export const nameLayer: LayerProps = {
  id: 'collection-names',
  type: 'symbol',
  minzoom: 13.5,
  layout: {
    'text-field': '{name}',
    'text-size': 12,
    'text-anchor': 'left',
    'text-offset': [1, 0],
    'text-max-width': 15,
  },
};
