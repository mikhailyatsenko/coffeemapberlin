import { type MapView } from 'shared/stores/lastMap';
import { type PlacesDataWithGeo } from 'shared/types';

export interface MainMapProps {
  placesGeo: PlacesDataWithGeo;
  /** The default view of Berlin when there is none. */
  initialView: MapView | null;
}
