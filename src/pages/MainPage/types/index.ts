import { type Filters } from 'shared/lib/mapAddress';
import { type Place } from 'shared/stores/places';

/** What the Filters leave to choose from: their Places, or `all` without Filters. */
export type FilterResult = Place[] | 'all';

/** A result and the Filters it belongs to, which aren't the address's while new ones load. */
export interface ShownFilterResult {
  result: FilterResult;
  filters: Filters;
}
