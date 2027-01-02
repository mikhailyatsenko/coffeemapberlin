import { useId } from 'react';
import {
  NeighborhoodPlaceCard,
  NeighborhoodPlaceCardSkeleton,
  NeighborhoodPlaceRow,
  NeighborhoodPlaceRowSkeleton,
} from 'entities/NeighborhoodPlaceCard';
import { useNearbyPlacesQuery } from 'shared/generated/graphql';
import { useWidth } from 'shared/hooks';
import { getDistance } from 'shared/lib/distance';
import { useReturnToCard } from '../model/useReturnToCard';
import cls from './NearbyPlaces.module.scss';

/** As many as the server gives at most. */
const MAX_PLACES = 4;

/** From this width on two cards fit side by side; below, the Places are rows. The styles of the list have it too. */
const CARDS_MIN_WIDTH = 600;

interface NearbyPlacesProps {
  placeId: string;
  coordinates: number[];
  /** Whether what matters more on the page has loaded; until then only the room is kept. */
  canLoad: boolean;
}

/** Good Places near this one, as the server chose and ordered them; nothing when there are none. */
export const NearbyPlaces = ({ placeId, coordinates, canLoad }: NearbyPlacesProps) => {
  const titleId = useId();
  const { listRef, rememberCard } = useReturnToCard();
  const isWide = useWidth() >= CARDS_MIN_WIDTH;
  const { data, previousData, error } = useNearbyPlacesQuery({ variables: { placeId }, skip: !canLoad });
  // Cards that are on the page stay there when asking for them again fails.
  const places = (data ?? previousData)?.nearbyPlaces;

  if (!places) {
    if (error) return null;
    const PlaceSkeleton = isWide ? NeighborhoodPlaceCardSkeleton : NeighborhoodPlaceRowSkeleton;
    return (
      <div aria-hidden="true">
        <p className={cls.title}>Nearby</p>
        <div className={cls.list}>
          {Array.from({ length: MAX_PLACES }, (_, index) => (
            <PlaceSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (places.length === 0) return null;

  const PlaceItem = isWide ? NeighborhoodPlaceCard : NeighborhoodPlaceRow;
  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className={cls.title}>
        Nearby
      </h2>
      <ul ref={listRef} className={cls.list}>
        {places.map((place, index) => (
          <li key={place.id}>
            <PlaceItem
              place={place}
              distance={getDistance(coordinates, place.geometry.coordinates)}
              onOpen={() => {
                rememberCard(index);
              }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};
