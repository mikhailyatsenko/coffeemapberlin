import { type Area } from 'shared/lib/area';
import { type Coordinates } from 'shared/lib/distance';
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
   * card open in a view of its own, which isn't kept. An area is shown as it is, whatever is in it.
   */
  fitTo: 'places' | 'berlin' | 'place' | Area | null;
  /** The Places an area may be chosen from, those outside the present one too; `null` while none may be. */
  areaPlaces: PlacesDataWithGeo['features'] | null;
  onSearchArea: (area: Area) => void;
  /** One of these Places that the map is asked to go to and open; asked for in the store, which forgets it then. */
  placeToShow: PlacesState['placeToShow'];
  /** Where the person is, while these Places are in order from there: the nearest first. */
  position: Coordinates | null;
  isLocating: boolean;
  /** Finds the person and puts the nearest Places first. */
  onLocate: () => void;
}
