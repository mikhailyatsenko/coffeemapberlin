import { type MapView } from 'shared/stores/lastMap';

export const DEFAULT_VIEW: MapView = { latitude: 52.5182315090094, longitude: 13.397000808436752, zoom: 12 };

/** Far enough for the Places on both edges of Berlin to fit beside the list on a tablet. */
export const MIN_ZOOM = 8;

/** A single Place or a tight group is shown with the streets around it. */
export const MAX_FIT_ZOOM = 15.5;

/** How many of the nearest Places the map shows together with the person. */
export const NEAREST_COUNT = 5;

export const FIT_DURATION_MS = 1000;

/** Around the fitted Places, for their markers; on the right for the map's buttons too. */
export const FIT_MARGIN = { top: 32, bottom: 32, left: 32, right: 72 };

/** The note about the map's data at the bottom. The library fills it in later than the first fit. */
export const DATA_NOTE_HEIGHT = 40;

/** The names beside the markers. The offset and the width are in letter sizes, the unit of the map's style. */
export const NAME_SIZE = 13;
export const NAME_OFFSET = 1;
/** Narrow enough for a name to fit on one side of its marker or the other, also beside the list on a tablet. */
export const NAME_MAX_WIDTH = 10;
/** Between a name and what would cut or cover it. */
export const NAME_MARGIN = 4;

/** Around a name where it would touch another name or a circle. */
export const NAME_PADDING = 1;

/** For a Place that is asked for: near enough for its marker not to be in a cluster. */
export const PLACE_ZOOM = 17;

/** Around the card of a Place when the map moves to show all of it. */
export const CARD_MARGIN = 8;

/** Keeps the highlighted marker clear of its card, which hangs under it. */
export const CARD_OFFSET: [number, number] = [0, 10];

/** "Search this area", in pixels: where it may stand is worked out before it is there. */
export const SEARCH_AREA_BUTTON = { width: 148, height: 40 };

/** Between that button and what covers the map above it. */
export const SEARCH_AREA_MARGIN = 12;
