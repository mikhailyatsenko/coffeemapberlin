import { create } from 'zustand';
import { type Coordinates } from 'shared/lib/distance';

interface FoundState {
  /**
   * Where the person was found from here, however far from any Place: that is why it stays out of `stores/located`, where
   * Near me takes only what it has checked. In memory only: never stored, sent or put into an address.
   */
  position: Coordinates | null;
}

export const useFoundStore = create<FoundState>(() => ({ position: null }));
