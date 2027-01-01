import { type Area } from '../area';

/** The Filters as chosen; `false`, `minRating` 0, empty lists and `null` stand for unset ones. */
export interface Filters {
  /** Worked out in the browser from the hours of the Places; the server doesn't know this one. */
  openNow: boolean;
  minRating: number;
  neighborhood: string[];
  selectedFeatureIds: string[];
  /** The part of the map to look in, chosen there; worked out in the browser too. */
  area: Area | null;
}

/** One applied value of the Filters, ready to be shown and taken away. */
export interface AppliedValue {
  key: string;
  /** Short, for a chip: "4.5+". */
  label: string;
  /** Clear by itself, for a sentence or a button's name: "rating 4.5+". */
  name: string;
  /** The Filters that stay when this one is removed. */
  without: Filters;
}

/** What the main page's address holds: the applied Filters, Search and order, or one Place, which wins over them. */
export interface MapSelection extends Filters {
  searchQuery: string;
  /** Whether the nearest Places are asked for first. Where the person is, which that takes, is never in the address. */
  nearMe: boolean;
  /** The only Place to show; it may not exist. */
  placeId: string | null;
}
