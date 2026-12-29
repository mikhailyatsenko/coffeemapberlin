import { usePlacesStore } from 'shared/stores/places';

interface AddressPlaceOptions {
  /** `null` when the address asks for no single Place. */
  placeId: string | null;
  /** Search takes the place of this view at once, before the address changes. */
  isSearching: boolean;
  /** Whether every Place has loaded. */
  isComplete: boolean;
}

/** The one Place the address asks for. It is unknown only when every Place has loaded without it. */
export const useAddressPlace = ({ placeId, isSearching, isComplete }: AddressPlaceOptions) => {
  const place = usePlacesStore((state) => state.places.find(({ id }) => id === placeId));
  const isPending = placeId !== null && !place && !isComplete;
  return {
    place: isSearching ? undefined : place,
    /** Whether it may still load. */
    isPending: isPending && !isSearching,
    /** Whether the address is that of one Place, as far as is known, whatever is typed in Search. */
    isAsked: isPending || place !== undefined,
  };
};
