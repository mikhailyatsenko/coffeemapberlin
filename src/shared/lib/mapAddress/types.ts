/** The Filters as chosen; `false`, `minRating` 0 and empty lists stand for unset ones. */
export interface Filters {
  /** Worked out in the browser from the hours of the Places; the server doesn't know this one. */
  openNow: boolean;
  minRating: number;
  neighborhood: string[];
  selectedFeatureIds: string[];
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

/** What the main page's address holds: the applied Filters and Search, or one Place, which wins over them. */
export interface MapSelection extends Filters {
  searchQuery: string;
  /** The only Place to show; it may not exist. */
  placeId: string | null;
}
