import { type CollectionPlace } from '../../../types';

export interface PlacesMapProps {
  /** At least one. */
  places: CollectionPlace[];
  onPlaceOpen: (placeId: string) => void;
  /** Called when the map is drawn, with its markers. */
  onLoad: () => void;
  /** Called when something the map can't do without fails, also after it is drawn. */
  onFail: () => void;
}
