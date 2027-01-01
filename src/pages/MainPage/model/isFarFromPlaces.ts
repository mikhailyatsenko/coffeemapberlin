import { type Coordinates, getDistance } from 'shared/lib/distance';
import { type PlacesState, usePlacesStore } from 'shared/stores/places';

const FAR_M = 30_000;

/** Whether no Place at all is near the position; waits for them to load as long as it may still turn out otherwise. */
export const isFarFromPlaces = async (position: Coordinates) =>
  await new Promise<boolean>((resolve) => {
    const answer = ({ places, hasInitialBatchLoaded, hasMoreBatchLoaded }: PlacesState) => {
      const isNear = places.some(({ geometry }) => getDistance(position, geometry.coordinates) <= FAR_M);
      if (!isNear && !(hasInitialBatchLoaded && hasMoreBatchLoaded)) return false;
      resolve(!isNear);
      return true;
    };
    if (answer(usePlacesStore.getState())) return;
    const unsubscribe = usePlacesStore.subscribe((state) => {
      if (answer(state)) unsubscribe();
    });
  });
