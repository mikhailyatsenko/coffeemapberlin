import clsx from 'clsx';
import { RateButton } from 'features/RateNow';
import { AddToFavButton } from 'shared/ui/AddToFavButton';
import { Directions } from '../../Directions';
import cls from './PlaceActions.module.scss';

interface PlaceActionsProps {
  placeId: string;
  name: string;
  address: string;
  coordinates: number[];
  googleId?: string | null;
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
export const PlaceActions = ({
  placeId,
  name,
  address,
  coordinates,
  googleId,
  isFavorite,
  rating,
  onRate,
}: PlaceActionsProps) => (
  <div className={cls.actions} role="group" aria-label="Actions">
    <Directions className={cls.action} destination={{ name, address, coordinates, googleId }} />
    <AddToFavButton
      className={cls.action}
      theme="labelled"
      size="medium"
      placeId={placeId}
      placeName={name}
      isFavorite={isFavorite}
    />
    <RateButton className={clsx(cls.action, cls.rate)} placeId={placeId} rating={rating} onClick={onRate} />
  </div>
);
