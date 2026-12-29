import { type MapView } from 'shared/stores/lastMap';
import { type PlacesDataWithGeo } from 'shared/types';

export interface LoadMapProps {
  placesGeo: PlacesDataWithGeo;
  /** The default view of Berlin when there is none. */
  initialView: MapView | null;
  /** Names the set these Places are; `null` until they load and while the person types. */
  placesKey: string | null;
  /** Where a new set moves the map; `null` while its Places aren't all known. */
  fitTo: 'places' | 'berlin' | null;
}
