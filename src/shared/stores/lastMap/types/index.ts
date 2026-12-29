export interface MapView {
  longitude: number;
  latitude: number;
  zoom: number;
}

/** What a return to the main page needs. In memory only: a reload forgets it. */
export interface LastMapState {
  /** The main page's last address: its Filters and Search, without the parameters of others. */
  path: string;
  /** The map's last view there; `null` until the map has moved. */
  view: MapView | null;
}
