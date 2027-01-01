import { usePlacesStore } from '../hooks';
import { type Place } from '../types';

export const PAGE_SIZE = 60;
export const INITIAL_OFFSET = 0;

export const setPlaces = (places: Place[] | ((prev: Place[]) => Place[])) => {
  usePlacesStore.setState((state) => ({
    places: typeof places === 'function' ? places(state.places) : places,
  }));
};

export const setShowFavorites = (show: boolean) => {
  usePlacesStore.setState({ showFavorites: show });
};

export const setInitialBatchLoaded = (loaded: boolean) => {
  usePlacesStore.setState({ hasInitialBatchLoaded: loaded });
};

export const setMoreBatchLoaded = (loaded: boolean) => {
  usePlacesStore.setState({ hasMoreBatchLoaded: loaded });
};

export const toggleFavorite = (placeId: string) => {
  usePlacesStore.setState((state) => {
    const updatedPlaces = state.places.map((place) =>
      place.id === placeId
        ? {
            ...place,
            properties: {
              ...place.properties,
              isFavorite: !place.properties.isFavorite,
            },
          }
        : place,
    );
    return { places: updatedPlaces };
  });
};

export const showPlaceOnMap = (id: string) => {
  usePlacesStore.setState({ placeToShow: { id } });
};

export const clearPlaceToShow = () => {
  usePlacesStore.setState({ placeToShow: null });
};

/** Puts a Place's new numbers on its cards on the map before the new list is there. */
export const setPlaceNumbers = (
  placeId: string,
  { averageRating, ratingCount }: Pick<Place['properties'], 'averageRating' | 'ratingCount'>,
) => {
  setPlaces((places) =>
    places.map((place) =>
      place.id === placeId ? { ...place, properties: { ...place.properties, averageRating, ratingCount } } : place,
    ),
  );
};

let lastRefreshId = 0;

/** Has the map load every Place again when it is open, or next opens. Nothing of what the person sees there goes. */
export const refreshPlaces = () => {
  lastRefreshId += 1;
  usePlacesStore.setState({ refreshId: lastRefreshId });
};

/** The Places are up to date, or about to load from scratch. */
export const endPlacesRefresh = () => {
  usePlacesStore.setState({ refreshId: null });
};

/** Every Place, in the server's new order. A heart tapped while they loaded stays as the person left it. */
export const replacePlaces = (newPlaces: Place[]) => {
  usePlacesStore.setState(({ places }) => {
    const favorites = new Map(places.map(({ id, properties }) => [id, properties.isFavorite]));
    return {
      places: newPlaces.map((place) => ({
        ...place,
        properties: { ...place.properties, isFavorite: favorites.get(place.id) ?? place.properties.isFavorite },
      })),
      hasInitialBatchLoaded: true,
      hasMoreBatchLoaded: true,
      refreshId: null,
    };
  });
};

/** For another person: starts over with nothing. After a Rating use `refreshPlaceLists`. */
export const revalidatePlaces = () => {
  setPlaces([]);
  setShowFavorites(false);
  clearPlaceToShow();
  setInitialBatchLoaded(false);
  setMoreBatchLoaded(false);
  endPlacesRefresh();
};
