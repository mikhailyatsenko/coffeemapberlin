import { type Place } from 'shared/stores/places';

/** What the Filters leave to choose from: their Places, or `all` without Filters. */
export type FilterResult = Place[] | 'all';
