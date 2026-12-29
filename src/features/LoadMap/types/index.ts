import { type MapView } from 'shared/stores/lastMap';
import { type PlacesState } from 'shared/stores/places';
import { type PlacesDataWithGeo } from 'shared/types';

export interface LoadMapProps {
  placesGeo: PlacesDataWithGeo;
  /** The default view of Berlin when there is none. */
  initialView: MapView | null;
  /** Names the set these Places are; `null` until they load and while the person types. */
  placesKey: string | null;
  /**
   * Where a new set moves the map; `null` while its Places aren't all known. `place` is a set of one, shown with its
   * card open in a view of its own, which isn't kept.
   */
  fitTo: 'places' | 'berlin' | 'place' | null;
  /** One of these Places that the map is asked to go to and open; asked for in the store, which forgets it then. */
  placeToShow: PlacesState['placeToShow'];
}
