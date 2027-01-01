import { useCallback } from 'react';
import { useGetPlacesQuery } from 'shared/generated/graphql';
import {
  INITIAL_OFFSET,
  PAGE_SIZE,
  setInitialBatchLoaded,
  setMoreBatchLoaded,
  setPlaces,
  usePlacesStore,
  type Place,
} from 'shared/stores/places';
import { useRefreshedPlaces } from './useRefreshedPlaces';

/** Loads every Place into the store: a first batch to show at once and the rest in the background. */
export const useAllPlaces = () => {
  useRefreshedPlaces();
  const hasInitialBatchLoaded = usePlacesStore((state) => state.hasInitialBatchLoaded);
  const hasMoreBatchLoaded = usePlacesStore((state) => state.hasMoreBatchLoaded);

  const appendUniquePlaces = useCallback((incomingPlaces?: Place[] | null, isInitial?: boolean) => {
    if (!incomingPlaces?.length) {
      return;
    }
    setPlaces((prev) => {
      if (!prev.length) {
        return incomingPlaces;
      }

      const existingIds = new Set(prev.map((place) => place.id));
      const newPlaces = incomingPlaces.filter((place) => {
        if (!existingIds.has(place.id)) {
          existingIds.add(place.id);
          return true;
        }
        return false;
      });

      return isInitial ? [...newPlaces, ...prev] : [...prev, ...newPlaces];
    });
  }, []);

  const { loading, error: initialError } = useGetPlacesQuery({
    skip: hasInitialBatchLoaded,
    variables: { limit: PAGE_SIZE, offset: INITIAL_OFFSET },
    onCompleted: (data) => {
      appendUniquePlaces(data?.places.places, true);
      setInitialBatchLoaded(true);
    },
  });

  const { error: moreBatchError } = useGetPlacesQuery({
    skip: hasMoreBatchLoaded,
    variables: { offset: PAGE_SIZE },
    onCompleted: (data) => {
      appendUniquePlaces(data?.places.places);
      setMoreBatchLoaded(true);
    },
  });

  return {
    /** The first batch only: the rest loads without a sign of it. */
    isLoading: loading,
    /** Whether the rest has loaded too; it may come before the first batch. */
    isComplete: hasInitialBatchLoaded && hasMoreBatchLoaded,
    error: initialError ?? moreBatchError,
  };
};
