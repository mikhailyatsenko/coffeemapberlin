import type { ExpressionSpecification } from 'maplibre-gl';
import type { LayerProps } from 'react-map-gl/maplibre';
import { NAME_MAX_WIDTH, NAME_OFFSET, NAME_SIZE } from '../../constants';

export const clusterLayer: LayerProps = {
  id: 'clusters',
  type: 'circle',
  source: 'places',
  filter: ['has', 'point_count'],
  paint: {
    'circle-color': ['step', ['get', 'point_count'], '#303030', 100, '#f1f075', 750, '#f28cb1'],
    'circle-radius': ['step', ['get', 'point_count'], 14, 100, 30, 750, 40],
    'circle-stroke-width': 2,
    'circle-stroke-color': '#ffffff',
  },
};

export const clusterCountLayer: LayerProps = {
  id: 'cluster-count',
  type: 'symbol',
  source: 'places',
  filter: ['has', 'point_count'],
  layout: {
    'text-field': '{point_count_abbreviated}',
    'text-size': 14,
    'text-allow-overlap': true,
  },
  paint: {
    'text-color': '#fafafa',
  },
};

export const unclusteredPointLayer: LayerProps = {
  id: 'unclustered-point',
  type: 'circle',
  source: 'places',
  filter: ['!', ['has', 'point_count']],
  paint: {
    'circle-color': '#ff4b34',
    'circle-radius': 6,
    'circle-stroke-width': 1,
    'circle-stroke-color': '#fff',
  },
};

export const NAMES_LAYER_ID = 'place_title';

/** Names stand on the right of their markers, those of the given Places on the left. */
export const getNamesLayer = (leftNameIds: string[]): LayerProps => {
  const isOnLeft: ExpressionSpecification = ['in', ['get', 'id'], ['literal', leftNameIds]];
  return {
    id: NAMES_LAYER_ID,
    type: 'symbol',
    source: 'places',
    filter: ['!', ['has', 'point_count']],
    layout: {
      'text-field': '{name}',
      'text-justify': 'auto',
      'text-max-width': NAME_MAX_WIDTH,
      'text-size': NAME_SIZE,
      'text-allow-overlap': true,
      'text-anchor': ['case', isOnLeft, 'right', 'left'],
      'text-offset': ['case', isOnLeft, ['literal', [-NAME_OFFSET, 0]], ['literal', [NAME_OFFSET, 0]]],
    },
  };
};

/** The marker of the Place whose card is open, over all the others. */
export const getHighlightLayer = (placeId = ''): LayerProps => ({
  id: 'highlighted-point',
  type: 'circle',
  source: 'places',
  filter: ['==', ['get', 'id'], placeId],
  paint: {
    'circle-color': '#ff4b34',
    'circle-radius': 9,
    'circle-stroke-width': 3,
    'circle-stroke-color': '#303030',
  },
});
