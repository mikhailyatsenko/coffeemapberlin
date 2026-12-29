import type { ExpressionSpecification } from 'maplibre-gl';
import type { LayerProps } from 'react-map-gl/maplibre';
import { NAME_MAX_WIDTH, NAME_OFFSET, NAME_PADDING, NAME_SIZE } from '../constants';
import { type NameSides } from './nameSides';

const CLUSTER_STROKE = 2;
const MARKER = { radius: 6, stroke: 1 };
const HIGHLIGHT = { radius: 9, stroke: 3 };

/** By the number of Places in a cluster. */
const getClusterRadius = (stroke = 0): ExpressionSpecification => [
  'step',
  ['get', 'point_count'],
  14 + stroke,
  100,
  30 + stroke,
  750,
  40 + stroke,
];

const isPlace = (placeId: string): ExpressionSpecification => ['==', ['get', 'id'], placeId];

export const clusterLayer: LayerProps = {
  id: 'clusters',
  type: 'circle',
  source: 'places',
  filter: ['has', 'point_count'],
  paint: {
    'circle-color': ['step', ['get', 'point_count'], '#303030', 100, '#f1f075', 750, '#f28cb1'],
    'circle-radius': getClusterRadius(),
    'circle-stroke-width': CLUSTER_STROKE,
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
    'circle-radius': MARKER.radius,
    'circle-stroke-width': MARKER.stroke,
    'circle-stroke-color': '#fff',
  },
};

export const NAMES_LAYER_ID = 'place_title';

/** Before any Average rating, as the lowest key goes first. */
const FIRST = -10;

const ON_RIGHT = ['left', [NAME_OFFSET, 0]];
const ON_LEFT = ['right', [-NAME_OFFSET, 0]];

/**
 * Names stand on the right of their markers, or on the left when the right is taken or not for them. One without room
 * is left out until the map comes nearer. The Place whose card is open goes first, then the higher rated ones.
 */
export const getNamesLayer = ({ onlyLeft, onlyRight }: NameSides, openPlaceId = ''): LayerProps => ({
  id: NAMES_LAYER_ID,
  type: 'symbol',
  source: 'places',
  filter: ['!', ['has', 'point_count']],
  layout: {
    'text-field': '{name}',
    'text-justify': 'auto',
    'text-max-width': NAME_MAX_WIDTH,
    'text-size': NAME_SIZE,
    'text-padding': NAME_PADDING,
    'text-variable-anchor-offset': [
      'case',
      ['in', ['get', 'id'], ['literal', onlyLeft]],
      ['literal', ON_LEFT],
      ['in', ['get', 'id'], ['literal', onlyRight]],
      ['literal', ON_RIGHT],
      ['literal', [...ON_RIGHT, ...ON_LEFT]],
    ],
    'symbol-sort-key': ['case', isPlace(openPlaceId), FIRST, ['-', ['number', ['get', 'averageRating'], 0]]],
  },
});

/** The marker of the Place whose card is open, over all the others. */
export const getHighlightLayer = (placeId = ''): LayerProps => ({
  id: 'highlighted-point',
  type: 'circle',
  source: 'places',
  filter: isPlace(placeId),
  paint: {
    'circle-color': '#ff4b34',
    'circle-radius': HIGHLIGHT.radius,
    'circle-stroke-width': HIGHLIGHT.stroke,
    'circle-stroke-color': '#303030',
  },
});

/** One transparent pixel, which `useRoomImage` gives the map. */
export const ROOM_IMAGE_ID = 'room';

/**
 * Keeps names off the circles, which the map itself doesn't count as taken room. Nothing of it is seen. The map places
 * the top layer first, so this one stands over the names.
 */
export const getTakenRoomLayer = (openPlaceId = ''): LayerProps => ({
  id: 'taken-room',
  type: 'symbol',
  source: 'places',
  layout: {
    'icon-image': ROOM_IMAGE_ID,
    'icon-allow-overlap': true,
    // Together with NAME_PADDING it clears the circle and still lets a name stand by its own marker.
    'icon-padding': [
      'case',
      ['has', 'point_count'],
      getClusterRadius(CLUSTER_STROKE),
      isPlace(openPlaceId),
      HIGHLIGHT.radius + HIGHLIGHT.stroke - NAME_PADDING,
      MARKER.radius + MARKER.stroke,
    ],
  },
});
