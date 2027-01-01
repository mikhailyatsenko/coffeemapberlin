import { getMinRatingLabel, MIN_RATINGS, RoutePaths } from 'shared/constants';
import { formatArea, parseArea } from '../area';
import { type AppliedValue, type Filters, type MapSelection } from './types';

/** The main page's parameters, in the order they are written. A Filter with several values repeats its own. */
const PARAMS = {
  place: 'place',
  search: 'q',
  open: 'open',
  neighborhood: 'neighborhood',
  rating: 'rating',
  features: 'features',
  // After the other Filters: `keepsMap` counts on it.
  area: 'area',
  sort: 'sort',
} as const;

/** The only value of `open`. */
const OPEN_NOW = 'now';

/** The only value of `sort`. */
const NEAR = 'near';

export const NO_FILTERS: Filters = {
  openNow: false,
  minRating: 0,
  neighborhood: [],
  selectedFeatureIds: [],
  area: null,
};

/** The history state of a link that returns to the main page as it was left, Favorites included, as Back does. */
export const MAP_RETURN = { isMapReturn: true };

/** Whether any Filter is set that the server narrows Places by. */
export const hasServerFilters = ({ minRating, neighborhood, selectedFeatureIds }: Filters) =>
  minRating > 0 || neighborhood.length > 0 || selectedFeatureIds.length > 0;

/** Whether any Filter is set that is worked out in the browser, from every Place. */
export const hasLocalFilters = ({ openNow, area }: Pick<Filters, 'openNow' | 'area'>) => openNow || area !== null;

export const hasFilters = (filters: Filters) => hasLocalFilters(filters) || hasServerFilters(filters);

/** The keys of applied values, for whoever looks for one of them. */
export const OPEN_NOW_KEY = 'open';
export const getFeatureKey = (id: string) => `feature ${id}`;

/** The values of the Filters one by one; a Feature missing from `featureLabels` gets a general name, not its id. */
export const getAppliedValues = (filters: Filters, featureLabels: ReadonlyMap<string, string>): AppliedValue[] => {
  const { openNow, minRating, neighborhood, selectedFeatureIds, area } = filters;
  const ratingLabel = getMinRatingLabel(minRating);
  return [
    ...(area
      ? [{ key: 'area', label: 'In this area', name: 'in this area', without: { ...filters, area: null } }]
      : []),
    ...(openNow
      ? [{ key: OPEN_NOW_KEY, label: 'Open now', name: 'open now', without: { ...filters, openNow: false } }]
      : []),
    ...neighborhood.map((name) => ({
      key: `neighborhood ${name}`,
      label: name,
      name,
      without: { ...filters, neighborhood: neighborhood.filter((other) => other !== name) },
    })),
    ...(minRating > 0
      ? [{ key: 'rating', label: ratingLabel, name: `rating ${ratingLabel}`, without: { ...filters, minRating: 0 } }]
      : []),
    ...selectedFeatureIds.map((id) => ({
      key: getFeatureKey(id),
      label: featureLabels.get(id) ?? 'Feature',
      name: featureLabels.get(id) ?? 'a feature',
      without: { ...filters, selectedFeatureIds: selectedFeatureIds.filter((other) => other !== id) },
    })),
  ];
};

const getValues = (params: URLSearchParams, name: string) => [
  ...new Set(params.getAll(name).filter((value) => value.trim())),
];

/**
 * What the address asks for, without the values that can't be right. Whether a Place, a Neighborhood or a Feature exists
 * is for the caller to check: only the server knows them.
 */
export const parseMapParams = (params: URLSearchParams): MapSelection => {
  const placeId = params.get(PARAMS.place)?.trim();
  if (placeId) return { ...NO_FILTERS, searchQuery: '', nearMe: false, placeId };
  const rating = Number(params.get(PARAMS.rating));
  const searchQuery = params.get(PARAMS.search) ?? '';
  return {
    openNow: params.get(PARAMS.open) === OPEN_NOW,
    minRating: MIN_RATINGS.find((option) => option === rating) ?? 0,
    neighborhood: getValues(params, PARAMS.neighborhood),
    selectedFeatureIds: getValues(params, PARAMS.features),
    area: parseArea(params.get(PARAMS.area)),
    searchQuery: searchQuery.trim() ? searchQuery : '',
    nearMe: params.get(PARAMS.sort) === NEAR,
    placeId: null,
  };
};

/** The parameters with this selection instead of the one they held; those of others (`utm_…`) stay. */
export const withMapParams = (params: URLSearchParams, selection: MapSelection) => {
  const next = new URLSearchParams(params);
  Object.values(PARAMS).forEach((name) => {
    next.delete(name);
  });
  if (selection.placeId) {
    next.set(PARAMS.place, selection.placeId);
    return next;
  }
  if (selection.searchQuery.trim()) next.set(PARAMS.search, selection.searchQuery);
  if (selection.openNow) next.set(PARAMS.open, OPEN_NOW);
  // Sorted, so that the same Filters have one address however they were chosen.
  [...selection.neighborhood].sort().forEach((name) => {
    next.append(PARAMS.neighborhood, name);
  });
  if (selection.minRating > 0) next.set(PARAMS.rating, String(selection.minRating));
  [...selection.selectedFeatureIds].sort().forEach((id) => {
    next.append(PARAMS.features, id);
  });
  if (selection.area) next.set(PARAMS.area, formatArea(selection.area));
  if (selection.nearMe) next.set(PARAMS.sort, NEAR);
  return next;
};

/** As a part of an address. A comma means nothing there, so an area stays readable. */
export const toSearch = (params: URLSearchParams) => params.toString().replace(/%2C/g, ',');

/** The main page's address with this selection; what is left out is unset. */
export const getMapPath = (selection: Partial<MapSelection>) => {
  const whole = { ...NO_FILTERS, searchQuery: '', nearMe: false, placeId: null, ...selection };
  const params = toSearch(withMapParams(new URLSearchParams(), whole));
  return params ? `${RoutePaths.main}?${params}` : RoutePaths.main;
};
