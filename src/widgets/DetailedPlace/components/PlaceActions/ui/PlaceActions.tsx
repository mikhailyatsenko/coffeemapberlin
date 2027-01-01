import clsx from 'clsx';
import { RateButton } from 'features/RateNow';
import { AddToFavButton } from 'shared/ui/AddToFavButton';
import { type Destination, Directions } from '../../Directions';
import cls from './PlaceActions.module.scss';

interface PlaceActionsProps {
  placeId: string;
  /** The Place as the way there needs it. */
  destination: Destination;
  isFavorite: boolean;
  /** The person's own Rating of the Place, if any. */
  rating?: number | null;
  /** Takes the person to the rate block. */
  onRate: () => void;
}

/**
 * What a person can do with a Place. One set of buttons: a row among the facts on a wide screen, a bar at the bottom
 * of a phone's, which is where "Rate" shows.
 */
export const PlaceActions = ({ placeId, destination, isFavorite, rating, onRate }: PlaceActionsProps) => (
  <div className={cls.actions} role="group" aria-label="Actions">
    {/* The key closes the menu of one Place on the way to another. */}
    <Directions key={placeId} className={cls.action} placeId={placeId} destination={destination} />
    <AddToFavButton
      className={cls.action}
      theme="labelled"
      size="medium"
      placeId={placeId}
      placeName={destination.name}
      isFavorite={isFavorite}
    />
    <RateButton className={clsx(cls.action, cls.rate)} placeId={placeId} rating={rating} onClick={onRate} />
  </div>
);
