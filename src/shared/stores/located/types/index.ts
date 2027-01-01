import { type Coordinates } from 'shared/lib/distance';

/** Where the person was last found. */
export interface Located {
  position: Coordinates;
  /** Counts the times they were found, to tell one position from another without naming it. */
  count: number;
}

export interface LocatedState {
  /**
   * Where Near me found the person, near some Place. In memory only, for the way back from other pages: never stored,
   * sent or put into an address.
   */
  located: Located | null;
}
