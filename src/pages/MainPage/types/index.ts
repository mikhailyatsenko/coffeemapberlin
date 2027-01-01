import { type Filters } from 'shared/lib/mapAddress';
import { type Place } from 'shared/stores/places';

/** What the server's Filters or the one Place of the address leave to choose from; `all` without either. */
export type FilterResult = Place[] | 'all';

/** A result and the choice it belongs to, which isn't the address's while a new one loads. */
export interface ShownFilterResult {
  result: FilterResult;
  filters: Filters;
  /** The Place, when the address asks for one. */
  placeId: string | null;
}

/** What is offered for the text in Search besides the Places. */
export type Suggestion =
  | { kind: 'neighborhood'; label: string; name: string }
  | { kind: 'collection'; label: string; path: string };
