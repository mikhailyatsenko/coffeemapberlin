/** The Filters as chosen; `minRating` 0 and empty lists stand for unset ones. */
export interface Filters {
  minRating: number;
  neighborhood: string[];
  selectedFeatureIds: string[];
}

/** What the main page's address holds: the applied Filters and Search. */
export interface MapSelection extends Filters {
  searchQuery: string;
}
