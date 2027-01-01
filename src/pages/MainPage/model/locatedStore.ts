import { create } from 'zustand';
import { type Coordinates } from 'shared/lib/distance';

/** Where the person was last found. */
export interface Located {
  position: Coordinates;
  /** Counts the times they were found, to tell one position from another without naming it. */
  count: number;
}

interface LocatedState {
  /** In memory only, for the way back from other pages: never stored, sent or put into an address. */
  located: Located | null;
}

export const useLocatedStore = create<LocatedState>(() => ({ located: null }));

export const setLocated = (position: Coordinates) => {
  useLocatedStore.setState(({ located }) => ({ located: { position, count: (located?.count ?? 0) + 1 } }));
};
