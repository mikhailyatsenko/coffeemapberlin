import { getMapPath } from 'shared/lib/mapAddress';
import { TOP_RATED_ANCHOR, TOP_RATED_MIN_RATING } from '../../../constants';
import { type NeighborhoodPlace } from '../../../types';
import { Shelf } from '../../Shelf';
import { TOP_RATED_COLUMNS, TOP_RATED_SHELF_SIZE } from '../constants';

interface TopRatedPlacesProps {
  /** Every Place with an Average rating of 4.5 or higher, in the order of the API. */
  places: readonly NeighborhoodPlace[];
  /** The Neighborhood's name as the map's Filters know it. */
  neighborhood: string;
  onCardOpen: () => void;
  onMapOpen: () => void;
}

/** The first 6 Places rated 4.5 or higher and a link to all of them on the map; left out when there are none. */
export const TopRatedPlaces = ({ places, neighborhood, onCardOpen, onMapOpen }: TopRatedPlacesProps) => {
  if (places.length === 0) return null;
  return (
    <Shelf
      id={TOP_RATED_ANCHOR}
      title="Top rated"
      places={places.slice(0, TOP_RATED_SHELF_SIZE)}
      columns={TOP_RATED_COLUMNS}
      mapCount={places.length}
      mapPath={getMapPath({ neighborhood: [neighborhood], minRating: TOP_RATED_MIN_RATING })}
      onMapOpen={onMapOpen}
      onCardOpen={onCardOpen}
    />
  );
};
